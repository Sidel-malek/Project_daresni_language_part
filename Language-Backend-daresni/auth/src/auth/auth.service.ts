import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { Prof } from 'src/schemas/Prof.schema';
import { Student } from 'src/schemas/Student.schema';
import { User } from 'src/schemas/User.schema';
import * as bcrypt from 'bcrypt';
import { UserDTO } from './DTO/User.dto';
import { StudentDTO } from './DTO/Student.dto';
import { ProfDTO } from './DTO/Prof.dto';
import {
  TransactionalEmailsApi,
  SendSmtpEmail,
  TransactionalEmailsApiApiKeys,
} from '@sendinblue/client';
import {
  v2 as cloudinary,
  UploadApiErrorResponse,
  UploadApiResponse,
} from 'cloudinary';

@Injectable()
export class AuthService {
  private sendinblue: TransactionalEmailsApi;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Student.name) private readonly studentModel: Model<Student>,
    @InjectModel(Prof.name) private readonly profModel: Model<Prof>,
    private readonly jwtService: JwtService,
  ) {
    // Les clés viennent de l'environnement (voir .env.example), jamais du code
    if (process.env.BREVO_API_KEY) {
      this.sendinblue = new TransactionalEmailsApi();
      this.sendinblue.setApiKey(
        TransactionalEmailsApiApiKeys.apiKey,
        process.env.BREVO_API_KEY,
      );
    }

    if (process.env.CLOUDINARY_API_SECRET) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
    }
  }

  //prof signup
  async signupProf(createUserDto: UserDTO, userData:ProfDTO): Promise<any> {
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email,
    });
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

   const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = new this.userModel({
      email: createUserDto.email,
      password: hashedPassword  ,
      role: 'prof',
    });
    await user.save();

    const prof = new this.profModel({ ...userData, user: user._id });
    await prof.save();

    const token = this.jwtService.sign({ email: user.email, id: user.id });
    const tokenUrl = `${process.env.BASE_URL}/activate/${token}`;

    try {
      await this.sendActivationEmail(createUserDto.email, tokenUrl);
    } catch (error) {
      console.error('Error sending activation email:', error);
    }
    return { prof };
  }

  //student signup
  async signupStudent(
    createUserDto: UserDTO,
    userData: StudentDTO,
  ): Promise<any> {
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email,
    });
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = new this.userModel({
      email: createUserDto.email,
      password: hashedPassword,
      role: 'student', // jamais fourni par le client
    });
    await user.save();

    const student = new this.studentModel({ ...userData, user: user._id });
    await student.save();
    const token = this.jwtService.sign({ email: user.email, id: user.id });
    const tokenUrl = `${process.env.BASE_URL}/activate/${token}`;

    try {
      await this.sendActivationEmail(createUserDto.email, tokenUrl);
    } catch (error) {
      console.error('Error sending activation email:', error);
    }
    return { student };
  }

  //user login
  async login(email: string, password: string): Promise<string> {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new NotFoundException('User doesnt exist!');
    }
    if(user.role === "prof" && !user.isActive){
      throw new UnauthorizedException('Invalid account');

    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    return this.jwtService.sign({ email: user.email, id: user.id });
  }

  // vérifie la signature et l'expiration du jeton puis renvoie son contenu
  verifyToken(token?: string): { id: string; email: string } {
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }
    try {
      return this.jwtService.verify(token.replace(/^Bearer /i, ''));
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
  // very user role
  async verifyUserRole(id: string, role: string): Promise<boolean> {
    const user = await this.userModel.findById(id);
    return user?.role === role;
  }
  // send activation email
  async sendActivationEmail(email: string, tokenUrl: string): Promise<any> {
    if (!this.sendinblue) {
      console.warn("BREVO_API_KEY absent : e-mail d'activation non envoyé");
      return;
    }
    const templateId: number = parseInt('1');

    const message: SendSmtpEmail = new SendSmtpEmail();
    message.sender = { email: 'm.yahiaoui@esi-sba.dz', name: 'meriem' };
    message.to = [{ email }];
    message.templateId = templateId;
    message.params = { activationUrl: tokenUrl };

    let result;
    try {
      result = await this.sendinblue.sendTransacEmail(message);
    } catch (error) {
      console.log(error.message);
    }
    return result;
  }

  // verify user account after sending the email
  async verifyUser(token: string): Promise<any> {
    const decodedToken = this.verifyToken(token);
    const userId = decodedToken.id;

    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isValid = true;
    await user.save();

    return { message: 'User verified successfully' };
  }

  async getUserInfoById(id: string) {
    try {
      const user = await this.userModel.findById(id);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.role === "prof") {
        const prof = await this.profModel.findOne({ user: id });
        return prof;
      } else if (user.role === "student") {
        const student = await this.studentModel.findOne({ user: id });
        return student;
      }
  
    } catch (err) {
      console.log(err);
      throw err; // Ensure the error is propagated up the call stack
    }
  }
  


  async uploadToCloudinary(
    fileBuffer: Buffer,
  ): Promise<UploadApiResponse | UploadApiErrorResponse> {
    try {
      return new Promise((resolve, reject) => {
        cloudinary.uploader
          .unsigned_upload_stream('bcehqfvn',{ resource_type: 'auto' }, (error, result) => {
            if (error) {
              console.error('Error uploading image:', error);
              reject({ message: error.message, name: 'Error', http_code: 400 });
            } else {
              console.log(result);
              resolve(result as UploadApiResponse);
            }
          })
          .end(fileBuffer);
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image');
    }
  }

  async  GetUserById(id:string){
    try{
      return this.userModel.findById(id)
    }catch(err){
      console.log(err)
    }
  }

  async getProfInfoByIdUser(id:string){
    try{
      const prof=await this.profModel.findOne({ user: id })
      return prof
    }catch(err){
      console.log(err)
    }
  }
}
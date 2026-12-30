import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import mongoose from 'mongoose';
import * as request from 'supertest';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { ProducerService } from './kafka/producer/producer.service';
import { ProfSchema } from './schemas/Prof.schema';
import { StudentSchema } from './schemas/Student.schema';
import { UserSchema } from './schemas/User.schema';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';

// Contrôle d'accès via de vraies requêtes HTTP ; seuls les accès à la base sont simulés.
describe('Sécurité', () => {
  const UserModel = mongoose.model('SecUser', UserSchema);
  const ProfModel = mongoose.model('SecProf', ProfSchema);
  const StudentModel = mongoose.model('SecStudent', StudentSchema);

  const doc = (email: string, role: string) =>
    new UserModel({ email, role, password: 'HASH' });
  const admin = doc('admin@test.dz', 'admin');
  const alice = doc('alice@test.dz', 'student');
  const bob = doc('bob@test.dz', 'student');
  const bobProfile = new StudentModel({ name: 'Bob', user: bob._id });

  let app: INestApplication;
  let jwt: JwtService;
  let saved: any[];
  let updateUser: jest.SpyInstance;
  const as = (u: any) => jwt.sign({ id: u.id, email: u.email });
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ global: true, secret: 'test' })],
      controllers: [AuthController, UserController],
      providers: [
        AuthService,
        UserService,
        ProducerService,
        { provide: getModelToken('User'), useValue: UserModel },
        { provide: getModelToken('Prof'), useValue: ProfModel },
        { provide: getModelToken('Student'), useValue: StudentModel },
      ],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    jwt = module.get(JwtService);
  });

  beforeEach(() => {
    saved = [];
    const users = [admin, alice, bob];
    jest
      .spyOn(UserModel, 'findById')
      .mockImplementation(((id: any) =>
        Promise.resolve(users.find((u) => u.id === String(id)) ?? null)) as any);
    jest.spyOn(UserModel, 'findOne').mockResolvedValue(null);
    jest.spyOn(ProfModel, 'findOne').mockResolvedValue(null);
    jest.spyOn(StudentModel, 'findById').mockResolvedValue(bobProfile as any);
    jest
      .spyOn(StudentModel, 'findByIdAndUpdate')
      .mockResolvedValue(bobProfile as any);
    updateUser = jest
      .spyOn(UserModel, 'findByIdAndUpdate')
      .mockResolvedValue(bob as any);
    for (const model of [UserModel, StudentModel]) {
      jest.spyOn(model.prototype, 'save').mockImplementation(function () {
        saved.push(this);
        return Promise.resolve(this);
      });
    }
  });

  afterEach(() => jest.restoreAllMocks());
  afterAll(() => app.close());

  it('refuse les jetons falsifiés, expirés ou absents', async () => {
    const forged = new JwtService({ secret: 'pirate' }).sign({ id: admin.id });
    const expired = jwt.sign({ id: admin.id }, { expiresIn: -10 });
    for (const token of [forged, expired, 'nimporte']) {
      for (const url of ['/auth/user', '/auth/userRole', '/user/students']) {
        await http().get(url).set('Authorization', token).expect(401);
      }
    }
    await http().get('/auth/user').expect(401);
    await http().get('/auth/user').set('Authorization', as(alice)).expect(200);
  });

  it('réserve les routes admin aux admins', async () => {
    const body = { email: 'new@test.dz', password: 'secret1' };
    await http().post('/user/admin').send(body).expect(401);
    await http()
      .post('/user/admin')
      .set('Authorization', as(alice))
      .send(body)
      .expect(403);
    await http().get('/user/profs').expect(401);

    const res = await http()
      .post('/user/admin')
      .set('Authorization', as(admin))
      .send(body)
      .expect(201);
    expect(res.body.role).toBe('admin');
    expect(res.body).not.toHaveProperty('password');
  });

  it("ignore le rôle envoyé à l'inscription", async () => {
    // mêmes champs que le formulaire du frontend, plus une tentative d'escalade
    await http()
      .post('/auth/signup/student')
      .send({
        name: 'Eve',
        familyname: 'Test',
        email: 'eve@test.dz',
        phone: 550000000,
        level: 'lycee',
        year: '1',
        major: 'math',
        password: 'secret1',
        role: 'admin',
        isActive: true,
      })
      .expect(201);
    expect(saved[0].role).toBe('student');
    expect(saved[0].isActive).toBe(false);
    expect(saved[1].year).toBe(1);
  });

  it("empêche de modifier le compte d'autrui", async () => {
    const url = `/user/${bob.id}`;
    const body = { password: 'pirate1', role: 'admin' };
    await http().put(url).send(body).expect(401);
    await http().put(url).set('Authorization', as(alice)).send(body).expect(403);
    await http()
      .put(`/user/student/${bobProfile.id}`)
      .set('Authorization', as(alice))
      .send({ name: 'X' })
      .expect(403);
    expect(updateUser).not.toHaveBeenCalled();

    const res = await http()
      .put(url)
      .set('Authorization', as(bob))
      .send(body)
      .expect(200);
    expect(updateUser.mock.calls[0][1]).not.toHaveProperty('role');
    expect(res.body).not.toHaveProperty('password');
    await http()
      .put(`/user/student/${bobProfile.id}`)
      .set('Authorization', as(bob))
      .send({ name: 'Bobby' })
      .expect(200);
  });

  it("envoie un lien d'activation qui correspond à la page du frontend", async () => {
    process.env.BASE_URL = 'http://front';
    const send = jest
      .spyOn(app.get(AuthService), 'sendActivationEmail')
      .mockResolvedValue(undefined);
    const body = {
      name: 'A',
      familyname: 'B',
      email: 'a@test.dz',
      password: 'secret1',
      level: 'cem',
      year: 1,
      major: 'math',
    };
    await http().post('/auth/signup/student').send(body).expect(201);
    expect(send.mock.calls[0][1]).toMatch(/^http:\/\/front\/activate\/[^/?]+$/);
  });

  it('renvoie le professeur demandé', async () => {
    await http()
      .get('/auth/profInfo/abc')
      .set('Authorization', as(alice))
      .expect(200);
    expect(ProfModel.findOne).toHaveBeenCalledWith({ user: 'abc' });
  });

  it('refuse les objets à la place des identifiants (injection NoSQL)', async () => {
    await http()
      .post('/auth/login')
      .send({ email: { $ne: null }, password: 'x' })
      .expect(400);
  });
});



import { Type } from 'class-transformer';
import { IsString, IsEmail, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class StudentDTO {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  familyname: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  phone?: number;

  @IsString()
  @IsNotEmpty()
  level: string;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  year: number;

  @IsString()
  major: string;
  
  @IsString()
  @IsOptional()
  languageLevel?: string;
}

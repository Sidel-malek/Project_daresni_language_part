

import { Type } from 'class-transformer';
import { IsString, IsEmail, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class ProfDTO {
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
  @IsOptional()
  Cv?: string;

  @IsString()
  @IsOptional()
  picture?: string;
}

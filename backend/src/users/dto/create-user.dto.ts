/**
 * Create User DTO
 * 
 * Data transfer object for creating a new user profile.
 * Validates input from registration endpoints.
 */

import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../database/schemas/user.schema';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  firebaseUid: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  name: string;

  @IsEnum(UserRole)
  role: UserRole;

  @IsOptional()
  @IsString()
  profileImage?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

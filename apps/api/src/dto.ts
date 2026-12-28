import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsObject, IsOptional, IsString, Length, Max, MaxLength, Min, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}

export class PlayGameDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000000)
  betAmount!: number;

  @IsString()
  @Length(8, 128)
  idempotencyKey!: string;

  @IsOptional()
  @IsObject()
  input?: Record<string, unknown>;
}

import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { trimString } from '../../common/pipes/trim.transform';

export class LoginDto {
  @Transform(trimString)
  @IsEmail()
  email!: string;

  // Do not trim or silently alter passwords
  @IsString()
  @IsNotEmpty()
  password!: string;
}

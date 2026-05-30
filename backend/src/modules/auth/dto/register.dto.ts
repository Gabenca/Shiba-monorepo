import { IsEmail, IsString, MinLength, IsOptional, IsBoolean, IsArray, IsNumber, Matches } from "class-validator";

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
    message: "Password must contain at least one letter and one number",
  })
  password!: string;

  @IsString()
  nickname!: string;

  @IsOptional()
  @IsString()
  tgname?: string;

  @IsOptional()
  @IsBoolean()
  is_show_tgname?: boolean;

  @IsOptional()
  @IsString()
  invited_by_code?: string;

  @IsString()
  siba_name!: string;

  @IsOptional()
  @IsString()
  siba_icon?: string;

  @IsString()
  siba_gender!: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates?: number[];

  @IsOptional()
  @IsString()
  account_type?: string;

  @IsOptional()
  @IsString()
  kennel_name?: string;

  @IsOptional()
  @IsString()
  kennel_city?: string;

  @IsOptional()
  @IsString()
  kennel_prefix?: string;
}

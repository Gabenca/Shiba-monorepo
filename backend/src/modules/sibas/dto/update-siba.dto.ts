import { IsOptional, IsString, IsBoolean, IsArray, IsNumber } from "class-validator";

export class UpdateSibaDto {
  @IsOptional()
  @IsString()
  siba_name?: string;

  @IsOptional()
  @IsString()
  siba_icon?: string;

  @IsOptional()
  @IsString()
  siba_gender?: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates?: number[];

  @IsOptional()
  @IsString()
  photos?: string;

  @IsOptional()
  @IsBoolean()
  want_to_walk?: boolean;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsNumber()
  level?: number;

  @IsOptional()
  @IsNumber()
  experience_points?: number;
}

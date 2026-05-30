import { IsOptional, IsString, IsArray, IsNumber } from "class-validator";

export class UpdateKennelDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  prefix?: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates?: number[];

  @IsOptional()
  @IsString()
  address?: string;
}

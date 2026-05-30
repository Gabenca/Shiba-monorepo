import { IsString, IsOptional, IsArray, IsNumber } from "class-validator";

export class CreateKennelDto {
  @IsString()
  name!: string;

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

import { IsString, IsOptional, IsArray, IsNumber } from "class-validator";

export class CreatePlaceDto {
  @IsString()
  name!: string;

  @IsString()
  address!: string;

  @IsArray()
  @IsNumber({}, { each: true })
  coordinates!: number[];

  @IsOptional()
  @IsString()
  photo?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  photos?: string[];

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  promo_code?: string;
}

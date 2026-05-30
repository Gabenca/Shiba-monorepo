import { IsString, IsOptional, IsArray, IsNumber } from "class-validator";

export class CreateEventDto {
  @IsString()
  title!: string;

  @IsString()
  eventAt!: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates?: number[];
}

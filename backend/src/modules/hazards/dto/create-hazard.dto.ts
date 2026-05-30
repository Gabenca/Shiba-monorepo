import { IsString, IsNumber, IsOptional } from "class-validator";

export class CreateHazardDto {
  @IsString()
  kind!: string;

  @IsNumber()
  lat!: number;

  @IsNumber()
  lon!: number;

  @IsOptional()
  @IsString()
  expiresAt?: string;
}

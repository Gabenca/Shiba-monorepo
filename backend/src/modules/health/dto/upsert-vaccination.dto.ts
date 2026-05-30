import { IsOptional, IsString } from "class-validator";

export class UpsertVaccinationDto {
  @IsOptional()
  @IsString()
  rabiesLastShot?: string;

  @IsOptional()
  @IsString()
  complexLastShot?: string;
}

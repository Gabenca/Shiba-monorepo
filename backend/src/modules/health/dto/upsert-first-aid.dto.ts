import { IsOptional, IsBoolean } from "class-validator";

export class UpsertFirstAidDto {
  @IsOptional()
  @IsBoolean()
  has_kit?: boolean;

  @IsOptional()
  @IsBoolean()
  knows_cpr?: boolean;
}

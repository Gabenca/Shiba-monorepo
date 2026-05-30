import { IsOptional, IsBoolean } from "class-validator";

export class UpsertFirstAidDto {
  @IsOptional()
  @IsBoolean()
  enterosgel?: boolean;

  @IsOptional()
  @IsBoolean()
  chlorhexidine?: boolean;

  @IsOptional()
  @IsBoolean()
  antihistamine?: boolean;

  @IsOptional()
  @IsBoolean()
  bandage?: boolean;

  @IsOptional()
  @IsBoolean()
  selfFixingPatch?: boolean;
}

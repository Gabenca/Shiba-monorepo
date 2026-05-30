import { IsOptional, IsString } from "class-validator";

export class UpdateCommunityDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  tg_link?: string;

  @IsOptional()
  @IsString()
  avatar_url?: string;
}

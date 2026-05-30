import { IsOptional, IsString, IsBoolean } from "class-validator";

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsString()
  tgname?: string;

  @IsOptional()
  @IsBoolean()
  is_show_tgname?: boolean;

  @IsOptional()
  @IsString()
  kennel_name?: string;

  @IsOptional()
  @IsString()
  kennel_city?: string;

  @IsOptional()
  @IsString()
  kennel_prefix?: string;

  @IsOptional()
  @IsString()
  community_title?: string;

  @IsOptional()
  @IsString()
  community_avatar_url?: string;

  @IsOptional()
  @IsString()
  community_tg_link?: string;
}

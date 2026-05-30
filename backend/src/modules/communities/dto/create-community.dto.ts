import { IsString, IsOptional } from "class-validator";

export class CreateCommunityDto {
  @IsString()
  title!: string;

  @IsString()
  tg_link!: string;

  @IsOptional()
  @IsString()
  avatar_url?: string;
}

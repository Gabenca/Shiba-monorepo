import { IsString } from "class-validator";

export class LikeDto {
  @IsString()
  itemId!: string;
}

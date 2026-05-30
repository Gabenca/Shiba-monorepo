import { IsString } from "class-validator";

export class CreateExpertPostDto {
  @IsString()
  body!: string;
}

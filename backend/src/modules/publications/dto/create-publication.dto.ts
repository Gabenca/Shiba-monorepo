import { IsString, IsUUID } from "class-validator";

export class CreatePublicationDto {
  @IsUUID()
  sibaId!: string;

  @IsString()
  imageUrl!: string;
}

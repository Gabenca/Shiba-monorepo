import { IsUUID } from "class-validator";

export class LinkSibaDto {
  @IsUUID()
  sibaId!: string;

  @IsUUID()
  kennelId!: string;
}

import { IsString } from "class-validator";

export class CreateReferralDto {
  @IsString()
  code!: string;
}

import { IsNumber } from "class-validator";

export class AddWeightDto {
  @IsNumber()
  weightKg!: number;
}

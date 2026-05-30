import { IsArray, IsNumber } from "class-validator";

export class UpdateCoordsDto {
  @IsArray()
  @IsNumber({}, { each: true })
  coordinates!: number[];
}

import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
} from "@nestjs/common";
import { SibasService } from "./sibas.service";
import { UpdateSibaDto } from "./dto/update-siba.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("sibas")
export class SibasController {
  constructor(private readonly sibasService: SibasService) {}

  @Get("me")
  getMySiba(@CurrentUser() user: User) {
    return this.sibasService.getMySiba(user.user_id);
  }

  @Get()
  getAllSibas() {
    return this.sibasService.getAllSibas();
  }

  @Get(":id")
  getSibaById(@Param("id") id: string) {
    return this.sibasService.getSibaById(id);
  }

  @Patch(":id")
  updateSiba(@Param("id") id: string, @Body() dto: UpdateSibaDto) {
    return this.sibasService.updateSiba(id, dto);
  }
}

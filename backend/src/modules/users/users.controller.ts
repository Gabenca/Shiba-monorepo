import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  ForbiddenException,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { UpdateUserDto } from "./dto/update-user.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "./user.entity";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  getMe(@CurrentUser() user: User) {
    return this.usersService.getUser(user.user_id);
  }

  @Patch("me")
  updateMe(@CurrentUser() user: User, @Body() dto: UpdateUserDto) {
    return this.usersService.updateUser(user.user_id, dto);
  }

  @Delete("me")
  deleteMe(@CurrentUser() user: User) {
    return this.usersService.deleteUser(user.user_id);
  }

  @Get(":id")
  getUser(@Param("id") id: string, @CurrentUser() user: User) {
    if (id !== user.user_id) throw new ForbiddenException("Cannot access another user's data");
    return this.usersService.getUser(id);
  }
}

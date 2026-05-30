import { Controller, Get } from "@nestjs/common";
import { ReferralsService } from "./referrals.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("referrals")
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  @Get("my")
  getMy(@CurrentUser() user: User) {
    return this.referralsService.getByReferrer(user.user_id);
  }

  @Get("count")
  getCount(@CurrentUser() user: User) {
    return this.referralsService.getCount(user.user_id);
  }
}

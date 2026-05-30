import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class ReferralsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(referrerUserId: string, referredUserId: string) {
    return this.prisma.referral.create({
      data: {
        referrer_user_id: referrerUserId,
        referred_user_id: referredUserId,
      },
    });
  }

  async getByReferrer(userId: string) {
    return this.prisma.referral.findMany({
      where: { referrer_user_id: userId },
      orderBy: { created_at: "desc" },
    });
  }

  async getCount(userId: string): Promise<number> {
    return this.prisma.referral.count({
      where: { referrer_user_id: userId },
    });
  }
}

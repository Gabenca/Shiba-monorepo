import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Referral } from "./referral.entity";

@Injectable()
export class ReferralsService {
  constructor(
    @InjectRepository(Referral)
    private readonly referralsRepository: Repository<Referral>,
  ) {}

  async create(referrerUserId: string, referredUserId: string): Promise<Referral> {
    const referral = this.referralsRepository.create({
      referrer_user_id: referrerUserId,
      referred_user_id: referredUserId,
    });
    return this.referralsRepository.save(referral);
  }

  async getByReferrer(userId: string): Promise<Referral[]> {
    return this.referralsRepository.find({
      where: { referrer_user_id: userId },
      order: { created_at: "DESC" },
    });
  }

  async getCount(userId: string): Promise<number> {
    return this.referralsRepository.count({
      where: { referrer_user_id: userId },
    });
  }
}

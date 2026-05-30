import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { Siba } from "../sibas/siba.entity";
import { Friend } from "../friends/friend.entity";
import { CommunityMembership } from "../communities/community-membership.entity";
import { SibaPublication } from "../publications/siba-publication.entity";
import { ExpertPost } from "../expert-posts/expert-post.entity";
import { NewsLike } from "../likes/news-like.entity";
import { Referral } from "../referrals/referral.entity";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Siba)
    private readonly sibaRepository: Repository<Siba>,
    @InjectRepository(Friend)
    private readonly friendsRepository: Repository<Friend>,
    @InjectRepository(CommunityMembership)
    private readonly membershipRepository: Repository<CommunityMembership>,
    @InjectRepository(SibaPublication)
    private readonly publicationRepository: Repository<SibaPublication>,
    @InjectRepository(ExpertPost)
    private readonly expertPostRepository: Repository<ExpertPost>,
    @InjectRepository(NewsLike)
    private readonly newsLikeRepository: Repository<NewsLike>,
    @InjectRepository(Referral)
    private readonly referralRepository: Repository<Referral>,
  ) {}

  async getUser(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { user_id: id } });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.getUser(id);
    Object.assign(user, dto);
    return this.usersRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.getUser(id);
    await this.usersRepository.manager.transaction(async (manager) => {
      await manager.delete(Siba, { siba_user_id: id });
      await manager.delete(Friend, { user_id: id });
      await manager.delete(Friend, { friend_user_id: id });
      await manager.delete(CommunityMembership, { user_id: id });
      await manager.delete(SibaPublication, { created_by: id });
      await manager.delete(ExpertPost, { author_user_id: id });
      await manager.delete(NewsLike, { user_id: id });
      await manager.delete(Referral, { referrer_user_id: id });
      await manager.delete(Referral, { referred_user_id: id });
      await manager.remove(user);
    });
  }

  async getByPromoCode(code: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { promo_code: code } });
  }

  async getBreederIds(): Promise<string[]> {
    const breeders = await this.usersRepository.find({
      where: { account_type: "breeder" },
      select: ["user_id"],
    });
    return breeders.map((b) => b.user_id);
  }
}

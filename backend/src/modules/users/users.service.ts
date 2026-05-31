import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { user_id: id },
      omit: { password_hash: true },
    });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    await this.getUser(id);
    return this.prisma.user.update({
      where: { user_id: id },
      data: dto,
      omit: { password_hash: true },
    });
  }

  async deleteUser(id: string): Promise<void> {
    await this.getUser(id);
    await this.prisma.$transaction(async (tx) => {
      await tx.siba.deleteMany({ where: { siba_user_id: id } });
      await tx.friend.deleteMany({ where: { user_id: id } });
      await tx.friend.deleteMany({ where: { friend_user_id: id } });
      await tx.communityMembership.deleteMany({ where: { user_id: id } });
      await tx.sibaPublication.deleteMany({ where: { created_by: id } });
      await tx.expertPost.deleteMany({ where: { author_user_id: id } });
      await tx.newsLike.deleteMany({ where: { user_id: id } });
      await tx.referral.deleteMany({ where: { referrer_user_id: id } });
      await tx.referral.deleteMany({ where: { referred_user_id: id } });
      await tx.user.delete({ where: { user_id: id } });
    });
  }

  async getByPromoCode(code: string) {
    return this.prisma.user.findFirst({ where: { promo_code: code } });
  }

  async getBreederIds(): Promise<string[]> {
    const breeders = await this.prisma.user.findMany({
      where: { account_type: "breeder" },
      select: { user_id: true },
    });
    return breeders.map((b) => b.user_id);
  }
}

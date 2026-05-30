import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class FriendsService {
  constructor(private readonly prisma: PrismaService) {}

  async subscribe(userId: string, friendUserId: string) {
    if (userId === friendUserId) {
      throw new ConflictException("Cannot subscribe to yourself");
    }

    const existing = await this.prisma.friend.findFirst({
      where: { user_id: userId, friend_user_id: friendUserId },
    });
    if (existing) throw new ConflictException("Already subscribed");

    const friendUser = await this.prisma.user.findUnique({
      where: { user_id: friendUserId },
    });
    if (!friendUser) throw new NotFoundException("Target user not found");

    const saved = await this.prisma.friend.create({
      data: { user_id: userId, friend_user_id: friendUserId },
    });

    await this.incrementFollowings(userId);
    await this.incrementFollowers(friendUserId);

    return saved;
  }

  async unsubscribe(userId: string, friendUserId: string): Promise<void> {
    const friend = await this.prisma.friend.findFirst({
      where: { user_id: userId, friend_user_id: friendUserId },
    });
    if (!friend) throw new NotFoundException("Subscription not found");

    await this.prisma.friend.delete({ where: { id: friend.id } });

    await this.decrementFollowings(userId);
    await this.decrementFollowers(friendUserId);
  }

  async getFollowers(userId: string): Promise<string[]> {
    const friends = await this.prisma.friend.findMany({
      where: { friend_user_id: userId },
      select: { user_id: true },
    });
    return friends.map((f) => f.user_id);
  }

  async getFollowings(userId: string): Promise<string[]> {
    const friends = await this.prisma.friend.findMany({
      where: { user_id: userId },
      select: { friend_user_id: true },
    });
    return friends.map((f) => f.friend_user_id);
  }

  async getCounts(userId: string): Promise<{ followers: number; followings: number }> {
    const siba = await this.prisma.siba.findUnique({
      where: { siba_user_id: userId },
      select: { followers: true, followings: true },
    });
    return {
      followers: siba?.followers ?? 0,
      followings: siba?.followings ?? 0,
    };
  }

  async isFollowing(userId: string, targetUserId: string): Promise<boolean> {
    const count = await this.prisma.friend.count({
      where: { user_id: userId, friend_user_id: targetUserId },
    });
    return count > 0;
  }

  private async incrementFollowings(userId: string): Promise<void> {
    await this.prisma.$executeRaw`UPDATE sibains SET followings = COALESCE(followings, 0) + 1 WHERE siba_user_id = ${userId}`;
  }

  private async decrementFollowings(userId: string): Promise<void> {
    await this.prisma.$executeRaw`UPDATE sibains SET followings = GREATEST(COALESCE(followings, 0) - 1, 0) WHERE siba_user_id = ${userId}`;
  }

  private async incrementFollowers(userId: string): Promise<void> {
    await this.prisma.$executeRaw`UPDATE sibains SET followers = COALESCE(followers, 0) + 1 WHERE siba_user_id = ${userId}`;
  }

  private async decrementFollowers(userId: string): Promise<void> {
    await this.prisma.$executeRaw`UPDATE sibains SET followers = GREATEST(COALESCE(followers, 0) - 1, 0) WHERE siba_user_id = ${userId}`;
  }
}

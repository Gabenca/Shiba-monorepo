import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Friend } from "./friend.entity";
import { User } from "../users/user.entity";
import { Siba } from "../sibas/siba.entity";

@Injectable()
export class FriendsService {
  constructor(
    @InjectRepository(Friend)
    private readonly friendsRepository: Repository<Friend>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Siba)
    private readonly sibasRepository: Repository<Siba>,
  ) {}

  async subscribe(
    userId: string,
    friendUserId: string,
  ): Promise<Friend> {
    if (userId === friendUserId) {
      throw new ConflictException("Cannot subscribe to yourself");
    }

    const existing = await this.friendsRepository.findOne({
      where: { user_id: userId, friend_user_id: friendUserId },
    });
    if (existing) throw new ConflictException("Already subscribed");

    const friendUser = await this.usersRepository.findOne({
      where: { user_id: friendUserId },
    });
    if (!friendUser) throw new NotFoundException("Target user not found");

    const friend = this.friendsRepository.create({
      user_id: userId,
      friend_user_id: friendUserId,
    });
    const saved = await this.friendsRepository.save(friend);

    await this.incrementFollowings(userId);
    await this.incrementFollowers(friendUserId);

    return saved;
  }

  async unsubscribe(userId: string, friendUserId: string): Promise<void> {
    const friend = await this.friendsRepository.findOne({
      where: { user_id: userId, friend_user_id: friendUserId },
    });
    if (!friend) throw new NotFoundException("Subscription not found");

    await this.friendsRepository.remove(friend);

    await this.decrementFollowings(userId);
    await this.decrementFollowers(friendUserId);
  }

  async getFollowers(userId: string): Promise<string[]> {
    const friends = await this.friendsRepository.find({
      where: { friend_user_id: userId },
      select: ["user_id"],
    });
    return friends.map((f) => f.user_id);
  }

  async getFollowings(userId: string): Promise<string[]> {
    const friends = await this.friendsRepository.find({
      where: { user_id: userId },
      select: ["friend_user_id"],
    });
    return friends.map((f) => f.friend_user_id);
  }

  async getCounts(userId: string): Promise<{ followers: number; followings: number }> {
    const siba = await this.sibasRepository.findOne({
      where: { siba_user_id: userId },
      select: ["followers", "followings"],
    });
    return {
      followers: siba?.followers ?? 0,
      followings: siba?.followings ?? 0,
    };
  }

  async isFollowing(
    userId: string,
    targetUserId: string,
  ): Promise<boolean> {
    const count = await this.friendsRepository.count({
      where: { user_id: userId, friend_user_id: targetUserId },
    });
    return count > 0;
  }

  private async incrementFollowings(userId: string): Promise<void> {
    await this.sibasRepository
      .createQueryBuilder()
      .update()
      .set({ followings: () => "COALESCE(followings, 0) + 1" })
      .where("siba_user_id = :userId", { userId })
      .execute();
  }

  private async decrementFollowings(userId: string): Promise<void> {
    await this.sibasRepository
      .createQueryBuilder()
      .update()
      .set({ followings: () => "GREATEST(COALESCE(followings, 0) - 1, 0)" })
      .where("siba_user_id = :userId", { userId })
      .execute();
  }

  private async incrementFollowers(userId: string): Promise<void> {
    await this.sibasRepository
      .createQueryBuilder()
      .update()
      .set({ followers: () => "COALESCE(followers, 0) + 1" })
      .where("siba_user_id = :userId", { userId })
      .execute();
  }

  private async decrementFollowers(userId: string): Promise<void> {
    await this.sibasRepository
      .createQueryBuilder()
      .update()
      .set({ followers: () => "GREATEST(COALESCE(followers, 0) - 1, 0)" })
      .where("siba_user_id = :userId", { userId })
      .execute();
  }
}

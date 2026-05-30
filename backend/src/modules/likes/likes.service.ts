import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { NewsLike } from "./news-like.entity";

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(NewsLike)
    private readonly likesRepository: Repository<NewsLike>,
  ) {}

  async like(itemId: string, userId: string): Promise<NewsLike> {
    const existing = await this.likesRepository.findOne({
      where: { item_id: itemId, user_id: userId },
    });
    if (existing) throw new ConflictException("Already liked");
    const like = this.likesRepository.create({
      id: uuidv4(),
      item_id: itemId,
      user_id: userId,
    });
    return this.likesRepository.save(like);
  }

  async unlike(itemId: string, userId: string): Promise<void> {
    const like = await this.likesRepository.findOne({
      where: { item_id: itemId, user_id: userId },
    });
    if (!like) throw new NotFoundException("Like not found");
    await this.likesRepository.remove(like);
  }

  async getLikes(itemIds: string[]): Promise<Map<string, string[]>> {
    const likes = await this.likesRepository.find({
      where: { item_id: In(itemIds) },
    });
    const map = new Map<string, string[]>();
    for (const id of itemIds) map.set(id, []);
    for (const like of likes) {
      map.get(like.item_id)!.push(like.user_id);
    }
    return map;
  }

  async isLiked(itemId: string, userId: string): Promise<boolean> {
    const count = await this.likesRepository.count({
      where: { item_id: itemId, user_id: userId },
    });
    return count > 0;
  }

  async getLikeCounts(itemIds: string[]): Promise<Record<string, number>> {
    const likes = await this.likesRepository.find({
      where: { item_id: In(itemIds) },
    });
    const counts: Record<string, number> = {};
    for (const id of itemIds) counts[id] = 0;
    for (const like of likes) {
      counts[like.item_id] = (counts[like.item_id] || 0) + 1;
    }
    return counts;
  }
}

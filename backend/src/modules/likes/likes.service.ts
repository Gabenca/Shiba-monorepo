import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class LikesService {
  constructor(private readonly prisma: PrismaService) {}

  async like(itemId: string, userId: string) {
    const existing = await this.prisma.newsLike.findFirst({
      where: { item_id: itemId, user_id: userId },
    });
    if (existing) throw new ConflictException("Already liked");
    return this.prisma.newsLike.create({
      data: {
        id: uuidv4(),
        item_id: itemId,
        user_id: userId,
      },
    });
  }

  async unlike(itemId: string, userId: string): Promise<void> {
    const like = await this.prisma.newsLike.findFirst({
      where: { item_id: itemId, user_id: userId },
    });
    if (!like) throw new NotFoundException("Like not found");
    await this.prisma.newsLike.delete({ where: { id: like.id } });
  }

  async getLikes(itemIds: string[]): Promise<Map<string, string[]>> {
    const likes = await this.prisma.newsLike.findMany({
      where: { item_id: { in: itemIds } },
    });
    const map = new Map<string, string[]>();
    for (const id of itemIds) map.set(id, []);
    for (const like of likes) {
      map.get(like.item_id)!.push(like.user_id);
    }
    return map;
  }

  async isLiked(itemId: string, userId: string): Promise<boolean> {
    const count = await this.prisma.newsLike.count({
      where: { item_id: itemId, user_id: userId },
    });
    return count > 0;
  }

  async getLikeCounts(itemIds: string[]): Promise<Record<string, number>> {
    const likes = await this.prisma.newsLike.findMany({
      where: { item_id: { in: itemIds } },
    });
    const counts: Record<string, number> = {};
    for (const id of itemIds) counts[id] = 0;
    for (const like of likes) {
      counts[like.item_id] = (counts[like.item_id] || 0) + 1;
    }
    return counts;
  }
}

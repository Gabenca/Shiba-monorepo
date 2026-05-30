import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

export interface FeedItem {
  id: string;
  date: string;
  type: string;
  actor: { sibaId: string | null; name: string; avatar: string } | null;
  verb: string;
  target?: Record<string, unknown>;
}

@Injectable()
export class NewsFeedService {
  constructor(private readonly prisma: PrismaService) {}

  async getFeed(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<{ items: FeedItem[]; total: number }> {
    const followings = await this.prisma.friend.findMany({
      where: { user_id: userId },
      select: { friend_user_id: true, created_at: true },
    });
    const followingIds = followings.map((f) => f.friend_user_id);
    if (followingIds.length === 0) return { items: [], total: 0 };

    const allItems: FeedItem[] = [];

    const breeders = await this.getBreederExpertPosts(followingIds);
    allItems.push(...breeders);

    const visits = await this.getPlaceVisits(followingIds);
    allItems.push(...visits);

    const newPlaces = await this.getNewPlaces(followingIds);
    allItems.push(...newPlaces);

    const subscriptions = followings.map((f) => ({
      id: f.friend_user_id,
      date: f.created_at.toISOString(),
      type: "subscription",
      actor: null,
      verb: "вы подписались",
      target: { friendUserId: f.friend_user_id },
    }));
    allItems.push(...subscriptions);

    const academy = await this.getAcademyProgress(followingIds);
    allItems.push(...academy);

    const publications = await this.getPublications24h(followingIds);
    allItems.push(...publications);

    allItems.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    const total = allItems.length;
    const paginated = allItems.slice(offset, offset + limit);

    return { items: paginated, total };
  }

  private async getBreederExpertPosts(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const posts = await this.prisma.expertPost.findMany({
      where: { author_user_id: { in: followingIds } },
      orderBy: { created_at: "desc" },
      include: { author: true },
    });
    return posts.map((p) => ({
      id: p.id,
      date: p.created_at.toISOString(),
      type: "expert_post",
      actor: {
        sibaId: null,
        name: p.author.nickname || p.author.tgname || "Breeder",
        avatar: "",
      },
      verb: "опубликовал(а) пост",
      target: { body: p.body },
    }));
  }

  private async getPlaceVisits(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const sibas = await this.prisma.siba.findMany({
      where: { siba_user_id: { in: followingIds } },
    });
    const sibaIds = sibas.map((s) => s.id);
    if (sibaIds.length === 0) return [];

    const sibaMap = new Map(sibas.map((s) => [s.id, s]));

    const items: FeedItem[] = [];

    const [cafeVisits, parkVisits, groomerVisits] = await Promise.all([
      this.prisma.cafeVisit.findMany({
        where: { siba_id: { in: sibaIds } },
        orderBy: { visited_at: "desc" },
        take: 50,
      }),
      this.prisma.parkVisit.findMany({
        where: { siba_id: { in: sibaIds } },
        orderBy: { visited_at: "desc" },
        take: 50,
      }),
      this.prisma.groomerVisit.findMany({
        where: { siba_id: { in: sibaIds } },
        orderBy: { visited_at: "desc" },
        take: 50,
      }),
    ]);

    for (const v of cafeVisits) {
      const siba = sibaMap.get(v.siba_id);
      items.push({
        id: v.id,
        date: v.visited_at.toISOString(),
        type: "place_visit",
        actor: {
          sibaId: siba?.id ?? null,
          name: siba?.siba_name ?? "Unknown",
          avatar: siba?.siba_icon ?? "default",
        },
        verb: "посетил(а) кафе",
        target: { placeId: v.cafe_id },
      });
    }
    for (const v of parkVisits) {
      const siba = sibaMap.get(v.siba_id);
      items.push({
        id: v.id,
        date: v.visited_at.toISOString(),
        type: "place_visit",
        actor: {
          sibaId: siba?.id ?? null,
          name: siba?.siba_name ?? "Unknown",
          avatar: siba?.siba_icon ?? "default",
        },
        verb: "посетил(а) парк",
        target: { placeId: v.park_id },
      });
    }
    for (const v of groomerVisits) {
      const siba = sibaMap.get(v.siba_id);
      items.push({
        id: v.id,
        date: v.visited_at.toISOString(),
        type: "place_visit",
        actor: {
          sibaId: siba?.id ?? null,
          name: siba?.siba_name ?? "Unknown",
          avatar: siba?.siba_icon ?? "default",
        },
        verb: "посетил(а) груминг",
        target: { placeId: v.groomer_id },
      });
    }

    return items;
  }

  private async getNewPlaces(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const items: FeedItem[] = [];

    const cafes = await this.prisma.cafe.findMany({
      where: { created_by: { in: followingIds } },
      orderBy: { created_at: "desc" },
      take: 50,
    });
    for (const p of cafes) {
      items.push({
        id: p.id,
        date: p.created_at.toISOString(),
        type: "new_place",
        actor: null,
        verb: `добавлено новое место: ${p.name}`,
        target: { kind: "cafe", placeId: p.id, name: p.name },
      });
    }

    const parks = await this.prisma.park.findMany({
      where: { created_by: { in: followingIds } },
      orderBy: { created_at: "desc" },
      take: 50,
    });
    for (const p of parks) {
      items.push({
        id: p.id,
        date: p.created_at.toISOString(),
        type: "new_place",
        actor: null,
        verb: `добавлено новое место: ${p.name}`,
        target: { kind: "park", placeId: p.id, name: p.name },
      });
    }

    const groomers = await this.prisma.groomer.findMany({
      where: { created_by: { in: followingIds } },
      orderBy: { created_at: "desc" },
      take: 50,
    });
    for (const p of groomers) {
      items.push({
        id: p.id,
        date: p.created_at.toISOString(),
        type: "new_place",
        actor: null,
        verb: `добавлено новое место: ${p.name}`,
        target: { kind: "groomer", placeId: p.id, name: p.name },
      });
    }

    return items;
  }

  private async getAcademyProgress(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const sibas = await this.prisma.siba.findMany({
      where: { siba_user_id: { in: followingIds } },
    });
    const sibaIds = sibas.map((s) => s.id);
    if (sibaIds.length === 0) return [];

    const sibaMap = new Map(sibas.map((s) => [s.id, s]));

    const progresses = await this.prisma.academyProgress.findMany({
      where: { siba_id: { in: sibaIds } },
      orderBy: { updated_at: "desc" },
    });
    return progresses.map((a) => {
      const siba = sibaMap.get(a.siba_id);
      return {
        id: a.siba_id,
        date: a.updated_at.toISOString(),
        type: "academy_progress",
        actor: {
          sibaId: siba?.id ?? null,
          name: siba?.siba_name ?? "Unknown",
          avatar: siba?.siba_icon ?? "default",
        },
        verb: "изучил(а) новые навыки",
        target: { skillIds: a.learned_skill_ids },
      };
    });
  }

  private async getPublications24h(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const sibas = await this.prisma.siba.findMany({
      where: { siba_user_id: { in: followingIds } },
    });
    const sibaIds = sibas.map((s) => s.id);
    if (sibaIds.length === 0) return [];

    const sibaMap = new Map(sibas.map((s) => [s.id, s]));

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const pubs = await this.prisma.sibaPublication.findMany({
      where: { siba_id: { in: sibaIds }, created_at: { gt: since24h } },
      orderBy: { created_at: "desc" },
    });
    return pubs.map((p) => {
      const siba = sibaMap.get(p.siba_id);
      return {
        id: p.id,
        date: p.created_at.toISOString(),
        type: "publication",
        actor: {
          sibaId: siba?.id ?? null,
          name: siba?.siba_name ?? "Unknown",
          avatar: siba?.siba_icon ?? "default",
        },
        verb: "опубликовал(а) фото",
        target: { imageUrl: p.image_url },
      };
    });
  }
}

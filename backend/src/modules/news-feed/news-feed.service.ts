import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In, MoreThan } from "typeorm";
import { Friend } from "../friends/friend.entity";
import { ExpertPost } from "../expert-posts/expert-post.entity";
import { CafeVisit } from "../visits/cafe-visit.entity";
import { ParkVisit } from "../visits/park-visit.entity";
import { GroomerVisit } from "../visits/groomer-visit.entity";
import { Cafe } from "../places/cafe.entity";
import { Park } from "../places/park.entity";
import { Groomer } from "../places/groomer.entity";
import { AcademyProgress } from "../academy/academy-progress.entity";
import { SibaPublication } from "../publications/siba-publication.entity";
import { Siba } from "../sibas/siba.entity";

export interface FeedItem {
  id: string;
  date: string;
  type: string;
  actor: { sibaId: string | null; name: string; avatar: string } | null;
  verb: string;
  target?: Record<string, unknown>;
}

interface VisitWithPlaceId {
  id: string;
  siba_id: string;
  visited_at: Date;
  cafe_id?: string;
  park_id?: string;
  groomer_id?: string;
}

@Injectable()
export class NewsFeedService {
  constructor(
    @InjectRepository(Friend)
    private readonly friendsRepository: Repository<Friend>,
    @InjectRepository(ExpertPost)
    private readonly expertPostsRepository: Repository<ExpertPost>,
    @InjectRepository(CafeVisit)
    private readonly cafeVisitRepo: Repository<CafeVisit>,
    @InjectRepository(ParkVisit)
    private readonly parkVisitRepo: Repository<ParkVisit>,
    @InjectRepository(GroomerVisit)
    private readonly groomerVisitRepo: Repository<GroomerVisit>,
    @InjectRepository(Cafe)
    private readonly cafeRepo: Repository<Cafe>,
    @InjectRepository(Park)
    private readonly parkRepo: Repository<Park>,
    @InjectRepository(Groomer)
    private readonly groomerRepo: Repository<Groomer>,
    @InjectRepository(AcademyProgress)
    private readonly academyRepo: Repository<AcademyProgress>,
    @InjectRepository(SibaPublication)
    private readonly publicationRepo: Repository<SibaPublication>,
    @InjectRepository(Siba)
    private readonly sibasRepository: Repository<Siba>,
  ) {}

  async getFeed(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<{ items: FeedItem[]; total: number }> {
    const followings = await this.friendsRepository.find({
      where: { user_id: userId },
      select: ["friend_user_id"],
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

    const subscriptions = this.getSubscriptionEvents(followings);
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
    const posts = await this.expertPostsRepository.find({
      where: { author_user_id: In(followingIds) },
      order: { created_at: "DESC" },
      relations: ["author"],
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
    const sibas = await this.sibasRepository.find({
      where: { siba_user_id: In(followingIds) },
    });
    const sibaIds = sibas.map((s) => s.id);
    if (sibaIds.length === 0) return [];

    const items: FeedItem[] = [];

    for (const [kind, repo] of Object.entries({
      cafe: this.cafeVisitRepo,
      park: this.parkVisitRepo,
      groomer: this.groomerVisitRepo,
    })) {
      const visits = await repo.find({
        where: { siba_id: In(sibaIds) },
        order: { visited_at: "DESC" },
        take: 50,
      });
      for (const v of visits) {
        const visit = v as unknown as VisitWithPlaceId;
        const siba = sibas.find((s) => s.id === visit.siba_id);
        const placeId = visit.cafe_id ?? visit.park_id ?? visit.groomer_id ?? "";
        items.push({
          id: visit.id,
          date: visit.visited_at.toISOString(),
          type: "place_visit",
          actor: {
            sibaId: siba?.id ?? null,
            name: siba?.siba_name ?? "Unknown",
            avatar: siba?.siba_icon ?? "default",
          },
          verb: `посетил(а) ${kind === "cafe" ? "кафе" : kind === "park" ? "парк" : "груминг"}`,
          target: { placeId },
        });
      }
    }

    return items;
  }

  private async getNewPlaces(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const items: FeedItem[] = [];

    for (const [kind, repo] of Object.entries({
      cafe: this.cafeRepo,
      park: this.parkRepo,
      groomer: this.groomerRepo,
    })) {
      const places = await repo.find({
        where: { created_by: In(followingIds) },
        order: { created_at: "DESC" },
        take: 50,
      });
      for (const p of places) {
        items.push({
          id: p.id,
          date: p.created_at.toISOString(),
          type: "new_place",
          actor: null,
          verb: `добавлено новое место: ${p.name}`,
          target: { kind, placeId: p.id, name: p.name },
        });
      }
    }

    return items;
  }

  private getSubscriptionEvents(
    followings: Friend[],
  ): FeedItem[] {
    return followings.map((f) => ({
      id: f.id,
      date: f.created_at.toISOString(),
      type: "subscription",
      actor: null,
      verb: "вы подписались",
      target: { friendUserId: f.friend_user_id },
    }));
  }

  private async getAcademyProgress(
    followingIds: string[],
  ): Promise<FeedItem[]> {
    const sibas = await this.sibasRepository.find({
      where: { siba_user_id: In(followingIds) },
    });
    const sibaIds = sibas.map((s) => s.id);
    if (sibaIds.length === 0) return [];

    const progresses = await this.academyRepo.find({
      where: { siba_id: In(sibaIds) },
      order: { updated_at: "DESC" },
    });
    return progresses.map((a) => {
      const siba = sibas.find((s) => s.id === a.siba_id);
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
    const sibas = await this.sibasRepository.find({
      where: { siba_user_id: In(followingIds) },
    });
    const sibaIds = sibas.map((s) => s.id);
    if (sibaIds.length === 0) return [];

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const pubs = await this.publicationRepo.find({
      where: { siba_id: In(sibaIds), created_at: MoreThan(since24h) },
      order: { created_at: "DESC" },
    });
    return pubs.map((p) => {
      const siba = sibas.find((s) => s.id === p.siba_id);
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

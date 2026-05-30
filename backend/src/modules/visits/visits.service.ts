import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, FindOptionsWhere } from "typeorm";
import { CafeVisit } from "./cafe-visit.entity";
import { ParkVisit } from "./park-visit.entity";
import { GroomerVisit } from "./groomer-visit.entity";
import { Cafe } from "../places/cafe.entity";
import { Park } from "../places/park.entity";
import { Groomer } from "../places/groomer.entity";
import { Siba } from "../sibas/siba.entity";
import { User } from "../users/user.entity";
import { PlaceKind } from "../places/places.service";

type VisitEntity = CafeVisit | ParkVisit | GroomerVisit;
type PlaceEntity = Cafe | Park | Groomer;

@Injectable()
export class VisitsService {
  private readonly visitRepos: Record<
    PlaceKind,
    Repository<VisitEntity>
  >;
  private readonly placeRepos: Record<
    PlaceKind,
    Repository<PlaceEntity>
  >;

  constructor(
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
    @InjectRepository(Siba)
    private readonly sibasRepository: Repository<Siba>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {
    this.visitRepos = {
      cafe: this.cafeVisitRepo as unknown as Repository<VisitEntity>,
      park: this.parkVisitRepo as unknown as Repository<VisitEntity>,
      groomer: this.groomerVisitRepo as unknown as Repository<VisitEntity>,
    };
    this.placeRepos = {
      cafe: this.cafeRepo as unknown as Repository<PlaceEntity>,
      park: this.parkRepo as unknown as Repository<PlaceEntity>,
      groomer: this.groomerRepo as unknown as Repository<PlaceEntity>,
    };
  }

  private getVisitRepo(kind: PlaceKind): Repository<VisitEntity> {
    const repo = this.visitRepos[kind];
    if (!repo) throw new BadRequestException(`Invalid kind: ${kind}`);
    return repo;
  }

  private getPlaceRepo(kind: PlaceKind): Repository<PlaceEntity> {
    const repo = this.placeRepos[kind];
    if (!repo) throw new BadRequestException(`Invalid kind: ${kind}`);
    return repo;
  }

  async visit(
    kind: PlaceKind,
    placeId: string,
    sibaId: string,
    userId: string,
  ): Promise<VisitEntity> {
    const user = await this.usersRepository.findOne({
      where: { user_id: userId },
    });
    if (!user) throw new NotFoundException("User not found");
    if (user.account_type === "breeder") {
      throw new ForbiddenException("Breeders cannot visit places");
    }

    const place = await this.getPlaceRepo(kind).findOne({
      where: { id: placeId } as FindOptionsWhere<PlaceEntity>,
    });
    if (!place) throw new NotFoundException(`${kind} not found`);

    const canVisit = await this.canVisitAgain(kind, placeId, sibaId);
    if (!canVisit) {
      throw new BadRequestException("Cooldown active — try again in 24h");
    }

    const visit = this.getVisitRepo(kind).create({
      [`${kind}_id`]: placeId,
      siba_id: sibaId,
    } as Partial<VisitEntity>);
    const saved = await this.getVisitRepo(kind).save(visit);

    const column = kind === "cafe" ? "cafe" : kind === "park" ? "park" : "groomer";
    await this.sibasRepository
      .createQueryBuilder()
      .update()
      .set({ [column]: () => `COALESCE(${column}, 0) + 1` })
      .where("id = :sibaId", { sibaId })
      .execute();

    return saved as VisitEntity;
  }

  async canVisitAgain(
    kind: PlaceKind,
    placeId: string,
    sibaId: string,
  ): Promise<boolean> {
    const repo = this.getVisitRepo(kind);
    const column = `${kind}_id`;
    const lastVisit = await repo.findOne({
      where: { [column]: placeId, siba_id: sibaId } as FindOptionsWhere<VisitEntity>,
      order: { visited_at: "DESC" },
    });
    if (!lastVisit) return true;

    const now = new Date();
    const diff = now.getTime() - lastVisit.visited_at.getTime();
    return diff >= 24 * 60 * 60 * 1000;
  }

  async getVisits(
    kind: PlaceKind,
    placeId: string,
  ): Promise<VisitEntity[]> {
    const column = `${kind}_id`;
    return this.getVisitRepo(kind).find({
      where: { [column]: placeId } as FindOptionsWhere<VisitEntity>,
      order: { visited_at: "DESC" },
    });
  }
}

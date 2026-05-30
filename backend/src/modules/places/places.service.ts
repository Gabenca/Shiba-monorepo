import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, FindOptionsWhere } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { Cafe } from "./cafe.entity";
import { Park } from "./park.entity";
import { Groomer } from "./groomer.entity";
import { CreatePlaceDto } from "./dto/create-place.dto";
import { UpdatePlaceDto } from "./dto/update-place.dto";

export type PlaceKind = "cafe" | "park" | "groomer";

@Injectable()
export class PlacesService {
  private readonly kindMap: Record<
    PlaceKind,
    { repo: Repository<Cafe | Park | Groomer> }
  >;

  constructor(
    @InjectRepository(Cafe)
    private readonly cafeRepository: Repository<Cafe>,
    @InjectRepository(Park)
    private readonly parkRepository: Repository<Park>,
    @InjectRepository(Groomer)
    private readonly groomerRepository: Repository<Groomer>,
  ) {
    this.kindMap = {
      cafe: { repo: this.cafeRepository as unknown as Repository<Cafe | Park | Groomer> },
      park: { repo: this.parkRepository as unknown as Repository<Cafe | Park | Groomer> },
      groomer: { repo: this.groomerRepository as unknown as Repository<Cafe | Park | Groomer> },
    };
  }

  private getRepo(kind: PlaceKind): Repository<Cafe | Park | Groomer> {
    const entry = this.kindMap[kind];
    if (!entry) throw new BadRequestException(`Invalid place kind: ${kind}`);
    return entry.repo;
  }

  async getAll(kind: PlaceKind): Promise<(Cafe | Park | Groomer)[]> {
    return this.getRepo(kind).find();
  }

  async getById(kind: PlaceKind, id: string): Promise<Cafe | Park | Groomer> {
    const entity = await this.getRepo(kind).findOne({ where: { id } as FindOptionsWhere<Cafe | Park | Groomer> });
    if (!entity) throw new NotFoundException(`${kind} not found`);
    return entity;
  }

  async create(
    kind: PlaceKind,
    dto: CreatePlaceDto,
    userId: string,
  ): Promise<Cafe | Park | Groomer> {
    const entity = this.getRepo(kind).create({
      id: uuidv4(),
      ...dto,
      created_by: userId,
    } as Partial<Cafe | Park | Groomer>);
    return this.getRepo(kind).save(entity as (Cafe | Park | Groomer));
  }

  async update(
    kind: PlaceKind,
    id: string,
    dto: UpdatePlaceDto,
  ): Promise<Cafe | Park | Groomer> {
    const entity = await this.getById(kind, id);
    Object.assign(entity, dto);
    return this.getRepo(kind).save(entity);
  }
}

import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, In } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { Kennel } from "./kennel.entity";
import { SibaKennel } from "./siba-kennel.entity";
import { Siba } from "../sibas/siba.entity";

@Injectable()
export class KennelsService {
  constructor(
    @InjectRepository(Kennel)
    private readonly kennelRepository: Repository<Kennel>,
    @InjectRepository(SibaKennel)
    private readonly sibaKennelRepository: Repository<SibaKennel>,
    @InjectRepository(Siba)
    private readonly sibaRepository: Repository<Siba>,
  ) {}

  async getByCreator(userId: string): Promise<Kennel[]> {
    return this.kennelRepository.find({
      where: { created_by: userId },
      order: { created_at: "DESC" },
    });
  }

  async create(dto: Partial<Kennel>, userId: string): Promise<Kennel> {
    const kennel = this.kennelRepository.create({
      id: uuidv4(),
      ...dto,
      created_by: userId,
    });
    return this.kennelRepository.save(kennel);
  }

  async update(id: string, dto: Partial<Kennel>, userId: string): Promise<Kennel> {
    const kennel = await this.kennelRepository.findOne({ where: { id } });
    if (!kennel) throw new NotFoundException("Kennel not found");
    if (kennel.created_by !== userId) throw new ForbiddenException("Not your kennel");
    Object.assign(kennel, dto);
    return this.kennelRepository.save(kennel);
  }

  async delete(id: string, userId: string): Promise<void> {
    const kennel = await this.kennelRepository.findOne({ where: { id } });
    if (!kennel) throw new NotFoundException("Kennel not found");
    if (kennel.created_by !== userId) throw new ForbiddenException("Not your kennel");
    await this.kennelRepository.remove(kennel);
  }

  async search(query: string, limit = 20): Promise<Kennel[]> {
    return this.kennelRepository.find({
      where: [
        { name: Like(`%${query}%`), is_verified: true },
        { prefix: Like(`%${query}%`), is_verified: true },
      ],
      take: limit,
    });
  }

  async getSibasByKennel(kennelId: string): Promise<SibaKennel[]> {
    return this.sibaKennelRepository.find({
      where: { kennel_id: kennelId },
      relations: ["siba"],
    });
  }

  async getKennelForSiba(sibaId: string): Promise<Kennel | null> {
    const link = await this.sibaKennelRepository.findOne({
      where: { siba_id: sibaId },
      relations: ["kennel"],
    });
    return link?.kennel ?? null;
  }

  async getKennelTitlesBySibaIds(sibaIds: string[]): Promise<Map<string, string>> {
    const links = await this.sibaKennelRepository.find({
      where: { siba_id: In(sibaIds) },
      relations: ["kennel"],
    });
    const map = new Map<string, string>();
    for (const link of links) {
      map.set(link.siba_id, link.kennel.name);
    }
    return map;
  }

  async getRepAvatarMap(kennelIds: string[]): Promise<Map<string, string | null>> {
    const kennels = await this.kennelRepository.find({
      where: { id: In(kennelIds) },
    });
    const map = new Map<string, string | null>();
    for (const kennel of kennels) {
      map.set(kennel.id, kennel.doc_vet_passport_url ?? null);
    }
    return map;
  }

  async linkSibaToKennel(sibaId: string, kennelId: string): Promise<SibaKennel> {
    const link = this.sibaKennelRepository.create({
      id: uuidv4(),
      siba_id: sibaId,
      kennel_id: kennelId,
    });
    return this.sibaKennelRepository.save(link);
  }

  async unlinkSiba(sibaId: string): Promise<void> {
    const link = await this.sibaKennelRepository.findOne({ where: { siba_id: sibaId } });
    if (!link) throw new NotFoundException("Link not found");
    await this.sibaKennelRepository.remove(link);
  }
}

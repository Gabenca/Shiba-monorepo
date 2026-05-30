import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThanOrEqual } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { SibaPublication } from "./siba-publication.entity";

@Injectable()
export class PublicationsService {
  constructor(
    @InjectRepository(SibaPublication)
    private readonly pubRepository: Repository<SibaPublication>,
  ) {}

  async create(sibaId: string, userId: string, imageUrl: string): Promise<SibaPublication> {
    const pub = this.pubRepository.create({
      id: uuidv4(),
      siba_id: sibaId,
      created_by: userId,
      image_url: imageUrl,
    });
    return this.pubRepository.save(pub);
  }

  async getBySibaId(sibaId: string): Promise<SibaPublication[]> {
    return this.pubRepository.find({
      where: { siba_id: sibaId },
      order: { created_at: "DESC" },
    });
  }

  async getRecent(limit = 20, sibaId?: string, hours?: number): Promise<SibaPublication[]> {
    const where: Record<string, unknown> = {};
    if (sibaId) where.siba_id = sibaId;
    if (hours) {
      const since = new Date(Date.now() - hours * 60 * 60 * 1000);
      where.created_at = LessThanOrEqual(since);
    }
    return this.pubRepository.find({
      where,
      order: { created_at: "DESC" },
      take: limit,
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    const pub = await this.pubRepository.findOne({ where: { id } });
    if (!pub) throw new NotFoundException("Publication not found");
    if (pub.created_by !== userId) throw new ForbiddenException("Not your publication");
    await this.pubRepository.remove(pub);
  }
}

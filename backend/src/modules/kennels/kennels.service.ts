import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";
import { CreateKennelDto } from "./dto/create-kennel.dto";
import { UpdateKennelDto } from "./dto/update-kennel.dto";

@Injectable()
export class KennelsService {
  constructor(private readonly prisma: PrismaService) {}

  async getByCreator(userId: string) {
    return this.prisma.kennel.findMany({
      where: { created_by: userId },
      orderBy: { created_at: "desc" },
    });
  }

  async create(dto: CreateKennelDto, userId: string) {
    return this.prisma.kennel.create({
      data: {
        id: uuidv4(),
        ...dto,
        created_by: userId,
      },
    });
  }

  async update(id: string, dto: UpdateKennelDto, userId: string) {
    const kennel = await this.prisma.kennel.findUnique({ where: { id } });
    if (!kennel) throw new NotFoundException("Kennel not found");
    if (kennel.created_by !== userId) throw new ForbiddenException("Not your kennel");
    return this.prisma.kennel.update({ where: { id }, data: dto });
  }

  async delete(id: string, userId: string): Promise<void> {
    const kennel = await this.prisma.kennel.findUnique({ where: { id } });
    if (!kennel) throw new NotFoundException("Kennel not found");
    if (kennel.created_by !== userId) throw new ForbiddenException("Not your kennel");
    await this.prisma.kennel.delete({ where: { id } });
  }

  async search(query: string, limit = 20) {
    return this.prisma.kennel.findMany({
      where: {
        is_verified: true,
        OR: [
          { name: { contains: query } },
          { prefix: { contains: query } },
        ],
      },
      take: limit,
    });
  }

  async getSibasByKennel(kennelId: string) {
    return this.prisma.sibaKennel.findMany({
      where: { kennel_id: kennelId },
      include: { siba: true },
    });
  }

  async getKennelForSiba(sibaId: string) {
    const link = await this.prisma.sibaKennel.findFirst({
      where: { siba_id: sibaId },
      include: { kennel: true },
    });
    return link?.kennel ?? null;
  }

  async getKennelTitlesBySibaIds(sibaIds: string[]): Promise<Map<string, string>> {
    const links = await this.prisma.sibaKennel.findMany({
      where: { siba_id: { in: sibaIds } },
      include: { kennel: true },
    });
    const map = new Map<string, string>();
    for (const link of links) {
      map.set(link.siba_id, link.kennel.name);
    }
    return map;
  }

  async getRepAvatarMap(kennelIds: string[]): Promise<Map<string, string | null>> {
    const kennels = await this.prisma.kennel.findMany({
      where: { id: { in: kennelIds } },
    });
    const map = new Map<string, string | null>();
    for (const kennel of kennels) {
      map.set(kennel.id, kennel.doc_vet_passport_url ?? null);
    }
    return map;
  }

  async linkSibaToKennel(sibaId: string, kennelId: string) {
    return this.prisma.sibaKennel.create({
      data: {
        id: uuidv4(),
        siba_id: sibaId,
        kennel_id: kennelId,
      },
    });
  }

  async unlinkSiba(sibaId: string): Promise<void> {
    const link = await this.prisma.sibaKennel.findFirst({ where: { siba_id: sibaId } });
    if (!link) throw new NotFoundException("Link not found");
    await this.prisma.sibaKennel.delete({ where: { id: link.id } });
  }
}

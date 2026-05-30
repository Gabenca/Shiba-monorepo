import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class PublicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(sibaId: string, userId: string, imageUrl: string) {
    return this.prisma.sibaPublication.create({
      data: {
        id: uuidv4(),
        siba_id: sibaId,
        created_by: userId,
        image_url: imageUrl,
      },
    });
  }

  async getBySibaId(sibaId: string) {
    return this.prisma.sibaPublication.findMany({
      where: { siba_id: sibaId },
      orderBy: { created_at: "desc" },
    });
  }

  async getRecent(limit = 20, sibaId?: string, hours?: number) {
    const where: Record<string, unknown> = {};
    if (sibaId) where.siba_id = sibaId;
    if (hours) {
      const since = new Date(Date.now() - hours * 60 * 60 * 1000);
      where.created_at = { lte: since };
    }
    return this.prisma.sibaPublication.findMany({
      where,
      orderBy: { created_at: "desc" },
      take: limit,
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    const pub = await this.prisma.sibaPublication.findUnique({ where: { id } });
    if (!pub) throw new NotFoundException("Publication not found");
    if (pub.created_by !== userId) throw new ForbiddenException("Not your publication");
    await this.prisma.sibaPublication.delete({ where: { id } });
  }
}

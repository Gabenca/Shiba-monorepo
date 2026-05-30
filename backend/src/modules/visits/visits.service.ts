import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { PlaceKind } from "../places/places.service";

@Injectable()
export class VisitsService {
  constructor(private readonly prisma: PrismaService) {}

  async visit(kind: PlaceKind, placeId: string, sibaId: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { user_id: userId } });
    if (!user) throw new NotFoundException("User not found");
    if (user.account_type === "breeder") {
      throw new ForbiddenException("Breeders cannot visit places");
    }

    switch (kind) {
      case "cafe": {
        const place = await this.prisma.cafe.findUnique({ where: { id: placeId } });
        if (!place) throw new NotFoundException(`${kind} not found`);
        break;
      }
      case "park": {
        const place = await this.prisma.park.findUnique({ where: { id: placeId } });
        if (!place) throw new NotFoundException(`${kind} not found`);
        break;
      }
      case "groomer": {
        const place = await this.prisma.groomer.findUnique({ where: { id: placeId } });
        if (!place) throw new NotFoundException(`${kind} not found`);
        break;
      }
      default: throw new BadRequestException(`Invalid kind: ${kind}`);
    }

    const canVisit = await this.canVisitAgain(kind, placeId, sibaId);
    if (!canVisit) {
      throw new BadRequestException("Cooldown active — try again in 24h");
    }

    let saved;
    switch (kind) {
      case "cafe":
        saved = await this.prisma.cafeVisit.create({ data: { cafe_id: placeId, siba_id: sibaId } });
        break;
      case "park":
        saved = await this.prisma.parkVisit.create({ data: { park_id: placeId, siba_id: sibaId } });
        break;
      case "groomer":
        saved = await this.prisma.groomerVisit.create({ data: { groomer_id: placeId, siba_id: sibaId } });
        break;
      default: throw new BadRequestException(`Invalid kind: ${kind}`);
    }

    const column = kind;
    await this.prisma.$executeRawUnsafe(
      `UPDATE sibains SET ${column} = COALESCE(${column}, 0) + 1 WHERE id = $1`,
      sibaId
    );

    return saved;
  }

  async canVisitAgain(kind: PlaceKind, placeId: string, sibaId: string): Promise<boolean> {
    let lastVisit;
    switch (kind) {
      case "cafe":
        lastVisit = await this.prisma.cafeVisit.findFirst({
          where: { cafe_id: placeId, siba_id: sibaId },
          orderBy: { visited_at: "desc" },
        });
        break;
      case "park":
        lastVisit = await this.prisma.parkVisit.findFirst({
          where: { park_id: placeId, siba_id: sibaId },
          orderBy: { visited_at: "desc" },
        });
        break;
      case "groomer":
        lastVisit = await this.prisma.groomerVisit.findFirst({
          where: { groomer_id: placeId, siba_id: sibaId },
          orderBy: { visited_at: "desc" },
        });
        break;
    }
    if (!lastVisit) return true;

    const now = new Date();
    const diff = now.getTime() - new Date(lastVisit.visited_at).getTime();
    return diff >= 24 * 60 * 60 * 1000;
  }

  async getVisits(kind: PlaceKind, placeId: string) {
    switch (kind) {
      case "cafe":
        return this.prisma.cafeVisit.findMany({
          where: { cafe_id: placeId },
          orderBy: { visited_at: "desc" },
        });
      case "park":
        return this.prisma.parkVisit.findMany({
          where: { park_id: placeId },
          orderBy: { visited_at: "desc" },
        });
      case "groomer":
        return this.prisma.groomerVisit.findMany({
          where: { groomer_id: placeId },
          orderBy: { visited_at: "desc" },
        });
    }
  }
}

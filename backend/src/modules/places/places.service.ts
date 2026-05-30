import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";
import { CreatePlaceDto } from "./dto/create-place.dto";
import { UpdatePlaceDto } from "./dto/update-place.dto";

export type PlaceKind = "cafe" | "park" | "groomer";

@Injectable()
export class PlacesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(kind: PlaceKind) {
    switch (kind) {
      case "cafe": return this.prisma.cafe.findMany();
      case "park": return this.prisma.park.findMany();
      case "groomer": return this.prisma.groomer.findMany();
    }
  }

  async getById(kind: PlaceKind, id: string) {
    switch (kind) {
      case "cafe": {
        const entity = await this.prisma.cafe.findUnique({ where: { id } });
        if (!entity) throw new NotFoundException(`${kind} not found`);
        return entity;
      }
      case "park": {
        const entity = await this.prisma.park.findUnique({ where: { id } });
        if (!entity) throw new NotFoundException(`${kind} not found`);
        return entity;
      }
      case "groomer": {
        const entity = await this.prisma.groomer.findUnique({ where: { id } });
        if (!entity) throw new NotFoundException(`${kind} not found`);
        return entity;
      }
    }
  }

  async create(kind: PlaceKind, dto: CreatePlaceDto, userId: string) {
    const data = { id: uuidv4(), ...dto, created_by: userId };
    switch (kind) {
      case "cafe": return this.prisma.cafe.create({ data });
      case "park": return this.prisma.park.create({ data });
      case "groomer": return this.prisma.groomer.create({ data });
    }
  }

  async update(kind: PlaceKind, id: string, dto: UpdatePlaceDto) {
    await this.getById(kind, id);
    switch (kind) {
      case "cafe": return this.prisma.cafe.update({ where: { id }, data: dto });
      case "park": return this.prisma.park.update({ where: { id }, data: dto });
      case "groomer": return this.prisma.groomer.update({ where: { id }, data: dto });
    }
  }
}

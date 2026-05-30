import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { UpdateSibaDto } from "./dto/update-siba.dto";
import { UpdateCoordsDto } from "./dto/update-coords.dto";

@Injectable()
export class SibasService {
  constructor(private readonly prisma: PrismaService) {}

  async getMySiba(userId: string) {
    return this.prisma.siba.findUnique({
      where: { siba_user_id: userId },
    });
  }

  async getAllSibas() {
    return this.prisma.siba.findMany();
  }

  async getSibaById(id: string) {
    const siba = await this.prisma.siba.findUnique({ where: { id } });
    if (!siba) throw new NotFoundException("Siba not found");
    return siba;
  }

  async getSibaByUserId(userId: string) {
    return this.prisma.siba.findUnique({
      where: { siba_user_id: userId },
    });
  }

  async updateSiba(id: string, dto: UpdateSibaDto) {
    await this.getSibaById(id);
    return this.prisma.siba.update({ where: { id }, data: dto });
  }

  async updateCoords(id: string, coords: UpdateCoordsDto) {
    await this.getSibaById(id);
    return this.prisma.siba.update({
      where: { id },
      data: { coordinates: coords.coordinates },
    });
  }

  async updateStatus(id: string, status: string) {
    await this.getSibaById(id);
    return this.prisma.siba.update({ where: { id }, data: { status } });
  }
}

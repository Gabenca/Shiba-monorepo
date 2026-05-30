import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Siba } from "./siba.entity";
import { UpdateSibaDto } from "./dto/update-siba.dto";
import { UpdateCoordsDto } from "./dto/update-coords.dto";

@Injectable()
export class SibasService {
  constructor(
    @InjectRepository(Siba)
    private readonly sibasRepository: Repository<Siba>,
  ) {}

  async getMySiba(userId: string): Promise<Siba | null> {
    return this.sibasRepository.findOne({
      where: { siba_user_id: userId },
    });
  }

  async getAllSibas(): Promise<Siba[]> {
    return this.sibasRepository.find();
  }

  async getSibaById(id: string): Promise<Siba> {
    const siba = await this.sibasRepository.findOne({ where: { id } });
    if (!siba) throw new NotFoundException("Siba not found");
    return siba;
  }

  async getSibaByUserId(userId: string): Promise<Siba | null> {
    return this.sibasRepository.findOne({
      where: { siba_user_id: userId },
    });
  }

  async updateSiba(id: string, dto: UpdateSibaDto): Promise<Siba> {
    const siba = await this.getSibaById(id);
    Object.assign(siba, dto);
    return this.sibasRepository.save(siba);
  }

  async updateCoords(id: string, coords: UpdateCoordsDto): Promise<Siba> {
    const siba = await this.getSibaById(id);
    siba.coordinates = coords.coordinates;
    return this.sibasRepository.save(siba);
  }

  async updateStatus(id: string, status: string): Promise<Siba> {
    const siba = await this.getSibaById(id);
    siba.status = status as Siba["status"];
    return this.sibasRepository.save(siba);
  }
}

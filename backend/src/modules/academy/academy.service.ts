import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AcademyProgress } from "./academy-progress.entity";

@Injectable()
export class AcademyService {
  constructor(
    @InjectRepository(AcademyProgress)
    private readonly academyRepository: Repository<AcademyProgress>,
  ) {}

  async getProgress(sibaId: string): Promise<AcademyProgress | null> {
    return this.academyRepository.findOne({ where: { siba_id: sibaId } });
  }

  async updateProgress(sibaId: string, learnedSkillIds: string[]): Promise<AcademyProgress> {
    let progress = await this.academyRepository.findOne({ where: { siba_id: sibaId } });
    if (!progress) {
      progress = this.academyRepository.create({
        siba_id: sibaId,
        learned_skill_ids: learnedSkillIds,
      });
    } else {
      progress.learned_skill_ids = learnedSkillIds;
    }
    return this.academyRepository.save(progress);
  }

  async addSkill(sibaId: string, skillId: string): Promise<AcademyProgress> {
    let progress = await this.academyRepository.findOne({ where: { siba_id: sibaId } });
    if (!progress) {
      progress = this.academyRepository.create({
        siba_id: sibaId,
        learned_skill_ids: [skillId],
      });
    } else if (!progress.learned_skill_ids.includes(skillId)) {
      progress.learned_skill_ids = [...progress.learned_skill_ids, skillId];
    }
    return this.academyRepository.save(progress);
  }
}

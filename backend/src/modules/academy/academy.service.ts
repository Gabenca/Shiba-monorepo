import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class AcademyService {
  constructor(private readonly prisma: PrismaService) {}

  async getProgress(sibaId: string) {
    return this.prisma.academyProgress.findUnique({ where: { siba_id: sibaId } });
  }

  async updateProgress(sibaId: string, learnedSkillIds: string[]) {
    return this.prisma.academyProgress.upsert({
      where: { siba_id: sibaId },
      create: { siba_id: sibaId, learned_skill_ids: learnedSkillIds },
      update: { learned_skill_ids: learnedSkillIds },
    });
  }

  async addSkill(sibaId: string, skillId: string) {
    const progress = await this.prisma.academyProgress.findUnique({ where: { siba_id: sibaId } });
    if (!progress) {
      return this.prisma.academyProgress.create({
        data: { siba_id: sibaId, learned_skill_ids: [skillId] },
      });
    }
    if (!progress.learned_skill_ids.includes(skillId)) {
      return this.prisma.academyProgress.update({
        where: { siba_id: sibaId },
        data: { learned_skill_ids: [...progress.learned_skill_ids, skillId] },
      });
    }
    return progress;
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";
import { CreateCommunityDto } from "./dto/create-community.dto";
import { UpdateCommunityDto } from "./dto/update-community.dto";

@Injectable()
export class CommunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll() {
    return this.prisma.community.findMany();
  }

  async getById(id: string) {
    const community = await this.prisma.community.findUnique({ where: { id } });
    if (!community) throw new NotFoundException("Community not found");
    return community;
  }

  async create(dto: CreateCommunityDto, userId: string) {
    return this.prisma.community.create({
      data: {
        id: uuidv4(),
        ...dto,
        created_by: userId,
        member_count: 0,
      },
    });
  }

  async update(id: string, dto: UpdateCommunityDto, userId: string) {
    const community = await this.getById(id);
    if (community.created_by !== userId) {
      throw new ForbiddenException("Not the community creator");
    }
    return this.prisma.community.update({ where: { id }, data: dto });
  }

  async delete(id: string, userId: string): Promise<void> {
    const community = await this.getById(id);
    if (community.created_by !== userId) {
      throw new ForbiddenException("Not the community creator");
    }
    await this.prisma.communityMembership.deleteMany({ where: { community_id: id } });
    await this.prisma.community.delete({ where: { id } });
  }

  async assignUserToCommunity(userId: string, communityId: string) {
    const existing = await this.prisma.communityMembership.findFirst({
      where: { user_id: userId, community_id: communityId },
    });
    if (existing) {
      return this.prisma.communityMembership.update({
        where: { id: existing.id },
        data: { community_id: communityId },
      });
    }
    return this.prisma.communityMembership.create({
      data: { user_id: userId, community_id: communityId },
    });
  }

  async clearUserCommunity(userId: string): Promise<void> {
    await this.prisma.communityMembership.deleteMany({ where: { user_id: userId } });
  }

  async getMembers(communityId: string) {
    return this.prisma.communityMembership.findMany({
      where: { community_id: communityId },
      select: {
        user_id: true,
        community_id: true,
        joined_at: true,
        user: {
          select: {
            user_id: true,
            nickname: true,
            tgname: true,
            is_show_tgname: true,
            account_type: true,
            kennel_name: true,
            community_id: true,
            community_title: true,
            community_avatar_url: true,
            community_tg_link: true,
          },
        },
      },
    });
  }

  async getUserCommunity(userId: string) {
    return this.prisma.communityMembership.findFirst({
      where: { user_id: userId },
      include: { community: true },
    });
  }

  async getCommunitySibas(communityId: string) {
    const memberships = await this.prisma.communityMembership.findMany({
      where: { community_id: communityId },
      select: { user_id: true },
    });
    const userIds = memberships.map((m) => m.user_id);
    if (userIds.length === 0) return [];
    return this.prisma.siba.findMany({
      where: { siba_user_id: { in: userIds } },
    });
  }
}

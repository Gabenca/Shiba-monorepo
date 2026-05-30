import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { Community } from "./community.entity";
import { CommunityMembership } from "./community-membership.entity";
import { User } from "../users/user.entity";
import { Siba } from "../sibas/siba.entity";
import { CreateCommunityDto } from "./dto/create-community.dto";
import { UpdateCommunityDto } from "./dto/update-community.dto";

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectRepository(Community)
    private readonly communitiesRepository: Repository<Community>,
    @InjectRepository(CommunityMembership)
    private readonly membershipRepository: Repository<CommunityMembership>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Siba)
    private readonly sibasRepository: Repository<Siba>,
  ) {}

  async getAll(): Promise<Community[]> {
    return this.communitiesRepository.find();
  }

  async getById(id: string): Promise<Community> {
    const community = await this.communitiesRepository.findOne({
      where: { id },
    });
    if (!community) throw new NotFoundException("Community not found");
    return community;
  }

  async create(dto: CreateCommunityDto, userId: string): Promise<Community> {
    const community = this.communitiesRepository.create({
      id: uuidv4(),
      ...dto,
      created_by: userId,
      member_count: 0,
    });
    return this.communitiesRepository.save(community);
  }

  async update(
    id: string,
    dto: UpdateCommunityDto,
    userId: string,
  ): Promise<Community> {
    const community = await this.getById(id);
    if (community.created_by !== userId) {
      throw new ForbiddenException("Not the community creator");
    }
    Object.assign(community, dto);
    return this.communitiesRepository.save(community);
  }

  async delete(id: string, userId: string): Promise<void> {
    const community = await this.getById(id);
    if (community.created_by !== userId) {
      throw new ForbiddenException("Not the community creator");
    }
    await this.membershipRepository.delete({ community_id: id });
    await this.communitiesRepository.remove(community);
  }

  async assignUserToCommunity(
    userId: string,
    communityId: string,
  ): Promise<CommunityMembership> {
    const existing = await this.membershipRepository.findOne({
      where: { user_id: userId },
    });
    if (existing) {
      existing.community_id = communityId;
      return this.membershipRepository.save(existing);
    }
    const membership = this.membershipRepository.create({
      user_id: userId,
      community_id: communityId,
    });
    return this.membershipRepository.save(membership);
  }

  async clearUserCommunity(userId: string): Promise<void> {
    await this.membershipRepository.delete({ user_id: userId });
  }

  async getMembers(communityId: string): Promise<CommunityMembership[]> {
    return this.membershipRepository.find({
      where: { community_id: communityId },
      relations: ["user"],
    });
  }

  async getUserCommunity(
    userId: string,
  ): Promise<CommunityMembership | null> {
    return this.membershipRepository.findOne({
      where: { user_id: userId },
      relations: ["community"],
    });
  }

  async getCommunitySibas(communityId: string): Promise<Siba[]> {
    const memberships = await this.membershipRepository.find({
      where: { community_id: communityId },
      select: ["user_id"],
    });
    const userIds = memberships.map((m) => m.user_id);
    if (userIds.length === 0) return [];
    return this.sibasRepository
      .createQueryBuilder("siba")
      .where("siba.siba_user_id IN (:...userIds)", { userIds })
      .getMany();
  }
}

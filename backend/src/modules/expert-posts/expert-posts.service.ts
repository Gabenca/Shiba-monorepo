import { Injectable } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class ExpertPostsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(authorUserId: string, body: string) {
    return this.prisma.expertPost.create({
      data: {
        id: uuidv4(),
        author_user_id: authorUserId,
        body,
      },
    });
  }

  async getAll(limit = 20, offset = 0) {
    return this.prisma.expertPost.findMany({
      orderBy: { created_at: "desc" },
      take: limit,
      skip: offset,
    });
  }

  async getByAuthor(userId: string) {
    return this.prisma.expertPost.findMany({
      where: { author_user_id: userId },
      orderBy: { created_at: "desc" },
    });
  }
}

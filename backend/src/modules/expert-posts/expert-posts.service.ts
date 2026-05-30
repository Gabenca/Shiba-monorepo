import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { ExpertPost } from "./expert-post.entity";

@Injectable()
export class ExpertPostsService {
  constructor(
    @InjectRepository(ExpertPost)
    private readonly postsRepository: Repository<ExpertPost>,
  ) {}

  async create(authorUserId: string, body: string): Promise<ExpertPost> {
    const post = this.postsRepository.create({
      id: uuidv4(),
      author_user_id: authorUserId,
      body,
    });
    return this.postsRepository.save(post);
  }

  async getAll(limit = 20, offset = 0): Promise<ExpertPost[]> {
    return this.postsRepository.find({
      order: { created_at: "DESC" },
      take: limit,
      skip: offset,
    });
  }

  async getByAuthor(userId: string): Promise<ExpertPost[]> {
    return this.postsRepository.find({
      where: { author_user_id: userId },
      order: { created_at: "DESC" },
    });
  }
}

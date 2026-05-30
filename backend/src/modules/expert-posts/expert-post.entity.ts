import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { User } from "../users/user.entity";

@Entity("expert_posts")
export class ExpertPost {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  author_user_id!: string;

  @Column("text")
  body!: string;

  @Index()
  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => User, (u) => u.expertPosts)
  @JoinColumn({ name: "author_user_id" })
  author!: User;
}

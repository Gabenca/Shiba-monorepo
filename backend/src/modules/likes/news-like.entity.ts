import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity("news_likes")
export class NewsLike {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  item_id!: string;

  @Index()
  @Column("uuid")
  user_id!: string;
}

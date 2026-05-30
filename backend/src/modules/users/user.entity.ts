import {
  Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, OneToMany, Index,
} from "typeorm";
import { Siba } from "../sibas/siba.entity";
import { Friend } from "../friends/friend.entity";
import { CommunityMembership } from "../communities/community-membership.entity";
import { Kennel } from "../kennels/kennel.entity";
import { ExpertPost } from "../expert-posts/expert-post.entity";

export type AccountType = "owner" | "breeder";

@Entity("users")
export class User {
  @PrimaryColumn("uuid")
  user_id!: string;

  @Column({ default: "" })
  @Index()
  email!: string;

  @Column({ default: "" })
  nickname!: string;

  @Column({ default: "" })
  tgname!: string;

  @Column({ default: false })
  is_show_tgname!: boolean;

  @Column({ nullable: true })
  @Index()
  promo_code!: string;

  @Column({ nullable: true })
  invited_by_code!: string;

  @Column({ nullable: true })
  @Index()
  account_type!: AccountType;

  @Column({ nullable: true })
  password_hash!: string;

  @Column({ nullable: true })
  kennel_name!: string;

  @Column({ nullable: true })
  kennel_city!: string;

  @Column({ nullable: true })
  kennel_prefix!: string;

  @Column({ nullable: true })
  community_id!: string;

  @Column({ nullable: true })
  community_title!: string;

  @Column({ nullable: true })
  community_avatar_url!: string;

  @Column({ nullable: true })
  community_tg_link!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToOne(() => Siba, (s) => s.user)
  siba!: Siba;

  @OneToMany(() => Friend, (f) => f.user)
  friends!: Friend[];

  @OneToMany(() => Friend, (f) => f.friendUser)
  friendOf!: Friend[];

  @OneToMany(() => CommunityMembership, (m) => m.user)
  communityMemberships!: CommunityMembership[];

  @OneToMany(() => Kennel, (k) => k.createdBy)
  kennels!: Kennel[];

  @OneToMany(() => ExpertPost, (p) => p.author)
  expertPosts!: ExpertPost[];
}

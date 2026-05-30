import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { User } from "../users/user.entity";
import { Community } from "./community.entity";

@Entity("user_community_memberships")
export class CommunityMembership {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  user_id!: string;

  @Index()
  @Column("uuid")
  community_id!: string;

  @CreateDateColumn()
  joined_at!: Date;

  @ManyToOne(() => User, (u) => u.communityMemberships)
  @JoinColumn({ name: "user_id" })
  user!: User;

  @ManyToOne(() => Community, (c) => c.memberships)
  @JoinColumn({ name: "community_id" })
  community!: Community;
}

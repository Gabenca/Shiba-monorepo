import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { CommunityMembership } from "./community-membership.entity";

@Entity("communities")
export class Community {
  @PrimaryColumn("uuid")
  id!: string;

  @Column()
  title!: string;

  @Column({ unique: true })
  tg_link!: string;

  @Column({ nullable: true })
  avatar_url!: string;

  @Column("uuid", { nullable: true })
  created_by!: string;

  @Column({ nullable: true })
  member_count!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToMany(() => CommunityMembership, (m) => m.community)
  memberships!: CommunityMembership[];
}

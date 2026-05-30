import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("referrals")
export class Referral {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  referrer_user_id!: string;

  @Index()
  @Column("uuid")
  referred_user_id!: string;

  @CreateDateColumn()
  created_at!: Date;
}

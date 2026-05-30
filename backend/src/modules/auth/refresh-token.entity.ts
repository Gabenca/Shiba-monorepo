import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("refresh_tokens")
export class RefreshToken {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("uuid")
  @Index()
  user_id!: string;

  @Column()
  token!: string;

  @Column({ type: "timestamptz" })
  expires_at!: Date;

  @CreateDateColumn()
  created_at!: Date;
}

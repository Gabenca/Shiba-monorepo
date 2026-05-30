import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("siba_cafe_visits")
export class CafeVisit {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  cafe_id!: string;

  @Index()
  @Column("uuid")
  siba_id!: string;

  @Index()
  @CreateDateColumn()
  visited_at!: Date;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("siba_park_visits")
export class ParkVisit {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  park_id!: string;

  @Index()
  @Column("uuid")
  siba_id!: string;

  @Index()
  @CreateDateColumn()
  visited_at!: Date;
}

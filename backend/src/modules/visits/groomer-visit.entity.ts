import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("siba_groomer_visits")
export class GroomerVisit {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  groomer_id!: string;

  @Index()
  @Column("uuid")
  siba_id!: string;

  @Index()
  @CreateDateColumn()
  visited_at!: Date;
}

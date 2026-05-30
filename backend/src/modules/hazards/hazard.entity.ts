import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

@Entity("hazards")
export class Hazard {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column()
  kind!: string;

  @Column("float")
  lat!: number;

  @Column("float")
  lon!: number;

  @CreateDateColumn()
  created_at!: Date;

  @Index()
  @Column()
  expires_at!: Date;
}

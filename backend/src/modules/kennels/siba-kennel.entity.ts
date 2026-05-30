import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { Siba } from "../sibas/siba.entity";
import { Kennel } from "./kennel.entity";

@Entity("siba_kennels")
export class SibaKennel {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  siba_id!: string;

  @Index()
  @Column("uuid")
  kennel_id!: string;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => Siba, (s) => s.sibaKennels)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;

  @ManyToOne(() => Kennel, (k) => k.sibaKennels)
  @JoinColumn({ name: "kennel_id" })
  kennel!: Kennel;
}

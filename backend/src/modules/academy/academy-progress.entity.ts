import { Entity, PrimaryColumn, Column, UpdateDateColumn, OneToOne, JoinColumn } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_academy_progress")
export class AcademyProgress {
  @PrimaryColumn("uuid")
  siba_id!: string;

  @Column("text", { array: true, default: [] })
  learned_skill_ids!: string[];

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToOne(() => Siba, (s) => s.academyProgress)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

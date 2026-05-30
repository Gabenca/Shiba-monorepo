import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_health_parasites")
export class HealthParasite {
  @PrimaryColumn("uuid")
  siba_id!: string;

  @Column({ nullable: true })
  drug_name!: string;

  @Column({ nullable: true })
  custom_drug_name!: string;

  @Column({ nullable: true })
  taken_at!: string;

  @Column({ nullable: true })
  cycle_days!: number;

  @OneToOne(() => Siba, (s) => s.healthParasite)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

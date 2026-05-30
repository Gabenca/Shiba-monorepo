import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_health_treatments")
export class HealthTreatment {
  @PrimaryColumn("uuid")
  siba_id!: string;

  @Column({ nullable: true })
  ticks_last_treatment!: string;

  @Column({ nullable: true })
  worms_last_treatment!: string;

  @OneToOne(() => Siba, (s) => s.healthTreatment)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

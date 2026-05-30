import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_health_medical_id")
export class HealthMedicalId {
  @PrimaryColumn("uuid")
  siba_id!: string;

  @Column("text", { array: true, default: [] })
  tags!: string[];

  @Column({ nullable: true })
  note!: string;

  @OneToOne(() => Siba, (s) => s.healthMedicalId)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

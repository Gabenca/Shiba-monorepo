import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_health_vaccination")
export class HealthVaccination {
  @PrimaryColumn("uuid")
  siba_id!: string;

  @Column({ nullable: true })
  rabies_last_shot!: string;

  @Column({ nullable: true })
  complex_last_shot!: string;

  @OneToOne(() => Siba, (s) => s.healthVaccination)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

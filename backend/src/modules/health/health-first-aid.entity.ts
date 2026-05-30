import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_health_first_aid")
export class HealthFirstAid {
  @PrimaryColumn("uuid")
  siba_id!: string;

  @Column({ default: false })
  enterosgel!: boolean;

  @Column({ default: false })
  chlorhexidine!: boolean;

  @Column({ default: false })
  antihistamine!: boolean;

  @Column({ default: false })
  bandage!: boolean;

  @Column({ default: false })
  self_fixing_patch!: boolean;

  @OneToOne(() => Siba, (s) => s.healthFirstAid)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

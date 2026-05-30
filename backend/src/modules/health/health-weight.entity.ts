import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_health_weight")
export class HealthWeight {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  siba_id!: string;

  @Column("float")
  weight_kg!: number;

  @CreateDateColumn()
  measured_at!: Date;

  @ManyToOne(() => Siba, (s) => s.healthWeights)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

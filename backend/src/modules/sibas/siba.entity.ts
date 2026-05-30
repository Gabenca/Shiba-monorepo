import {
  Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, OneToMany, Index,
} from "typeorm";
import { User } from "../users/user.entity";
import { SibaPublication } from "../publications/siba-publication.entity";
import { AcademyProgress } from "../academy/academy-progress.entity";
import { HealthWeight } from "../health/health-weight.entity";
import { HealthVaccination } from "../health/health-vaccination.entity";
import { HealthTreatment } from "../health/health-treatment.entity";
import { HealthParasite } from "../health/health-parasite.entity";
import { HealthFirstAid } from "../health/health-first-aid.entity";
import { HealthMedicalId } from "../health/health-medical-id.entity";
import { SibaKennel } from "../kennels/siba-kennel.entity";

export type SibaStatus = "walk" | "training" | "angry" | "heat" | "sick" | "girls_only" | "boys_only";

@Entity("sibains")
export class Siba {
  @PrimaryColumn("uuid")
  id!: string;

  @Column("uuid", { unique: true })
  siba_user_id!: string;

  @Column()
  siba_name!: string;

  @Column({ default: "default" })
  siba_icon!: string;

  @Column()
  @Index()
  siba_gender!: string;

  @Column("float8", { array: true, nullable: true })
  coordinates!: number[];

  @Column({ nullable: true })
  photos!: string;

  @Column({ nullable: true })
  want_to_walk!: boolean;

  @Column({ nullable: true })
  @Index()
  status!: SibaStatus;

  @Column({ nullable: true })
  cafe!: number;

  @Column({ nullable: true })
  park!: number;

  @Column({ nullable: true })
  groomer!: number;

  @Column({ nullable: true })
  followers!: number;

  @Column({ nullable: true })
  followings!: number;

  @Column({ nullable: true })
  level!: number;

  @Column({ nullable: true })
  experience_points!: number;

  @Column({ nullable: true })
  @Index()
  community_id!: string;

  @Column({ nullable: true })
  community_title!: string;

  @Column({ nullable: true })
  community_avatar_url!: string;

  @Column({ nullable: true })
  community_tg_link!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToOne(() => User, (u) => u.siba)
  @JoinColumn({ name: "siba_user_id" })
  user!: User;

  @OneToMany(() => SibaPublication, (p) => p.siba)
  publications!: SibaPublication[];

  @OneToOne(() => AcademyProgress, (a) => a.siba)
  academyProgress!: AcademyProgress;

  @OneToMany(() => HealthWeight, (w) => w.siba)
  healthWeights!: HealthWeight[];

  @OneToOne(() => HealthVaccination, (v) => v.siba)
  healthVaccination!: HealthVaccination;

  @OneToOne(() => HealthTreatment, (t) => t.siba)
  healthTreatment!: HealthTreatment;

  @OneToOne(() => HealthParasite, (p) => p.siba)
  healthParasite!: HealthParasite;

  @OneToOne(() => HealthFirstAid, (f) => f.siba)
  healthFirstAid!: HealthFirstAid;

  @OneToOne(() => HealthMedicalId, (m) => m.siba)
  healthMedicalId!: HealthMedicalId;

  @OneToMany(() => SibaKennel, (sk) => sk.siba)
  sibaKennels!: SibaKennel[];
}

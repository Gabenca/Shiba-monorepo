import { Entity, PrimaryColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from "typeorm";
import { User } from "../users/user.entity";
import { SibaKennel } from "./siba-kennel.entity";

@Entity("kennels")
export class Kennel {
  @PrimaryColumn("uuid")
  id!: string;

  @Column()
  name!: string;

  @Column({ nullable: true })
  prefix!: string;

  @Column("float8", { array: true, nullable: true })
  coordinates!: number[];

  @Column({ nullable: true })
  address!: string;

  @Column("uuid", { nullable: true })
  @Index()
  created_by!: string;

  @Column({ default: false })
  is_verified!: boolean;

  @Column({ default: "none" })
  verification_status!: string;

  @Column({ nullable: true })
  verification_doc_url!: string;

  @Column({ nullable: true })
  doc_kennel_registration_url!: string;

  @Column({ nullable: true })
  doc_vet_passport_url!: string;

  @Column("text", { array: true, nullable: true })
  doc_awards_urls!: string[];

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => User, (u) => u.kennels)
  @JoinColumn({ name: "created_by" })
  createdBy!: User;

  @OneToMany(() => SibaKennel, (sk) => sk.kennel)
  sibaKennels!: SibaKennel[];
}

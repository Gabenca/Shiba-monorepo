import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { Siba } from "../sibas/siba.entity";

@Entity("siba_publications")
export class SibaPublication {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  siba_id!: string;

  @Index()
  @Column("uuid")
  created_by!: string;

  @Column()
  image_url!: string;

  @Index()
  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => Siba, (s) => s.publications)
  @JoinColumn({ name: "siba_id" })
  siba!: Siba;
}

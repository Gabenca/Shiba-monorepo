import { Entity, PrimaryColumn, Column, CreateDateColumn } from "typeorm";

@Entity("cafes")
export class Cafe {
  @PrimaryColumn("uuid")
  id!: string;

  @Column()
  name!: string;

  @Column()
  address!: string;

  @Column("float8", { array: true })
  coordinates!: number[];

  @Column({ nullable: true })
  photo!: string;

  @Column("text", { array: true, nullable: true })
  photos!: string[];

  @Column({ nullable: true })
  description!: string;

  @Column({ nullable: true })
  promo_code!: string;

  @Column("float", { nullable: true })
  rating!: number;

  @Column("uuid", { nullable: true })
  created_by!: string;

  @CreateDateColumn()
  created_at!: Date;
}

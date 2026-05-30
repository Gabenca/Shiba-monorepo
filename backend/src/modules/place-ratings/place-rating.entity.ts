import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity("place_ratings")
export class PlaceRating {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column()
  place_kind!: string;

  @Index()
  @Column("uuid")
  place_id!: string;

  @Index()
  @Column("uuid")
  user_id!: string;

  @Column("int")
  rating!: number;
}

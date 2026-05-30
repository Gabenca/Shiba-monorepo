import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, Index } from "typeorm";
import { EventParticipant } from "./event-participant.entity";

@Entity("events")
export class Event {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  title!: string;

  @Index()
  @Column()
  event_at!: Date;

  @Column({ nullable: true })
  address!: string;

  @Column("text", { nullable: true })
  description!: string;

  @Index()
  @Column("uuid")
  organizer_user_id!: string;

  @Column("float8", { array: true, nullable: true })
  coordinates!: number[];

  @CreateDateColumn()
  created_at!: Date;

  @OneToMany(() => EventParticipant, (p) => p.event)
  participants!: EventParticipant[];
}

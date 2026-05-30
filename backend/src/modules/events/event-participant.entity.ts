import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { Event } from "./event.entity";

@Entity("event_participants")
export class EventParticipant {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column("uuid")
  event_id!: string;

  @Index()
  @Column("uuid")
  user_id!: string;

  @ManyToOne(() => Event, (e) => e.participants)
  @JoinColumn({ name: "event_id" })
  event!: Event;
}

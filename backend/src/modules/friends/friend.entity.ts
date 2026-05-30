import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { User } from "../users/user.entity";

@Entity("user_friends")
export class Friend {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("uuid")
  @Index()
  user_id!: string;

  @Column("uuid")
  @Index()
  friend_user_id!: string;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => User, (u) => u.friends)
  @JoinColumn({ name: "user_id" })
  user!: User;

  @ManyToOne(() => User, (u) => u.friendOf)
  @JoinColumn({ name: "friend_user_id" })
  friendUser!: User;
}

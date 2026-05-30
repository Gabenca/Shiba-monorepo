export class Event {
  id!: string;
  title!: string;
  event_at!: Date;
  address!: string | null;
  description!: string | null;
  organizer_user_id!: string;
  coordinates!: number[];
  created_at!: Date;
}

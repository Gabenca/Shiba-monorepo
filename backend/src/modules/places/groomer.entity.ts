export class Groomer {
  id!: string;
  name!: string;
  address!: string;
  coordinates!: number[];
  photo!: string | null;
  photos!: string[];
  description!: string | null;
  rating!: number | null;
  created_by!: string | null;
  created_at!: Date;
}

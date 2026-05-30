export type SibaStatus = "walk" | "training" | "angry" | "heat" | "sick" | "girls_only" | "boys_only";

export class Siba {
  id!: string;
  siba_user_id!: string;
  siba_name!: string;
  siba_icon!: string;
  siba_gender!: string;
  coordinates!: number[];
  photos!: string | null;
  want_to_walk!: boolean | null;
  status!: SibaStatus | null;
  cafe!: number | null;
  park!: number | null;
  groomer!: number | null;
  followers!: number | null;
  followings!: number | null;
  level!: number | null;
  experience_points!: number | null;
  community_id!: string | null;
  community_title!: string | null;
  community_avatar_url!: string | null;
  community_tg_link!: string | null;
  created_at!: Date;
  updated_at!: Date;
}

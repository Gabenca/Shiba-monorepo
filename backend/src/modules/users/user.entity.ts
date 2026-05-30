export type AccountType = "owner" | "breeder";

export class User {
  user_id!: string;
  email!: string;
  nickname!: string;
  tgname!: string;
  is_show_tgname!: boolean;
  promo_code!: string | null;
  invited_by_code!: string | null;
  account_type!: AccountType | null;
  password_hash!: string | null;
  kennel_name!: string | null;
  kennel_city!: string | null;
  kennel_prefix!: string | null;
  community_id!: string | null;
  community_title!: string | null;
  community_avatar_url!: string | null;
  community_tg_link!: string | null;
  created_at!: Date;
  updated_at!: Date;
}

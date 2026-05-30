export class Kennel {
  id!: string;
  name!: string;
  prefix!: string | null;
  coordinates!: number[];
  address!: string | null;
  created_by!: string | null;
  is_verified!: boolean;
  verification_status!: string;
  verification_doc_url!: string | null;
  doc_kennel_registration_url!: string | null;
  doc_vet_passport_url!: string | null;
  doc_awards_urls!: string[];
  created_at!: Date;
}

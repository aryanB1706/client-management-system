export interface Client {
  id: number;
  user_id: number;
  full_name: string;
  phone_number: string;
  email: string;
  company_name: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

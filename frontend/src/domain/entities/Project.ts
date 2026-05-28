export interface Project {
  id: number;
  client_id: number;
  name: string;
  quotation_amount: string; // Decimals come as string from database
  advance_paid: string;
  remaining_amount: string;
  duration: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  description: string | null;
  created_at: string;
  updated_at: string;
}

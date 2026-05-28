import { Client } from '../entities/Client';

export interface PaginatedClients {
  items: Client[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ClientRepository {
  list(query?: string, page?: number): Promise<PaginatedClients>;
  get(id: number): Promise<Client>;
  create(client: Omit<Client, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<Client>;
  update(id: number, client: Partial<Client>): Promise<Client>;
  delete(id: number): Promise<void>;
}

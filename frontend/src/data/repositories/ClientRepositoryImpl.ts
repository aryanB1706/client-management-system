import { ClientRepository, PaginatedClients } from '../../domain/repositories/ClientRepository';
import { Client } from '../../domain/entities/Client';
import { apiClient } from '../api/apiClient';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ClientRepositoryImpl implements ClientRepository {
  async list(query?: string, page: number = 1): Promise<PaginatedClients> {
    const response = await apiClient.get<ApiResponse<PaginatedClients>>('/clients', {
      params: { q: query, page },
    });
    return response.data.data;
  }

  async get(id: number): Promise<Client> {
    const response = await apiClient.get<ApiResponse<Client>>(`/clients/${id}`);
    return response.data.data;
  }

  async create(client: Omit<Client, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<Client> {
    const response = await apiClient.post<ApiResponse<Client>>('/clients', client);
    return response.data.data;
  }

  async update(id: number, client: Partial<Client>): Promise<Client> {
    const response = await apiClient.put<ApiResponse<Client>>(`/clients/${id}`, client);
    return response.data.data;
  }

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/clients/${id}`);
  }
}

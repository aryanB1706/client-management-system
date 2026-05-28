import { ProjectRepository, PaginatedProjects } from '../../domain/repositories/ProjectRepository';
import { Project } from '../../domain/entities/Project';
import { apiClient } from '../api/apiClient';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ProjectRepositoryImpl implements ProjectRepository {
  async list(clientId?: number, status?: string, page: number = 1): Promise<PaginatedProjects> {
    const response = await apiClient.get<ApiResponse<PaginatedProjects>>('/projects', {
      params: { client_id: clientId, status, page },
    });
    return response.data.data;
  }

  async get(id: number): Promise<Project> {
    const response = await apiClient.get<ApiResponse<Project>>(`/projects/${id}`);
    return response.data.data;
  }

  async create(project: Omit<Project, 'id' | 'remaining_amount' | 'created_at' | 'updated_at'>): Promise<Project> {
    const response = await apiClient.post<ApiResponse<Project>>('/projects', project);
    return response.data.data;
  }

  async update(id: number, project: Partial<Project>): Promise<Project> {
    const response = await apiClient.put<ApiResponse<Project>>(`/projects/${id}`, project);
    return response.data.data;
  }

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/projects/${id}`);
  }
}

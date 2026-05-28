import { Project } from '../entities/Project';

export interface PaginatedProjects {
  items: Project[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ProjectRepository {
  list(clientId?: number, status?: string, page?: number): Promise<PaginatedProjects>;
  get(id: number): Promise<Project>;
  create(project: Omit<Project, 'id' | 'remaining_amount' | 'created_at' | 'updated_at'>): Promise<Project>;
  update(id: number, project: Partial<Project>): Promise<Project>;
  delete(id: number): Promise<void>;
}

import { NoteRepository, PaginatedNotes } from '../../domain/repositories/NoteRepository';
import { Note } from '../../domain/entities/Note';
import { apiClient } from '../api/apiClient';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class NoteRepositoryImpl implements NoteRepository {
  async list(projectId: number, page: number = 1): Promise<PaginatedNotes> {
    const response = await apiClient.get<ApiResponse<PaginatedNotes>>('/notes', {
      params: { project_id: projectId, page },
    });
    return response.data.data;
  }

  async get(id: number): Promise<Note> {
    const response = await apiClient.get<ApiResponse<Note>>(`/notes/${id}`);
    return response.data.data;
  }

  async create(projectId: number, text: string): Promise<Note> {
    const response = await apiClient.post<ApiResponse<Note>>('/notes', {
      project_id: projectId,
      text,
    });
    return response.data.data;
  }

  async update(id: number, text: string): Promise<Note> {
    const response = await apiClient.put<ApiResponse<Note>>(`/notes/${id}`, { text });
    return response.data.data;
  }

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/notes/${id}`);
  }
}

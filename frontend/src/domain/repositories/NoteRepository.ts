import { Note } from '../entities/Note';

export interface PaginatedNotes {
  items: Note[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface NoteRepository {
  list(projectId: number, page?: number): Promise<PaginatedNotes>;
  get(id: number): Promise<Note>;
  create(projectId: number, text: string): Promise<Note>;
  update(id: number, text: string): Promise<Note>;
  delete(id: number): Promise<void>;
}

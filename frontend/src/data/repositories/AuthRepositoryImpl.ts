import { AuthRepository, AuthResponse } from '../../domain/repositories/AuthRepository';
import { apiClient } from '../api/apiClient';

export class AuthRepositoryImpl implements AuthRepository {
  /**
   * Register a new user account.
   */
  async register(
    name: string,
    email: string,
    password: string,
    password_confirmation: string
  ): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/register', {
      name,
      email,
      password,
      password_confirmation,
    });
    return response.data;
  }

  /**
   * Log in an existing user.
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/login', {
      email,
      password,
    });
    return response.data;
  }

  /**
   * Log out active user and invalidate access token.
   */
  async logout(): Promise<any> {
    const response = await apiClient.post('/logout');
    return response.data;
  }
}

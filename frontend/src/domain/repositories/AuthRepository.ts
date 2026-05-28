import { User } from '../entities/User';

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    access_token: string;
    token_type: string;
  };
}

export interface AuthRepository {
  register(name: string, email: string, password: string, password_confirmation: string): Promise<AuthResponse>;
  login(email: string, password: string): Promise<AuthResponse>;
  logout(): Promise<any>;
}

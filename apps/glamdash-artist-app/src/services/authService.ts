import apiClient from '../api/client';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData extends LoginData {}

interface AuthResponse {
  access_token: string;
}

interface RegisterResponse {
  id: string;
  email: string;
}

export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/artist/auth/login', data);
  return response.data;
};

export const register = async (data: RegisterData): Promise<RegisterResponse> => {
  const response = await apiClient.post<RegisterResponse>('/artist/auth/register', data);
  return response.data;
};
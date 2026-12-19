export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isHostOnboarded: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AuthSessionResponse {
  success: true;
  data: {
    accessToken: string;
    user: AuthUser;
  };
}

export interface MeResponse {
  success: true;
  data: {
    user: AuthUser;
  };
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

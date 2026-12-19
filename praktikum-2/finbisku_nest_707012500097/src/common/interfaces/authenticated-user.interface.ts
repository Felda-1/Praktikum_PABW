export type UserRole = 'admin' | 'user';

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  jti: string;
  tokenExpiresAt: Date | null;
}

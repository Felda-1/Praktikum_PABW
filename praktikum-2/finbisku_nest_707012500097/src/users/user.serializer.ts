import type { User } from './entities/user.entity';

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  role: 'admin' | 'user';
  created_at: string | null;
  updated_at: string | null;
}

export function serializeUser(user: User): UserResponse {
  return {
    id: Number(user.id),
    name: user.name,
    email: user.email,
    email_verified_at: user.emailVerifiedAt
      ? user.emailVerifiedAt.toISOString()
      : null,
    role: user.role,
    created_at: user.createdAt ? user.createdAt.toISOString() : null,
    updated_at: user.updatedAt ? user.updatedAt.toISOString() : null,
  };
}

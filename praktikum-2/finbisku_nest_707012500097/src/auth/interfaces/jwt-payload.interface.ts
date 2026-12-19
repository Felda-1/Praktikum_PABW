export interface JwtPayload {
  sub: number;
  email: string;
  role: 'admin' | 'user';
  jti: string;
  iat?: number;
  exp?: number;
}

import { UserResponse } from '../../users/user.serializer';

export interface AuthResponse {
  message: string;
  data: {
    user: UserResponse;
    token: string;
    token_type: 'Bearer';
  };
}

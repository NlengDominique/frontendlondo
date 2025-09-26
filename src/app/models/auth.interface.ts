// export interface User {
//   id: number;
//   email: string;
//   name: string;
// }

export class User{
  email: string=''
  name: string=''
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string ;
  name: string ;
  password: string ;
}

export interface AuthResponse {
  access_token: string;
  user: User
}

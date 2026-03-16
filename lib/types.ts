export interface Profile {
  name: string;
  stateAssociation: string;
  localChapter: string;
  graduationYear: string;
  role: string;
  interests: string[];
}

export interface User extends Profile {
  id: string;
  email: string;
  isGuest?: boolean;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: Pick<User, 'id' | 'email' | 'name'>;
}

import { AuthResponse, SignInPayload, SignUpPayload } from '@/lib/types';

const NETWORK_DELAY_MS = 900;

const wait = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const getNameFromEmail = (email: string): string => {
  const [firstChunk] = email.split('@');
  if (!firstChunk) {
    return 'Member';
  }

  return firstChunk.charAt(0).toUpperCase() + firstChunk.slice(1);
};

export const mockSignIn = async ({ email, password }: SignInPayload): Promise<AuthResponse> => {
  await wait(NETWORK_DELAY_MS);

  if (email.toLowerCase().includes('error') || password.toLowerCase().includes('invalid')) {
    throw new Error('Invalid credentials. Please check your email and password.');
  }

  return {
    token: `token_${Date.now()}`,
    user: {
      id: `user_${Date.now()}`,
      email,
      name: getNameFromEmail(email),
    },
  };
};

export const mockSignUp = async ({ name, email }: SignUpPayload): Promise<AuthResponse> => {
  await wait(NETWORK_DELAY_MS);

  if (email.toLowerCase().includes('taken')) {
    throw new Error('That email is already in use. Try a different one.');
  }

  return {
    token: `token_${Date.now()}`,
    user: {
      id: `user_${Date.now()}`,
      email,
      name,
    },
  };
};

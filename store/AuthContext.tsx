import {
  isClerkAPIResponseError,
  useAuth as useClerkAuth,
  useOAuth,
  useUser,
} from '@clerk/expo';
import { useSignIn, useSignUp } from '@clerk/expo/legacy';
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import { DEFAULT_PROFILE, STORAGE_KEYS } from '@/lib/constants';
import {
  deleteSecureItem,
  getSecureItem,
  getSecureJson,
  setSecureItem,
  setSecureJson,
} from '@/lib/storage';
import { Profile, SignInPayload, SignUpPayload, User } from '@/lib/types';

export type OAuthProvider = 'google' | 'facebook' | 'apple';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  initializing: boolean;
  onboardingComplete: boolean;
  signIn: (payload: SignInPayload) => Promise<boolean>;
  signUp: (payload: SignUpPayload) => Promise<'complete' | 'needs_verification'>;
  verifyEmail: (code: string) => Promise<void>;
  resendVerificationCode: () => Promise<void>;
  signInWithOAuth: (provider: OAuthProvider) => Promise<boolean>;
  signOut: () => Promise<void>;
  setOnboardingComplete: (value: boolean) => Promise<void>;
  updateProfile: (payload: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const parseOnboardingFlag = (value: string | null): boolean => value === 'true';

const getClerkErrorMessage = (error: unknown, fallback: string): string => {
  if (isClerkAPIResponseError(error) && error.errors.length > 0) {
    const message = error.errors[0]?.longMessage ?? error.errors[0]?.message;
    if (message) {
      return message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const {
    isLoaded: authLoaded,
    isSignedIn,
    sessionId,
    signOut: clerkSignOut,
  } = useClerkAuth();
  const { user: clerkUser, isLoaded: userLoaded } = useUser();
  const { isLoaded: signInLoaded, signIn, setActive: setActiveSignIn } = useSignIn();
  const { isLoaded: signUpLoaded, signUp, setActive: setActiveSignUp } = useSignUp();

  const { startOAuthFlow: startGoogleOAuthFlow } = useOAuth({ strategy: 'oauth_google' });
  const { startOAuthFlow: startFacebookOAuthFlow } = useOAuth({ strategy: 'oauth_facebook' });
  const { startOAuthFlow: startAppleOAuthFlow } = useOAuth({ strategy: 'oauth_apple' });

  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [onboardingComplete, setOnboardingCompleteState] = useState(false);

  useEffect(() => {
    if (!authLoaded || !userLoaded) {
      return;
    }

    let active = true;

    const hydrate = async (): Promise<void> => {
      if (!isSignedIn || !clerkUser) {
        if (!active) {
          return;
        }

        setToken(null);
        setUser(null);
        setOnboardingCompleteState(false);
        setInitializing(false);
        return;
      }

      const [storedUser, storedOnboarding] = await Promise.all([
        getSecureJson<User>(STORAGE_KEYS.user),
        getSecureItem(STORAGE_KEYS.onboardingComplete),
      ]);

      if (!active) {
        return;
      }

      const mergedUser: User = {
        ...DEFAULT_PROFILE,
        ...(storedUser ?? {}),
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress ?? storedUser?.email ?? '',
        name: clerkUser.fullName ?? storedUser?.name ?? '',
      };

      setToken(sessionId ?? clerkUser.id);
      setUser(mergedUser);
      setOnboardingCompleteState(parseOnboardingFlag(storedOnboarding));
      setInitializing(false);

      await setSecureJson(STORAGE_KEYS.user, mergedUser);
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [authLoaded, userLoaded, isSignedIn, sessionId, clerkUser]);

  const readOnboardingStatus = async (): Promise<boolean> => {
    return parseOnboardingFlag(await getSecureItem(STORAGE_KEYS.onboardingComplete));
  };

  const signInWithEmailPassword = async (payload: SignInPayload): Promise<boolean> => {
    if (!signInLoaded || !signIn) {
      throw new Error('Authentication is still loading. Try again in a moment.');
    }

    setLoading(true);

    try {
      const attempt = await signIn.create({
        identifier: payload.email.trim(),
        password: payload.password,
      });

      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        throw new Error('Additional sign-in steps are required.');
      }

      await setActiveSignIn?.({ session: attempt.createdSessionId });
      setToken(attempt.createdSessionId);
      await setSecureItem(STORAGE_KEYS.token, attempt.createdSessionId);

      return readOnboardingStatus();
    } catch (error) {
      throw new Error(getClerkErrorMessage(error, 'Unable to sign in. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const signInWithOAuth = async (provider: OAuthProvider): Promise<boolean> => {
    setLoading(true);

    try {
      const flowRunner =
        provider === 'google'
          ? startGoogleOAuthFlow
          : provider === 'facebook'
            ? startFacebookOAuthFlow
            : startAppleOAuthFlow;

      const attempt = await flowRunner();

      if (!attempt.createdSessionId || !attempt.setActive) {
        throw new Error('OAuth sign in was cancelled or could not be completed.');
      }

      await attempt.setActive({ session: attempt.createdSessionId });
      setToken(attempt.createdSessionId);
      await setSecureItem(STORAGE_KEYS.token, attempt.createdSessionId);

      return readOnboardingStatus();
    } catch (error) {
      throw new Error(getClerkErrorMessage(error, 'Unable to sign in with that provider right now.'));
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (payload: SignUpPayload): Promise<'complete' | 'needs_verification'> => {
    if (!signUpLoaded || !signUp) {
      throw new Error('Authentication is still loading. Try again in a moment.');
    }

    setLoading(true);

    try {
      const [firstName, ...rest] = payload.name.trim().split(' ');
      const lastName = rest.join(' ').trim();

      const attempt = await signUp.create({
        emailAddress: payload.email.trim(),
        password: payload.password,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      });

      const nextUser: User = {
        ...DEFAULT_PROFILE,
        id: attempt.createdUserId ?? '',
        email: payload.email.trim(),
        name: payload.name.trim(),
      };

      setUser(nextUser);
      setOnboardingCompleteState(false);
      await Promise.all([
        setSecureJson(STORAGE_KEYS.user, nextUser),
        setSecureItem(STORAGE_KEYS.onboardingComplete, 'false'),
      ]);

      if (attempt.status === 'complete' && attempt.createdSessionId) {
        await setActiveSignUp?.({ session: attempt.createdSessionId });
        setToken(attempt.createdSessionId);
        await setSecureItem(STORAGE_KEYS.token, attempt.createdSessionId);
        return 'complete';
      }

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      return 'needs_verification';
    } catch (error) {
      throw new Error(getClerkErrorMessage(error, 'Unable to create your account. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const verifyEmail = async (code: string): Promise<void> => {
    if (!signUpLoaded || !signUp || !setActiveSignUp) {
      throw new Error('Verification is not ready yet. Try again in a moment.');
    }

    setLoading(true);

    try {
      const attempt = await signUp.attemptEmailAddressVerification({ code: code.trim() });

      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        throw new Error('Verification code is invalid. Please try again.');
      }

      await setActiveSignUp({ session: attempt.createdSessionId });
      setToken(attempt.createdSessionId);
      await setSecureItem(STORAGE_KEYS.token, attempt.createdSessionId);
    } catch (error) {
      throw new Error(getClerkErrorMessage(error, 'Unable to verify email. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const resendVerificationCode = async (): Promise<void> => {
    if (!signUpLoaded || !signUp) {
      throw new Error('Verification is not ready yet. Try again in a moment.');
    }

    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
    } catch (error) {
      throw new Error(getClerkErrorMessage(error, 'Unable to resend the verification code right now.'));
    }
  };

  const signOut = async (): Promise<void> => {
    await clerkSignOut();

    setToken(null);
    setUser(null);
    setOnboardingCompleteState(false);

    await Promise.all([
      deleteSecureItem(STORAGE_KEYS.token),
      deleteSecureItem(STORAGE_KEYS.user),
      deleteSecureItem(STORAGE_KEYS.onboardingComplete),
    ]);
  };

  const setOnboardingComplete = async (value: boolean): Promise<void> => {
    setOnboardingCompleteState(value);
    await setSecureItem(STORAGE_KEYS.onboardingComplete, String(value));
  };

  const updateProfile = async (payload: Partial<Profile>): Promise<void> => {
    setUser((currentUser) => {
      if (!currentUser) {
        return currentUser;
      }

      const mergedUser: User = {
        ...currentUser,
        ...payload,
      };

      void setSecureJson(STORAGE_KEYS.user, mergedUser);
      return mergedUser;
    });
  };

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      initializing,
      onboardingComplete,
      signIn: signInWithEmailPassword,
      signUp: signUpWithEmail,
      verifyEmail,
      resendVerificationCode,
      signInWithOAuth,
      signOut,
      setOnboardingComplete,
      updateProfile,
    }),
    [user, token, loading, initializing, onboardingComplete],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};

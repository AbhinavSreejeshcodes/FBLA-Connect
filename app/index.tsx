import { Redirect, router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useState } from 'react';

import { AuthEntryScreen } from '@/components/AuthEntryScreen';
import { triggerSuccessHaptic, triggerWarningHaptic } from '@/lib/haptics';
import { OAuthProvider, useAuth } from '@/store/AuthContext';

export default function IndexRoute() {
  const { token, onboardingComplete, initializing, loading, signInWithOAuth } = useAuth();
  const [oauthError, setOauthError] = useState<string | null>(null);

  if (initializing) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="small" color="#0F2C6E" />
      </View>
    );
  }

  if (token && onboardingComplete) {
    return <Redirect href="/home" />;
  }

  if (token && !onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  const handleProviderPress = async (provider: OAuthProvider): Promise<void> => {
    setOauthError(null);

    try {
      const hasCompletedOnboarding = await signInWithOAuth(provider);
      await triggerSuccessHaptic();
      router.replace(hasCompletedOnboarding ? '/home' : '/onboarding');
    } catch (error) {
      setOauthError(error instanceof Error ? error.message : 'Unable to sign in with this provider right now.');
      await triggerWarningHaptic();
    }
  };

  return (
    <AuthEntryScreen
      onGooglePress={() => handleProviderPress('google')}
      onFacebookPress={() => handleProviderPress('facebook')}
      onApplePress={() => handleProviderPress('apple')}
      onPasswordPress={() => router.push('/login')}
      onRegisterPress={() => router.push('/register')}
      loading={loading}
      errorMessage={oauthError}
    />
  );
}

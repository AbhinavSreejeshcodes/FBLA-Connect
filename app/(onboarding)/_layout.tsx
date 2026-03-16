import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/store/AuthContext';

export default function OnboardingLayout() {
  const { token, onboardingComplete, initializing } = useAuth();

  if (initializing) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="small" color="#0F2C6E" />
      </View>
    );
  }

  if (!token) {
    return <Redirect href="/" />;
  }

  if (onboardingComplete) {
    return <Redirect href="/home" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FFFFFF' } }}>
      <Stack.Screen name="onboarding" />
    </Stack>
  );
}

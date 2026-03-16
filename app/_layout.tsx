import '../global.css';

import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import {
  Urbanist_400Regular,
  Urbanist_500Medium,
  Urbanist_600SemiBold,
  Urbanist_700Bold,
  Urbanist_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/urbanist';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '@/store/AuthContext';

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const [fontsLoaded] = useFonts({
    Urbanist_400Regular,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
    Urbanist_800ExtraBold,
  });

  if (!publishableKey) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-8">
        <Text className="text-center font-urbanist-semibold text-base text-[#1F39D6]">
          Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add it to your .env file.
        </Text>
      </View>
    );
  }

  const AppText = Text as typeof Text & { defaultProps?: { style?: unknown } };
  const AppTextInput = TextInput as typeof TextInput & { defaultProps?: { style?: unknown } };

  if (fontsLoaded) {
    AppText.defaultProps = AppText.defaultProps || {};
    AppText.defaultProps.style = [{ fontFamily: 'Urbanist_400Regular' }, AppText.defaultProps.style];

    AppTextInput.defaultProps = AppTextInput.defaultProps || {};
    AppTextInput.defaultProps.style = [{ fontFamily: 'Urbanist_400Regular' }, AppTextInput.defaultProps.style];
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
          <AuthProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'default',
                contentStyle: { backgroundColor: '#FFFFFF' },
              }}
            >
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(onboarding)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="notifications" />
              <Stack.Screen name="chapter-chat" />
              <Stack.Screen name="messages/[id]" />
              <Stack.Screen name="resource/[id]" />
            </Stack>
            <StatusBar style="dark" />
          </AuthProvider>
        </ClerkProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

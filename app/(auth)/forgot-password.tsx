import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TextField } from '@/components/TextField';
import { triggerLightHaptic } from '@/lib/haptics';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <View className="flex-1">
        <Pressable
          onPress={() => router.back()}
          onPressIn={() => {
            void triggerLightHaptic();
          }}
          className="mt-2 h-10 w-10 items-center justify-center rounded-full border border-[#E6ECF5]"
        >
          <Ionicons name="arrow-back" size={18} color="#0F2C6E" />
        </Pressable>

        <View className="mt-8 gap-2">
          <Text className="font-urbanist-extrabold text-3xl text-slate-900">Forgot password</Text>
          <Text className="font-urbanist text-base leading-6 text-[#6B7A99]">
            Enter your email and we will send reset instructions.
          </Text>
        </View>

        <View className="mt-8 gap-5">
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View className="mt-auto pb-6 pt-8">
          <PrimaryButton label="Send Reset Link" onPress={() => router.back()} />
        </View>
      </View>
    </ScreenContainer>
  );
}

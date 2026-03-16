import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Banner } from '@/components/Banner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TextField } from '@/components/TextField';
import { triggerLightHaptic, triggerSelectionHaptic, triggerSuccessHaptic, triggerWarningHaptic } from '@/lib/haptics';
import { useAuth } from '@/store/AuthContext';

export default function VerifyEmailScreen() {
  const { verifyEmail, resendVerificationCode, loading } = useAuth();

  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const submit = async (): Promise<void> => {
    if (code.trim().length !== 6) {
      setErrorMessage('Enter the 6-digit verification code.');
      await triggerWarningHaptic();
      return;
    }

    setErrorMessage(null);

    try {
      await verifyEmail(code);
      await triggerSuccessHaptic();
      router.replace('/onboarding');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to verify email. Please try again.');
      await triggerWarningHaptic();
    }
  };

  const resendCode = async (): Promise<void> => {
    try {
      await resendVerificationCode();
      setErrorMessage(null);
      await triggerSelectionHaptic();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to resend code right now.');
      await triggerWarningHaptic();
    }
  };

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <View className="flex-1">
        <Pressable
          onPress={() => {
            router.back();
          }}
          onPressIn={() => {
            void triggerLightHaptic();
          }}
          className="mt-2 h-10 w-10 items-center justify-center rounded-full border border-[#E6ECF5]"
        >
          <Ionicons name="arrow-back" size={18} color="#0F2C6E" />
        </Pressable>

        <View className="mt-8 gap-2">
          <Text className="font-urbanist-extrabold text-3xl text-slate-900">Verify your email</Text>
          <Text className="font-urbanist text-base leading-6 text-[#6B7A99]">
            Enter the 6-digit code sent to your inbox.
          </Text>
        </View>

        <View className="mt-8 gap-5">
          {errorMessage ? <Banner tone="error" message={errorMessage} /> : null}
          <TextField
            label="Verification code"
            value={code}
            onChangeText={(value) => setCode(value.replace(/[^0-9]/g, '').slice(0, 6))}
            keyboardType="number-pad"
            placeholder="123456"
            iconName="shield-checkmark-outline"
          />
        </View>

        <Pressable
          onPress={() => {
            void resendCode();
          }}
          onPressIn={() => {
            void triggerLightHaptic();
          }}
          className="mt-5 self-start"
        >
          <Text className="font-urbanist-semibold text-base text-[#1F39D6]">Resend code</Text>
        </Pressable>

        <View className="mt-auto pb-6 pt-8">
          <PrimaryButton label="Verify Email" onPress={submit} loading={loading} disabled={loading} />
        </View>
      </View>
    </ScreenContainer>
  );
}

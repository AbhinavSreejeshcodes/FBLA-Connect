import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Banner } from '@/components/Banner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TextField } from '@/components/TextField';
import { triggerLightHaptic, triggerSelectionHaptic, triggerSuccessHaptic, triggerWarningHaptic } from '@/lib/haptics';
import { loginSchema } from '@/lib/validation';
import { useAuth } from '@/store/AuthContext';

type LoginErrors = {
  email?: string;
  password?: string;
};

export default function LoginScreen() {
  const { signIn, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const canSubmit = useMemo(() => Boolean(email.trim()) && Boolean(password.trim()), [email, password]);

  const submit = async (): Promise<void> => {
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      const nextErrors: LoginErrors = {};
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0] === 'email') {
          nextErrors.email = issue.message;
        }
        if (issue.path[0] === 'password') {
          nextErrors.password = issue.message;
        }
      });

      setErrors(nextErrors);
      await triggerWarningHaptic();
      return;
    }

    setErrors({});

    try {
      const hasCompletedOnboarding = await signIn(parsed.data);
      await triggerSuccessHaptic();
      router.replace(hasCompletedOnboarding ? '/home' : '/onboarding');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in. Please try again.');
      await triggerWarningHaptic();
    }
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right', 'bottom']} safeAreaClassName="bg-white" className="bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="pb-6"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={() => {
              router.back();
            }}
            onPressIn={() => {
              void triggerLightHaptic();
            }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            className="mt-3 h-11 w-11 items-center justify-center rounded-full border border-[#E6ECF5]"
          >
            <Ionicons name="arrow-back" size={20} color="#0F2C6E" />
          </Pressable>

          <View className="mt-6 gap-2">
            <Text className="font-urbanist-extrabold text-3xl text-slate-900">Sign in</Text>
            <Text className="font-urbanist text-base leading-6 text-[#6B7A99]">
              Welcome back. Continue with your FBLA Connect account.
            </Text>
          </View>

          <View className="mt-8 gap-5">
            {formError ? <Banner tone="error" message={formError} /> : null}

            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.email}
              iconName="mail"
            />

            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              error={errors.password}
              iconName="lock-closed"
              rightIconName={showPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowPassword((previous) => !previous)}
            />

            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={() => {
                  setRememberMe((previous) => !previous);
                  void triggerSelectionHaptic();
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
                className="flex-row items-center py-1"
              >
                <View
                  className={`mr-2 h-5 w-5 items-center justify-center rounded border ${
                    rememberMe ? 'border-[#0F5BFF] bg-[#0F5BFF]' : 'border-[#C8D2E6] bg-white'
                  }`}
                >
                  {rememberMe ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                </View>
                <Text className="font-urbanist-medium text-sm text-[#6B7A99]">Remember me</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  router.push('/forgot-password');
                }}
                onPressIn={() => {
                  void triggerLightHaptic();
                }}
                accessibilityRole="button"
                accessibilityLabel="Forgot password"
                className="py-1"
              >
                <Text className="font-urbanist-semibold text-sm text-[#0F5BFF]">Forgot password?</Text>
              </Pressable>
            </View>
          </View>

          <View className="pt-10">
            <PrimaryButton label="Sign In" onPress={submit} loading={loading} disabled={!canSubmit || loading} />

            <View className="mt-6 flex-row items-center justify-center">
              <Text className="font-urbanist text-base text-[#6B7A99]">Don&apos;t have an account? </Text>
              <Pressable
                onPress={() => {
                  router.push('/register');
                }}
                onPressIn={() => {
                  void triggerLightHaptic();
                }}
                accessibilityRole="button"
                accessibilityLabel="Go to register"
              >
                <Text className="font-urbanist-semibold text-base text-[#1F39D6] underline">Register</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

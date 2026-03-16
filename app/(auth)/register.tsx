import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Banner } from '@/components/Banner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TextField } from '@/components/TextField';
import { triggerLightHaptic, triggerSuccessHaptic, triggerWarningHaptic } from '@/lib/haptics';
import { registerSchema } from '@/lib/validation';
import { useAuth } from '@/store/AuthContext';

type RegisterErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export default function RegisterScreen() {
  const { signUp, loading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const canSubmit = useMemo(
    () => Boolean(name.trim()) && Boolean(email.trim()) && Boolean(password.trim()) && Boolean(confirmPassword.trim()),
    [name, email, password, confirmPassword],
  );

  const submit = async (): Promise<void> => {
    setFormError(null);

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: RegisterErrors = {};

      parsed.error.issues.forEach((issue) => {
        if (issue.path[0] === 'name') {
          nextErrors.name = issue.message;
        }
        if (issue.path[0] === 'email') {
          nextErrors.email = issue.message;
        }
        if (issue.path[0] === 'password') {
          nextErrors.password = issue.message;
        }
        if (issue.path[0] === 'confirmPassword') {
          nextErrors.confirmPassword = issue.message;
        }
      });

      setErrors(nextErrors);
      await triggerWarningHaptic();
      return;
    }

    setErrors({});

    try {
      const status = await signUp({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      await triggerSuccessHaptic();
      router.replace(status === 'complete' ? '/onboarding' : '/verify-email');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create your account. Please try again.');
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
            <Text className="font-urbanist-extrabold text-3xl text-slate-900">Create account</Text>
            <Text className="font-urbanist text-base leading-6 text-[#6B7A99]">
              Create your account to start onboarding your chapter profile.
            </Text>
          </View>

          <View className="mt-8 gap-5">
            {formError ? <Banner tone="error" message={formError} /> : null}

            <TextField
              label="Full name"
              value={name}
              onChangeText={setName}
              placeholder="Jane Doe"
              autoCapitalize="words"
              error={errors.name}
              iconName="person-outline"
            />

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
              placeholder="Create a password"
              secureTextEntry={!showPassword}
              error={errors.password}
              iconName="lock-closed"
              rightIconName={showPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowPassword((previous) => !previous)}
            />

            <TextField
              label="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your password"
              secureTextEntry={!showConfirmPassword}
              error={errors.confirmPassword}
              iconName="lock-closed"
              rightIconName={showConfirmPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowConfirmPassword((previous) => !previous)}
            />
          </View>

          <View className="pt-10">
            <PrimaryButton label="Create Account" onPress={submit} loading={loading} disabled={!canSubmit || loading} />

            <View className="mt-6 flex-row items-center justify-center">
              <Text className="font-urbanist text-base text-[#6B7A99]">Already have an account? </Text>
              <Pressable
                onPress={() => {
                  router.push('/login');
                }}
                onPressIn={() => {
                  void triggerLightHaptic();
                }}
                accessibilityRole="button"
                accessibilityLabel="Go to sign in"
              >
                <Text className="font-urbanist-semibold text-base text-[#1F39D6] underline">Sign in</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

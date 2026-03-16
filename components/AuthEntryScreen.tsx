import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Banner } from '@/components/Banner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerLightHaptic } from '@/lib/haptics';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface SocialButtonProps {
  label: string;
  icon?: IconName;
  iconColor?: string;
  imageSource?: number;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
}

interface AuthEntryScreenProps {
  onGooglePress: () => void | Promise<void>;
  onFacebookPress: () => void | Promise<void>;
  onApplePress: () => void | Promise<void>;
  onPasswordPress: () => void | Promise<void>;
  onRegisterPress: () => void | Promise<void>;
  loading?: boolean;
  errorMessage?: string | null;
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: '#0F2C6E',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
});

const SocialButton = ({ label, icon, iconColor, imageSource, onPress, disabled }: SocialButtonProps) => {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        void onPress();
      }}
      onPressIn={() => {
        void triggerLightHaptic();
      }}
      className="h-14 w-full flex-row items-center rounded-2xl border border-[#E6ECF5] bg-[#F2F5F9] px-4"
      style={styles.cardShadow}
    >
      <View className="h-9 w-9 items-center justify-center rounded-full bg-white">
        {imageSource ? (
          <Image source={imageSource} resizeMode="contain" className="h-5 w-5" />
        ) : (
          <Ionicons name={icon ?? 'ellipse'} size={18} color={iconColor ?? '#0F2C6E'} />
        )}
      </View>
      <Text className="ml-3 font-urbanist-semibold text-base text-[#334155]">{label}</Text>
    </Pressable>
  );
};

export const AuthEntryScreen = ({
  onGooglePress,
  onFacebookPress,
  onApplePress,
  onPasswordPress,
  onRegisterPress,
  loading = false,
  errorMessage,
}: AuthEntryScreenProps) => {
  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <View className="flex-1 items-center pt-8">
        <Image source={require('../assets/FBLA.png')} resizeMode="contain" className="h-40 w-40" />

        <Text className="mt-5 text-center font-urbanist-extrabold text-3xl text-slate-900">Welcome to FBLA Connect</Text>
        <Text className="mt-2 text-center font-urbanist text-base leading-6 text-[#6B7A99]">
          Sign in to connect with your chapter, events, and resources.
        </Text>

        <View className="mt-8 w-full gap-3">
          {errorMessage ? <Banner tone="error" message={errorMessage} /> : null}

          <SocialButton
            label="Continue with Google"
            imageSource={require('../assets/googlelogo.png')}
            onPress={onGooglePress}
            disabled={loading}
          />
          <SocialButton
            label="Continue with Facebook"
            icon="logo-facebook"
            iconColor="#1877F2"
            onPress={onFacebookPress}
            disabled={loading}
          />
          <SocialButton
            label="Continue with Apple"
            icon="logo-apple"
            iconColor="#111827"
            onPress={onApplePress}
            disabled={loading}
          />
        </View>

        <View className="mt-8 w-full">
          <PrimaryButton
            label="Sign In with Password"
            onPress={() => {
              void onPasswordPress();
            }}
            loading={loading}
            disabled={loading}
          />
        </View>

        <Pressable
          onPress={() => {
            void onRegisterPress();
          }}
          onPressIn={() => {
            void triggerLightHaptic();
          }}
          className="mt-5"
        >
          <Text className="font-urbanist text-base text-[#6B7A99]">
            New to FBLA Connect? <Text className="font-urbanist-semibold text-[#1F39D6] underline">Register now</Text>
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
};

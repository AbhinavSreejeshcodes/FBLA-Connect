import { ActivityIndicator, Animated, Easing, Pressable, PressableProps, StyleSheet, Text } from 'react-native';
import { useMemo, useRef } from 'react';

import { COLORS } from '@/lib/constants';
import { triggerLightHaptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

interface PrimaryButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  loading?: boolean;
  variant?: 'solid' | 'secondary' | 'ghost' | 'light';
  fullWidth?: boolean;
}

const styles = StyleSheet.create({
  primaryShadow: {
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
});

export const PrimaryButton = ({
  label,
  loading = false,
  disabled,
  variant = 'solid',
  fullWidth = true,
  className,
  onPressIn,
  onPressOut,
  ...props
}: PrimaryButtonProps) => {
  const scale = useRef(new Animated.Value(1)).current;
  const isDisabled = disabled || loading;

  const animatedStyle = useMemo(
    () => ({
      transform: [{ scale }],
      opacity: isDisabled ? 0.65 : 1,
    }),
    [isDisabled, scale],
  );

  const baseClasses = 'h-14 items-center justify-center rounded-2xl px-5';

  const variantClasses =
    variant === 'secondary'
      ? 'border border-[#E6ECF5] bg-[#F2F5F9]'
      : variant === 'light'
        ? 'border border-[#D6E4FF] bg-white'
        : variant === 'ghost'
          ? 'bg-transparent'
          : 'bg-blue-600';

  const textClasses =
    variant === 'solid'
      ? 'font-urbanist-semibold text-base text-white'
      : 'font-urbanist-semibold text-base text-[#0F2C6E]';

  const handlePressIn: PressableProps['onPressIn'] = (event) => {
    void triggerLightHaptic();

    Animated.timing(scale, {
      toValue: 0.98,
      duration: 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

    onPressIn?.(event);
  };

  const handlePressOut: PressableProps['onPressOut'] = (event) => {
    Animated.timing(scale, {
      toValue: 1,
      duration: 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

    onPressOut?.(event);
  };

  return (
    <Animated.View
      style={[animatedStyle, variant === 'solid' ? styles.primaryShadow : undefined]}
      className={cn(fullWidth && 'w-full', className)}
    >
      <Pressable
        {...props}
        disabled={isDisabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={cn(baseClasses, variantClasses)}
      >
        {loading ? (
          <ActivityIndicator size="small" color={variant === 'solid' ? '#FFFFFF' : COLORS.primaryNavy} />
        ) : (
          <Text className={textClasses}>{label}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
};

import { ComponentProps, useState } from 'react';
import { Pressable, Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { triggerLightHaptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  iconName?: IconName;
  rightIconName?: IconName;
  onRightIconPress?: () => void;
}

export const TextField = ({
  label,
  error,
  iconName,
  rightIconName,
  onRightIconPress,
  className,
  ...props
}: TextFieldProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <View className={cn('w-full gap-2', className)}>
      <Text className="font-urbanist-semibold text-xl text-slate-900">{label}</Text>

      <View
        className={cn(
          'h-[58px] w-full flex-row items-center rounded-2xl border bg-white px-4',
          error ? 'border-rose-400' : focused ? 'border-[#0F2C6E]' : 'border-[#E6ECF5]',
        )}
      >
        {iconName ? <Ionicons name={iconName} size={18} color="#6B7A99" /> : null}
        <TextInput
          {...props}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          placeholderTextColor="#6B7A99"
          className={cn('font-urbanist flex-1 text-base text-slate-900', iconName && 'ml-3')}
        />
        {rightIconName ? (
          <Pressable
            onPress={() => {
              void triggerLightHaptic();
              onRightIconPress?.();
            }}
            className="ml-3 h-8 w-8 items-center justify-center"
          >
            <Ionicons name={rightIconName} size={20} color="#6B7A99" />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text className="font-urbanist text-xs text-rose-500">{error}</Text> : null}
    </View>
  );
};

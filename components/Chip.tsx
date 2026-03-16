import { Pressable, PressableProps, Text } from 'react-native';

import { triggerSelectionHaptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

interface ChipProps extends PressableProps {
  label: string;
  selected?: boolean;
}

export const Chip = ({ label, selected = false, className, onPressIn, ...props }: ChipProps) => {
  return (
    <Pressable
      {...props}
      onPressIn={(event) => {
        void triggerSelectionHaptic();
        onPressIn?.(event);
      }}
      className={cn(
        'h-11 items-center justify-center rounded-full border px-4',
        selected ? 'border-[#0F2C6E] bg-[#0F2C6E]' : 'border-[#E6ECF5] bg-[#F2F5F9]',
        className,
      )}
    >
      <Text className={cn('font-urbanist-semibold text-sm', selected ? 'text-white' : 'text-[#0F2C6E]')}>
        {label}
      </Text>
    </Pressable>
  );
};

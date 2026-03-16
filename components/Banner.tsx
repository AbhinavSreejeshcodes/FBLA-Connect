import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

interface BannerProps {
  message: string;
  tone?: 'error' | 'info' | 'success';
}

export const Banner = ({ message, tone = 'error' }: BannerProps) => {
  const palette =
    tone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : tone === 'info'
        ? 'border-blue-200 bg-blue-50 text-blue-700'
        : 'border-rose-200 bg-rose-50 text-rose-700';

  return (
    <View className={cn('w-full rounded-2xl border px-4 py-3', palette)}>
      <Text className="font-urbanist-medium text-sm">{message}</Text>
    </View>
  );
};

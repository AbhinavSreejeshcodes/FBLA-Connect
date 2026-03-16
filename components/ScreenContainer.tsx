import { PropsWithChildren, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

interface ScreenContainerProps extends PropsWithChildren {
  className?: string;
  edges?: Edge[];
  safeAreaClassName?: string;
  showLoadingState?: boolean;
  loadingDelayMs?: number;
  loadingIndicatorColor?: string;
}

export const ScreenContainer = ({
  children,
  className,
  edges,
  safeAreaClassName,
  showLoadingState = true,
  loadingDelayMs = 220,
  loadingIndicatorColor = '#0F2C6E',
}: ScreenContainerProps) => {
  const [pageReady, setPageReady] = useState(!showLoadingState);

  useEffect(() => {
    if (!showLoadingState) {
      setPageReady(true);
      return;
    }

    setPageReady(false);
    const timeout = setTimeout(() => {
      setPageReady(true);
    }, loadingDelayMs);

    return () => {
      clearTimeout(timeout);
    };
  }, [loadingDelayMs, showLoadingState]);

  return (
    <SafeAreaView edges={edges} className={cn('flex-1 bg-[#F7FAFF]', safeAreaClassName)}>
      {pageReady ? (
        <View className={cn('flex-1 px-8', className)}>{children}</View>
      ) : (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="small" color={loadingIndicatorColor} />
        </View>
      )}
    </SafeAreaView>
  );
};

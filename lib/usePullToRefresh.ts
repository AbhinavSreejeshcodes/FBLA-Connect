import { useCallback, useState } from 'react';

import { triggerLightHaptic } from '@/lib/haptics';

const DEFAULT_REFRESH_DELAY_MS = 700;

const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

type RefreshHandler = () => void | Promise<void>;

export const usePullToRefresh = (
  onRefreshAction?: RefreshHandler,
  delayMs: number = DEFAULT_REFRESH_DELAY_MS
) => {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    if (refreshing) {
      return;
    }

    setRefreshing(true);
    await triggerLightHaptic();

    try {
      await onRefreshAction?.();
      await wait(delayMs);
    } finally {
      setRefreshing(false);
    }
  }, [delayMs, onRefreshAction, refreshing]);

  return { refreshing, onRefresh };
};

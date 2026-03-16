import * as Haptics from 'expo-haptics';

const safeHaptic = async (runner: () => Promise<void>): Promise<void> => {
  try {
    await runner();
  } catch {
    // Ignore haptic failures on unsupported platforms.
  }
};

export const triggerLightHaptic = async (): Promise<void> => {
  await safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
};

export const triggerSelectionHaptic = async (): Promise<void> => {
  await safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
};

export const triggerSuccessHaptic = async (): Promise<void> => {
  await safeHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
};

export const triggerWarningHaptic = async (): Promise<void> => {
  await safeHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
};

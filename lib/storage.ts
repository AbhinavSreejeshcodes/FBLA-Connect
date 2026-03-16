import * as SecureStore from 'expo-secure-store';

export const setSecureItem = async (key: string, value: string): Promise<void> => {
  await SecureStore.setItemAsync(key, value);
};

export const getSecureItem = async (key: string): Promise<string | null> => {
  return SecureStore.getItemAsync(key);
};

export const deleteSecureItem = async (key: string): Promise<void> => {
  await SecureStore.deleteItemAsync(key);
};

export const setSecureJson = async <T>(key: string, value: T): Promise<void> => {
  await setSecureItem(key, JSON.stringify(value));
};

export const getSecureJson = async <T>(key: string): Promise<T | null> => {
  const value = await getSecureItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

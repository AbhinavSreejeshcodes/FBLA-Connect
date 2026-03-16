import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRootNavigationState, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/store/AuthContext';

const TAB_BAR_BASE_HEIGHT = 64;
const TAB_BAR_TOP_PADDING = 8;
const TAB_BAR_BOTTOM_PADDING = 10;
const TAB_BAR_HORIZONTAL_PADDING = 14;

export default function TabsLayout() {
  const { token, onboardingComplete, initializing } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const navigationReady = Boolean(rootNavigationState?.key);

  useEffect(() => {
    if (!navigationReady || initializing) {
      return;
    }

    if (!token) {
      router.replace('/');
      return;
    }

    if (!onboardingComplete) {
      router.replace('/onboarding');
    }
  }, [initializing, navigationReady, onboardingComplete, router, token]);

  if (initializing || !navigationReady || !token || !onboardingComplete) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="small" color="#0F2C6E" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1D4ED8',
        tabBarInactiveTintColor: '#8B9BB8',
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: insets.bottom > 0 ? 8 : 12,
          height: TAB_BAR_BASE_HEIGHT + insets.bottom,
          paddingTop: TAB_BAR_TOP_PADDING,
          paddingBottom: insets.bottom > 0 ? insets.bottom - 2 : TAB_BAR_BOTTOM_PADDING,
          paddingHorizontal: TAB_BAR_HORIZONTAL_PADDING,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          
          borderColor: '#E8E8E8',
          borderRadius: 0,
          overflow: 'hidden',
          shadowColor: '#0F172A',
          shadowOpacity: 0.08,
          shadowRadius: 18,
          shadowOffset: {
            width: 0,
            height: 8,
          },
          elevation: 10,
        },
        tabBarItemStyle: {
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 18,
          marginHorizontal: 2,
          paddingVertical: 2,
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Urbanist_600SemiBold',
          marginTop: -1,
        },
        sceneStyle: {
          backgroundColor: '#FFFFFF',
        },
        animation: 'shift',
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="hello"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'search' : 'search-outline'} size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="discover"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="resources"
        options={{
          title: 'Resources',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'library' : 'library-outline'} size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="bonds"
        options={{
          title: 'Network',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'people' : 'people-outline'} size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person-circle' : 'person-circle-outline'}
              size={20}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="events"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

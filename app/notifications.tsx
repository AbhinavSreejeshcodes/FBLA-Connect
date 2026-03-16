import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { usePullToRefresh } from '@/lib/usePullToRefresh';
import { useAuth } from '@/store/AuthContext';

type NotificationFilter = 'All' | 'Competitions' | 'Meetings' | 'National News';
type NotificationDay = 'Today' | 'Yesterday';
type PrimaryActionType = 'details' | 'calendar' | 'article' | 'none';

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  time: string;
  day: NotificationDay;
  category: Exclude<NotificationFilter, 'All'>;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBackground: string;
  primaryActionType: PrimaryActionType;
  primaryActionLabel?: string;
  secondaryActionLabel?: 'Dismiss';
};

const FILTERS: NotificationFilter[] = ['All', 'Competitions', 'Meetings', 'National News'];

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Competition Update',
    body: 'Guidelines for the 2025-2026 National Leadership Conference are now live. Review the new Business Law criteria.',
    time: '2h ago',
    day: 'Today',
    category: 'Competitions',
    icon: 'trophy',
    iconColor: '#D97706',
    iconBackground: '#F6EBC5',
    primaryActionType: 'details',
    primaryActionLabel: 'View Details',
  },
  {
    id: 'n-2',
    title: 'Chapter Meeting',
    body: "Tomorrow's meeting at Reston High School has been moved to Room 304. Agenda: RLC Prep.",
    time: '5h ago',
    day: 'Today',
    category: 'Meetings',
    icon: 'people',
    iconColor: '#2563EB',
    iconBackground: '#DCE9FF',
    primaryActionType: 'calendar',
    primaryActionLabel: 'Add to Calendar',
    secondaryActionLabel: 'Dismiss',
  },
  {
    id: 'n-3',
    title: 'National News',
    body: 'Congratulations to all BAA recipients for the month of October! See the full list of recognized members.',
    time: '1d ago',
    day: 'Yesterday',
    category: 'National News',
    icon: 'globe',
    iconColor: '#7C3AED',
    iconBackground: '#EADCFB',
    primaryActionType: 'article',
    primaryActionLabel: 'Read Article',
  },
  {
    id: 'n-4',
    title: 'Certification Earned',
    body: "Your 'Business Finance' certification has been approved and added to your profile.",
    time: '1d ago',
    day: 'Yesterday',
    category: 'National News',
    icon: 'ribbon',
    iconColor: '#059669',
    iconBackground: '#CFF2E1',
    primaryActionType: 'none',
  },
];

const sectionOrder: NotificationDay[] = ['Today', 'Yesterday'];

export default function NotificationsScreen() {
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('All');
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [calendarAddedIds, setCalendarAddedIds] = useState<string[]>([]);
  const [signingOut, setSigningOut] = useState(false);
  const { refreshing, onRefresh } = usePullToRefresh();
  const { signOut } = useAuth();

  const visibleNotifications = useMemo(() => {
    return NOTIFICATIONS.filter((item) => {
      if (dismissedIds.includes(item.id)) {
        return false;
      }

      if (activeFilter === 'All') {
        return true;
      }

      return item.category === activeFilter;
    });
  }, [activeFilter, dismissedIds]);

  const handlePrimaryAction = (item: NotificationItem): void => {
    void triggerSelectionHaptic();

    if (item.primaryActionType === 'calendar') {
      setCalendarAddedIds((previous) => (previous.includes(item.id) ? previous : [...previous, item.id]));
    }
  };

  const handleDismiss = (id: string): void => {
    void triggerSelectionHaptic();
    setDismissedIds((previous) => (previous.includes(id) ? previous : [...previous, id]));
  };

  const handleSignOut = async (): Promise<void> => {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    void triggerSelectionHaptic();

    try {
      await signOut();
      router.replace('/');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <View className="flex-1 pt-2">
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              void triggerSelectionHaptic();
              router.back();
            }}
            className="h-10 w-10 items-center justify-center rounded-full border border-[#DCE3F0] bg-white"
          >
            <Ionicons name="arrow-back" size={18} color="#4A5A77" />
          </Pressable>
          <Text className="font-urbanist-bold text-lg text-[#1E2535]">Notifications</Text>
          <Pressable
            onPress={() => {
              void handleSignOut();
            }}
            disabled={signingOut}
            className={`h-10 flex-row items-center justify-center rounded-full border px-3 ${
              signingOut ? 'border-[#E8EBF2] bg-[#F4F6FA]' : 'border-[#F3D1D1] bg-[#FFF5F5]'
            }`}
          >
            <Ionicons name="log-out-outline" size={15} color={signingOut ? '#8A99B2' : '#CB3E3E'} />
            <Text className={`ml-1 font-urbanist-semibold text-sm ${signingOut ? 'text-[#8A99B2]' : 'text-[#CB3E3E]'}`}>
              {signingOut ? '...' : 'Sign out'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-5"
          contentContainerClassName="gap-3 pr-6 "
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;

            return (
              <Pressable
                key={filter}
                onPress={() => {
                  void triggerSelectionHaptic();
                  setActiveFilter(filter);
                }}
                className={`h-9 items-center justify-center rounded-full px-4 ${active ? 'bg-[#1F39D6]' : 'bg-[#E9EDF2]'}`}
              >
                <Text className={`font-urbanist-semibold text-sm ${active ? 'text-white' : 'text-[#5F708C]'}`}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          className="mt-10"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-24"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#1D4ED8"
              colors={['#1D4ED8']}
              progressBackgroundColor="#FFFFFF"
            />
          }
        >
          {sectionOrder.map((section) => {
            const sectionItems = visibleNotifications.filter((item) => item.day === section);
            if (!sectionItems.length) {
              return null;
            }

            return (
              <View key={section} className="mb-7">
                <Text className="mb-4 font-urbanist-semibold text-sm uppercase tracking-wide text-[#93A0B7]">
                  {section}
                </Text>

                <View className="gap-3">
                  {sectionItems.map((item) => {
                    const addedToCalendar = calendarAddedIds.includes(item.id);

                    return (
                      <View key={item.id} className="rounded-3xl border border-[#E3E8F1] bg-white px-4 py-4 shadow-sm shadow-black/5">
                        <View className="flex-row items-start">
                          <View
                            className="mr-3 h-10 w-10 items-center justify-center rounded-full"
                            style={{ backgroundColor: item.iconBackground }}
                          >
                            <Ionicons name={item.icon} size={18} color={item.iconColor} />
                          </View>

                          <View className="flex-1">
                            <View className="flex-row items-center justify-between">
                              <Text className="pr-2 font-urbanist-bold text-xl leading-7 text-[#1E2535]">
                                {item.title}
                              </Text>
                              <Text className="font-urbanist text-sm text-[#8C9BB3]">{item.time}</Text>
                            </View>
                            <Text className="mt-2 font-urbanist text-sm leading-5 text-[#566681]">{item.body}</Text>
                          </View>
                        </View>

                        {item.primaryActionType !== 'none' ? (
                          <View className="mt-5 flex-row gap-2">
                            <Pressable
                              onPress={() => {
                                handlePrimaryAction(item);
                              }}
                              className={`items-center justify-center rounded-2xl px-4 py-3 ${
                                item.primaryActionType === 'calendar'
                                  ? 'flex-1 bg-[#1F39D6]'
                                  : 'w-full bg-[#E8EBF7]'
                              }`}
                            >
                              <Text
                                className={`font-urbanist-bold text-base ${
                                  item.primaryActionType === 'calendar' ? 'text-white' : 'text-[#1F39D6]'
                                }`}
                              >
                                {item.primaryActionType === 'calendar' && addedToCalendar ? 'Added' : item.primaryActionLabel}
                              </Text>
                            </Pressable>

                            {item.secondaryActionLabel ? (
                              <Pressable
                                onPress={() => {
                                  handleDismiss(item.id);
                                }}
                                className="w-24 items-center justify-center rounded-2xl bg-[#E8EDF3] px-4 py-3"
                              >
                                <Text className="font-urbanist-bold text-base text-[#5F6F89]">{item.secondaryActionLabel}</Text>
                              </Pressable>
                            ) : null}
                          </View>
                        ) : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}

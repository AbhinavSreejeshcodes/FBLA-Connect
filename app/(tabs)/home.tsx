import { Ionicons } from '@expo/vector-icons';
import { useUser } from '@clerk/expo';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Modal, Pressable, RefreshControl, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { fetchSlcScheduleForState } from '@/lib/slcSchedule';
import { getSecureItem, setSecureItem } from '@/lib/storage';
import { usePullToRefresh } from '@/lib/usePullToRefresh';
import { useAuth } from '@/store/AuthContext';

type FeedFilter = 'All' | 'Posts' | 'Announcements';

const POSTS = [
  {
    id: 'post-1',
    title: 'Registration Open for 2025 National Leadership Conference',
    body: 'Secure your spot for the premier FBLA event of the year. Early pricing ends soon.',
    meta: '2 hours ago · National News',
  },
  {
    id: 'post-2',
    title: 'Chapter Officer Spotlight: Sarah Jenkins',
    body: 'Read how leadership projects helped her grow confidence and communication skills.',
    meta: '5 hours ago · Leadership',
  },
];

const ANNOUNCEMENTS = [
  {
    id: 'announce-1',
    title: 'New Competitive Event Guidelines Released',
    body: 'Updated 2025-2026 rubrics are now available in Resources.',
    tag: 'UPDATE',
  },
  {
    id: 'announce-2',
    title: 'Monthly Chapter Meeting This Friday',
    body: 'Please check in by 3:45 PM and bring your project progress notes.',
    tag: 'REMINDER',
  },
];

const DEFAULT_EVENT_CALENDAR = [
  { day: 'Tue, Mar 18', label: 'Opening Session + Networking' },
  { day: 'Wed, Mar 19', label: 'Competition Round 1' },
  { day: 'Thu, Mar 20', label: 'Workshops + Finals' },
  { day: 'Fri, Mar 21', label: 'Awards + Closing Ceremony' },
];
const FEED_FILTERS: FeedFilter[] = ['All', 'Posts', 'Announcements'];
const EVENT_DAY_LABELS = ['Opening Session + Networking', 'Competition Rounds', 'Leadership Workshops', 'Awards + Closing Ceremony'];

const toStorageSegment = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

const normalizeStateName = (value: string): string => value.replace(/\s+FBLA$/i, '').trim();

const formatSlcDate = (value: string | null): string => {
  if (!value) {
    return 'Date TBD';
  }

  const parsedDate = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatSlcDateRange = (startDate: string | null, endDate: string | null): string => {
  if (!startDate) {
    return 'Date TBD';
  }

  if (!endDate) {
    return formatSlcDate(startDate);
  }

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${formatSlcDate(startDate)} - ${formatSlcDate(endDate)}`;
  }

  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.toLocaleDateString('en-US', { month: 'short' })} ${start.getDate()}-${end.getDate()}, ${start.getFullYear()}`;
  }

  return `${formatSlcDate(startDate)} - ${formatSlcDate(endDate)}`;
};

export default function HomeScreen() {
  const { user } = useAuth();
  const { user: clerkUser } = useUser();
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [followingEvent, setFollowingEvent] = useState(false);
  const [activeFeedFilter, setActiveFeedFilter] = useState<FeedFilter>('All');
  const [slcEvent, setSlcEvent] = useState<{
    eventName: string;
    state: string;
    startDate: string;
    endDate: string;
  } | null>(null);
  const [slcLoading, setSlcLoading] = useState(false);
  const profileImageUrl = clerkUser?.imageUrl ?? null;
  const { width } = useWindowDimensions();
  const stateName = normalizeStateName(user?.stateAssociation ?? '');
  const compactDevice = width < 380;
  const conferenceLogoSize = Math.max(48, Math.min(82, width * 0.17));
  const conferenceLogoContainerSize = conferenceLogoSize + (compactDevice ? 24 : 30);
  const conferenceLogoTopInset = compactDevice ? 30 : 42;
  const conferenceLogoRightInset = compactDevice ? 4 : -5;
  const showPosts = activeFeedFilter === 'All' || activeFeedFilter === 'Posts';
  const showAnnouncements = activeFeedFilter === 'All' || activeFeedFilter === 'Announcements';
  const formattedSlcStartDate = formatSlcDate(slcEvent?.startDate ?? null);
  const formattedSlcDateRange = formatSlcDateRange(slcEvent?.startDate ?? null, slcEvent?.endDate ?? null);
  const slcTitle =
    slcEvent?.eventName?.trim() || (stateName ? `SLC ${stateName} 2026` : 'State Leadership Conference 2026');
  const slcDateSubtitle = slcLoading ? 'Loading event date...' : `Starts ${formattedSlcStartDate}`;
  const storageUserSegment = toStorageSegment(user?.id || user?.email || 'guest');
  const storageStateSegment = toStorageSegment(slcEvent?.state || stateName || 'unknown');
  const reminderStorageKey = `orbit_home_reminder_${storageUserSegment}_${storageStateSegment}`;
  const followStorageKey = `orbit_home_follow_${storageUserSegment}_${storageStateSegment}`;

  const countdown = useMemo(() => {
    if (!slcEvent?.startDate) {
      return { days: 0, hours: 0, minutes: 0 };
    }

    const targetDate = new Date(`${slcEvent.startDate}T00:00:00`);
    const diffMs = targetDate.getTime() - Date.now();

    if (Number.isNaN(targetDate.getTime()) || diffMs <= 0) {
      return { days: 0, hours: 0, minutes: 0 };
    }

    const totalMinutes = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const minutes = totalMinutes % 60;

    return { days, hours, minutes };
  }, [slcEvent?.startDate]);

  const calendarEntries = useMemo(() => {
    if (!slcEvent?.startDate) {
      return DEFAULT_EVENT_CALENDAR;
    }

    const start = new Date(`${slcEvent.startDate}T00:00:00`);
    const end = new Date(`${(slcEvent.endDate || slcEvent.startDate)}T00:00:00`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return DEFAULT_EVENT_CALENDAR;
    }

    const normalizedEnd = end.getTime() < start.getTime() ? start : end;
    const totalDays = Math.max(
      1,
      Math.min(10, Math.floor((normalizedEnd.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1)
    );

    return Array.from({ length: totalDays }).map((_, index) => {
      const dayDate = new Date(start);
      dayDate.setDate(start.getDate() + index);

      const label = EVENT_DAY_LABELS[Math.min(index, EVENT_DAY_LABELS.length - 1)];
      const day = dayDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      return { day, label };
    });
  }, [slcEvent]);

  const loadSlcDate = useCallback(async (): Promise<void> => {
    if (!stateName) {
      setSlcEvent(null);
      return;
    }

    setSlcLoading(true);

    try {
      const event = await fetchSlcScheduleForState(stateName);
      setSlcEvent(event);
    } catch {
      setSlcEvent(null);
    } finally {
      setSlcLoading(false);
    }
  }, [stateName]);

  useEffect(() => {
    void loadSlcDate();
  }, [loadSlcDate]);

  useEffect(() => {
    let active = true;

    const hydrateEventActions = async (): Promise<void> => {
      const [storedReminder, storedFollow] = await Promise.all([
        getSecureItem(reminderStorageKey),
        getSecureItem(followStorageKey),
      ]);

      if (!active) {
        return;
      }

      setReminderEnabled(storedReminder === 'true');
      setFollowingEvent(storedFollow === 'true');
    };

    void hydrateEventActions();

    return () => {
      active = false;
    };
  }, [followStorageKey, reminderStorageKey]);

  const { refreshing, onRefresh } = usePullToRefresh(loadSlcDate);

  const handleReminderPress = useCallback(() => {
    void triggerSelectionHaptic();
    const next = !reminderEnabled;
    setReminderEnabled(next);
    void setSecureItem(reminderStorageKey, String(next));
  }, [reminderEnabled, reminderStorageKey]);

  const handleFollowPress = useCallback(() => {
    void triggerSelectionHaptic();
    const next = !followingEvent;
    setFollowingEvent(next);
    void setSecureItem(followStorageKey, String(next));
  }, [followingEvent, followStorageKey]);

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-24 pt-4"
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
        <View>
          <View className="flex-row items-center justify-end">
            <View className="h-10 w-20 absolute -left-8 -top-7">
              <Image
                source={require('../../assets/mainlogo.png')}
                resizeMode="contain"
                className="h-[100px] w-[200px]"
              />
            </View>

            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => {
                  void triggerSelectionHaptic();
                  router.push('/profile');
                }}
                className="h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#DCE3F0] bg-white"
              >
                {profileImageUrl ? (
                  <Image source={{ uri: profileImageUrl }} resizeMode="cover" className="h-full w-full" />
                ) : (
                  <Ionicons name="person" size={18} color="#4A5A77" />
                )}
              </Pressable>

              <Pressable
                onPress={() => {
                  void triggerSelectionHaptic();
                  router.push('/notifications');
                }}
                className="h-11 w-11 items-center justify-center rounded-full border border-[#DCE3F0] bg-white"
              >
                <Ionicons name="notifications" size={18} color="#4A5A77" />
                <View className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#FF4D4F]" />
              </Pressable>
            </View>
          </View>

          <View className="mt-8 h-px bg-[#DFE6F2]" />

          <View className="mt-6 overflow-hidden rounded-3xl border border-[#2EA6FF]/40 bg-[#1F38D8] p-7">
            <View
              className="absolute items-center justify-center"
              style={{
                width: conferenceLogoContainerSize,
                height: conferenceLogoContainerSize,
                top: conferenceLogoTopInset,
                right: conferenceLogoRightInset,
              }}
            >
              <Image
                source={require('../../assets/FBLA.png')}
                resizeMode="contain"
                style={{ width: conferenceLogoSize, height: conferenceLogoSize, opacity: 0.78 }}
              />
            </View>

            <View className="flex-row items-center gap-2">
              <View className="rounded-lg bg-[#4E66F5] px-3 py-1.5">
                <Text className="font-urbanist-bold text-xs uppercase tracking-wide text-white">Upcoming Event</Text>
              </View>
              <Text className="font-urbanist-medium text-md text-white/85">{slcTitle}</Text>
            </View>
            <Text className="mt-2 font-urbanist-semibold text-sm text-white/80">{slcDateSubtitle}</Text>

            <Text className="mt-4 font-urbanist-extrabold text-4xl text-white">{`State Leadership\nConference`}</Text>

            <View className="mt-5 flex-row gap-3">
              <View className="flex-1 items-center rounded-2xl border border-white/20 bg-white/10 py-3">
                <Text className="font-urbanist-bold text-2xl text-white">{countdown.days}</Text>
                <Text className="mt-1 font-urbanist-bold text-md tracking-wide text-white/80">DAYS</Text>
              </View>
              <View className="flex-1 items-center rounded-2xl border border-white/20 bg-white/10 py-3">
                <Text className="font-urbanist-bold text-2xl text-white">{countdown.hours}</Text>
                <Text className="mt-1 font-urbanist-bold text-md tracking-wide text-white/80">HOURS</Text>
              </View>
              <View className="flex-1 items-center rounded-2xl border border-white/20 bg-white/10 py-3">
                <Text className="font-urbanist-bold text-2xl text-white">{countdown.minutes}</Text>
                <Text className="mt-1 font-urbanist-bold text-md tracking-wide text-white/80">MINUTES</Text>
              </View>
            </View>
          </View>

          <View className="mt-3 flex-row gap-2">
            <Pressable
              onPress={handleReminderPress}
              className={`flex-1 flex-row items-center justify-center rounded-xl border px-3.5 py-2 ${
                reminderEnabled ? 'border-green-700 bg-green-100' : 'border-green-200 bg-green-50'
              }`}
            >
              <Ionicons name={reminderEnabled ? 'alarm' : 'alarm-outline'} size={14} color="green" />
              <Text className="ml-1.5 font-urbanist-semibold text-sm text-green-700">
                {reminderEnabled ? 'Reminder On' : 'Set Reminder'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleFollowPress}
              className={`flex-1 flex-row items-center justify-center rounded-xl border px-3.5 py-2 ${
                followingEvent ? 'border-yellow-700 bg-yellow-100' : 'border-yellow-200 bg-yellow-50'
              }`}
            >
              <Ionicons name={followingEvent ? 'star' : 'star-outline'} size={14} color="yellow" />
              <Text className="ml-1.5 font-urbanist-semibold text-sm text-yellow-600">
                {followingEvent ? 'Following' : 'Follow'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                void triggerSelectionHaptic();
                setCalendarVisible(true);
              }}
              className="flex-1 flex-row items-center justify-center rounded-xl border border-[#D6E3FA] bg-[#F5F8FF] px-3.5 py-2"
            >
              <Ionicons name="calendar-outline" size={14} color="#365EEB" />
              <Text className="ml-1.5 font-urbanist-semibold text-sm text-[#365EEB]">Calendar</Text>
            </Pressable>
          </View>

          <View className="mt-8 flex-row gap-3">
            <Pressable
              onPress={() => {
                void triggerSelectionHaptic();
                router.push('/resources');
              }}
              className="flex-1 rounded-2xl border border-[#D8E6FF] bg-[#F4F8FF] px-4 py-4 shadow-sm shadow-black/5"
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#DBEAFE]">
                <Ionicons name="library" size={20} color="#1D4ED8" />
              </View>
              <Text className="mt-3 font-urbanist-bold text-base text-[#1E40AF]">View Resources</Text>
              <View className="mt-1 flex-row items-center">
                <Text className="font-urbanist text-xs text-[#5F77A8]">Open study guides and toolkits</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                void triggerSelectionHaptic();
                router.push('/bonds');
              }}
              className="flex-1 rounded-2xl border border-[#E6D8FF] bg-[#F8F4FF] px-4 py-4 shadow-sm shadow-black/5"
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#E9DDFF]">
                <Ionicons name="chatbubbles" size={20} color="#7C3AED" />
              </View>
              <Text className="mt-3 font-urbanist-bold text-base text-[#6D28D9]">Messages</Text>
              <View className="mt-1 flex-row items-center">
                <Text className="font-urbanist text-xs text-[#77619E]">View chapter conversations</Text>
              </View>
            </Pressable>
          </View>

          <View className="mt-8">
            <Text className="font-urbanist-semibold text-2xl text-slate-900">News Feed</Text>
            <View className="mt-3 flex-row gap-2">
              {FEED_FILTERS.map((filter) => {
                const active = activeFeedFilter === filter;

                return (
                  <Pressable
                    key={filter}
                    onPress={() => {
                      void triggerSelectionHaptic();
                      setActiveFeedFilter(filter);
                    }}
                    className={`rounded-full px-4 py-2 ${active ? 'bg-[#1F39D6]' : 'bg-[#EEF2F7]'}`}
                  >
                    <Text className={`font-urbanist-semibold text-sm ${active ? 'text-white' : 'text-[#5F708C]'}`}>
                      {filter}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View className="mt-3 gap-3">
              {showPosts
                ? POSTS.map((post) => (
                    <View key={post.id} className="rounded-2xl border border-[#E2E9F4] bg-white px-4 py-4">
                      <View className="self-start rounded-full bg-[#EEF3FF] px-3 py-1">
                        <Text className="font-urbanist-bold text-xs text-[#365EEB]">POST</Text>
                      </View>
                      <Text className="mt-2 font-urbanist text-xs text-[#8DA0BE]">{post.meta}</Text>
                      <Text className="mt-2 font-urbanist-bold text-xl leading-7 text-[#1E2535]">{post.title}</Text>
                      <Text className="mt-2 font-urbanist text-base leading-6 text-[#637590]">{post.body}</Text>
                    </View>
                  ))
                : null}

              {showAnnouncements
                ? ANNOUNCEMENTS.map((item) => (
                    <View key={item.id} className="rounded-2xl border border-[#E2E9F4] bg-white px-4 py-4">
                      <View className="flex-row items-center justify-between">
                        <View className="rounded-full bg-[#EAF8F0] px-3 py-1">
                          <Text className="font-urbanist-bold text-xs text-[#1EA867]">{item.tag}</Text>
                        </View>
                        <Ionicons name="megaphone-outline" size={16} color="#7B8CA8" />
                      </View>
                      <Text className="mt-3 font-urbanist-bold text-xl leading-7 text-[#1E2535]">{item.title}</Text>
                      <Text className="mt-2 font-urbanist text-base leading-6 text-[#637590]">{item.body}</Text>
                    </View>
                  ))
                : null}
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={calendarVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setCalendarVisible(false);
        }}
      >
        <View className="flex-1 justify-end bg-black/35">
          <Pressable
            className="flex-1"
            onPress={() => {
              void triggerSelectionHaptic();
              setCalendarVisible(false);
            }}
          />

          <View className="rounded-t-3xl bg-white px-6 pb-8 pt-5">
            <View className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#D8E1F0]" />
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-urbanist-bold text-xl text-[#1E2535]">{slcTitle}</Text>
                <Text className="mt-1 font-urbanist text-sm text-[#6A7892]">{formattedSlcDateRange} • Event Calendar</Text>
              </View>
              <Pressable
                onPress={() => {
                  void triggerSelectionHaptic();
                  setCalendarVisible(false);
                }}
                className="h-10 w-10 items-center justify-center rounded-full bg-[#F3F6FB]"
              >
                <Ionicons name="close" size={18} color="#4A5A77" />
              </Pressable>
            </View>

            <View className="mt-4 gap-2">
              {calendarEntries.map((item) => (
                <View key={item.day} className="rounded-xl border border-[#E2E9F4] bg-white px-4 py-3">
                  <Text className="font-urbanist-semibold text-sm text-[#365EEB]">{item.day}</Text>
                  <Text className="mt-1 font-urbanist text-sm text-[#5E708C]">{item.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

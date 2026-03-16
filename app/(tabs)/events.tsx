import { Ionicons } from '@expo/vector-icons';
import { RefreshControl, ScrollView, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

const EVENTS = [
  { title: 'State Leadership Conference', date: 'March 18', location: 'Convention Center' },
  { title: 'Chapter Officer Meeting', date: 'March 22', location: 'Room B-104' },
  { title: 'Competitive Event Workshop', date: 'March 28', location: 'Innovation Lab' },
];

export default function EventsScreen() {
  const { refreshing, onRefresh } = usePullToRefresh();

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-8 pt-4"
        showsVerticalScrollIndicator={false}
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
        <Text className="text-2xl font-urbanist-extrabold text-slate-900">Upcoming Events</Text>
        <Text className="mt-2 font-urbanist text-base text-[#6B7A99]">
          Stay on top of chapter meetings, workshops, and competitions.
        </Text>

        <View className="mt-6 gap-3">
          {EVENTS.map((event) => (
            <View key={event.title} className="rounded-2xl border border-[#E6ECF5] bg-white px-4 py-4">
              <View className="flex-row items-center justify-between">
                <Text className="flex-1 pr-3 font-urbanist-semibold text-base text-slate-900">{event.title}</Text>
                <View className="rounded-full bg-[#EEF4FF] px-3 py-1">
                  <Text className="font-urbanist-medium text-xs text-[#2563EB]">{event.date}</Text>
                </View>
              </View>
              <View className="mt-3 flex-row items-center">
                <Ionicons name="location-outline" size={16} color="#6B7A99" />
                <Text className="ml-2 font-urbanist text-sm text-[#6B7A99]">{event.location}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

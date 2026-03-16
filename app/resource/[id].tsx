import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { RESOURCE_CARDS } from '@/lib/resourcesData';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

export default function ResourceDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const resource = RESOURCE_CARDS.find((item) => item.id === params.id);
  const { refreshing, onRefresh } = usePullToRefresh();

  if (!resource) {
    return (
      <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
        <View className="flex-1 items-center justify-center px-6">
          <Text className="font-urbanist-bold text-xl text-[#1E2535]">Resource not found</Text>
          <Text className="mt-2 text-center font-urbanist text-sm text-[#6A7892]">
            The resource may have moved or is no longer available.
          </Text>
          <Pressable
            onPress={() => {
              void triggerSelectionHaptic();
              router.back();
            }}
            className="mt-5 rounded-xl bg-[#1D4ED8] px-5 py-3"
          >
            <Text className="font-urbanist-semibold text-sm text-white">Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-16 pt-4"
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
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              void triggerSelectionHaptic();
              router.back();
            }}
            className="h-10 w-10 items-center justify-center rounded-full bg-white border border-[#DEE6F2]"
          >
            <Ionicons name="arrow-back" size={18} color="#1E2535" />
          </Pressable>

          <View className="rounded-full bg-[#E8EEF9] px-3 py-1.5">
            <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#47608A]">
              {resource.category}
            </Text>
          </View>
        </View>

        <View className="mt-5 rounded-2xl border border-[#DFE6F2] bg-white p-5 shadow-sm shadow-black/5">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#E9EEFB]">
            <Ionicons name={resource.icon} size={22} color="#1D4ED8" />
          </View>

          <Text className="mt-4 font-urbanist-extrabold text-3xl leading-9 text-[#1E2535]">{resource.title}</Text>
          <Text className="mt-2 font-urbanist text-base leading-6 text-[#60708C]">{resource.description}</Text>

          <View className="mt-4 flex-row items-center justify-between">
            {resource.badge ? (
              <View
                className={`rounded-md px-2.5 py-1 ${
                  resource.badge.tone === 'green' ? 'bg-[#DDF7E8]' : 'bg-[#DEE8FF]'
                }`}
              >
                <Text
                  className={`font-urbanist-bold text-xs ${
                    resource.badge.tone === 'green' ? 'text-[#1E9D5F]' : 'text-[#2E5DE3]'
                  }`}
                >
                  {resource.badge.label}
                </Text>
              </View>
            ) : (
              <View />
            )}
            <Text className="font-urbanist-medium text-xs text-[#8696B1]">{resource.updatedAt}</Text>
          </View>
        </View>

        <View className="mt-5 rounded-2xl border border-[#DFE6F2] bg-white p-5">
          <Text className="font-urbanist-bold text-lg text-[#1E2535]">Overview</Text>
          <Text className="mt-2 font-urbanist text-sm leading-6 text-[#60708C]">{resource.details}</Text>
        </View>

        <View className="mt-5 rounded-2xl border border-[#DFE6F2] bg-white p-5">
          <Text className="font-urbanist-bold text-lg text-[#1E2535]">What’s Included</Text>
          <View className="mt-3 gap-3">
            {resource.highlights.map((highlight) => (
              <View key={highlight} className="flex-row items-start">
                <View className="mt-1.5 h-2 w-2 rounded-full bg-[#1D4ED8]" />
                <Text className="ml-2.5 flex-1 font-urbanist text-sm leading-6 text-[#566986]">{highlight}</Text>
              </View>
            ))}
          </View>
        </View>

        <Pressable
          onPressIn={() => {
            void triggerSelectionHaptic();
          }}
          className="mt-6 items-center rounded-2xl bg-[#1D4ED8] py-4"
        >
          <Text className="font-urbanist-semibold text-base text-white">Open Resource</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

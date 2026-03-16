import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { CATEGORY_OPTIONS, RESOURCE_CARDS, type ResourceCategory } from '@/lib/resourcesData';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

const QUICK_TEMPLATES = [
  {
    id: 'competitive-project-template',
    name: 'Competitive Project Template',
    file: 'DOCX • 1.2 MB',
    icon: 'document-text-outline' as const,
  },
  {
    id: 'chapter-presentation-deck',
    name: 'Chapter Presentation Deck',
    file: 'PPTX • 4.5 MB',
    icon: 'document-outline' as const,
  },
];

export default function ResourcesScreen() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ResourceCategory>('all');
  const [downloadedTemplates, setDownloadedTemplates] = useState<string[]>([]);
  const { refreshing, onRefresh } = usePullToRefresh();

  const filteredResources = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return RESOURCE_CARDS.filter((card) => {
      const matchesCategory = activeCategory === 'all' || card.category === activeCategory;
      const matchesQuery =
        normalized.length === 0 ||
        card.title.toLowerCase().includes(normalized) ||
        card.description.toLowerCase().includes(normalized);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <ScrollView
        className="flex-1 bg-white"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="bg-white pb-24 pt-4"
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
        <Text className="font-urbanist-extrabold text-4xl text-[#1E2535]">Resources Hub</Text>

        <View className="mt-5 flex-row items-center rounded-2xl border border-[#DCE3F0] bg-white px-4 py-3.5">
          <Ionicons name="search-outline" size={18} color="#90A0BA" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search guides, handbooks, and more..."
            placeholderTextColor="#8A99B3"
            className="ml-3 flex-1 font-urbanist text-base text-[#1E2535]"
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-5"
          contentContainerClassName="gap-3 pr-2"
        >
          {CATEGORY_OPTIONS.map((option) => {
            const isActive = option.id === activeCategory;

            return (
              <Pressable
                key={option.id}
                onPress={() => {
                  if (option.id === activeCategory) {
                    return;
                  }
                  void triggerSelectionHaptic();
                  setActiveCategory(option.id);
                }}
                className={`rounded-full border px-5 py-3 ${
                  isActive ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-[#D7DFEC] bg-[#F6F8FC]'
                }`}
              >
                <Text className={`font-urbanist-semibold text-sm ${isActive ? 'text-white' : 'text-[#4E5F7D]'}`}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mt-6 flex-row flex-wrap justify-between gap-y-4">
          {filteredResources.map((resource) => (
            <View key={resource.id} className="w-[48%] rounded-2xl border border-[#DFE6F2] bg-white px-4 py-4 shadow-sm shadow-black/5">
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#E9EEFB]">
                <Ionicons name={resource.icon} size={22} color="#1D4ED8" />
              </View>

              <Text className="mt-4 font-urbanist-bold text-xl leading-6 text-[#1E2535]">{resource.title}</Text>
              <Text className="mt-2 font-urbanist text-sm leading-5 text-[#647590]">{resource.description}</Text>

              <View className="mt-4 flex-row items-end justify-between">
                {resource.badge ? (
                  <View
                    className={`self-start rounded-md px-2.5 py-1 ${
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

                <Pressable
                  onPress={() => {
                    void triggerSelectionHaptic();
                    router.push(`/resource/${resource.id}`);
                  }}
                  className="h-9 w-9 items-center justify-center rounded-full bg-[#EEF3FD]"
                >
                  <Ionicons name="arrow-forward" size={16} color="#1D4ED8" />
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        {filteredResources.length === 0 ? (
          <View className="mt-5 items-center rounded-2xl border border-[#DFE6F2] bg-white px-5 py-6">
            <Ionicons name="folder-open-outline" size={20} color="#8EA0BE" />
            <Text className="mt-2 font-urbanist-semibold text-base text-[#4E5F7D]">No resources found</Text>
            <Text className="mt-1 text-center font-urbanist text-sm leading-5 text-[#7A8BA7]">
              Try a different keyword or change the filter.
            </Text>
          </View>
        ) : null}

        <View className="mt-10">
          <Text className="font-urbanist-bold text-2xl text-[#1E2535]">Quick Templates</Text>

          <View className="mt-4 overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white">
            {QUICK_TEMPLATES.map((template, index) => {
              const isDownloaded = downloadedTemplates.includes(template.id);

              return (
                <Pressable
                  key={template.id}
                  onPress={() => {
                    void triggerSelectionHaptic();
                    setDownloadedTemplates((previous) =>
                      previous.includes(template.id)
                        ? previous.filter((value) => value !== template.id)
                        : [...previous, template.id]
                    );
                  }}
                  className={`flex-row items-center px-4 py-4 ${index !== QUICK_TEMPLATES.length - 1 ? 'border-b border-[#E7EDF6]' : ''}`}
                >
                  <View className="h-11 w-11 items-center justify-center rounded-full bg-[#E9EEFB]">
                    <Ionicons name={template.icon} size={20} color="#1D4ED8" />
                  </View>

                  <View className="ml-3 flex-1">
                    <Text className="font-urbanist-semibold text-base text-[#1E2535]">{template.name}</Text>
                    <Text className="mt-1 font-urbanist text-sm text-[#7C8BA5]">{template.file}</Text>
                  </View>

                  <View className={`rounded-full px-3 py-1.5 ${isDownloaded ? 'bg-[#E5F7EC]' : 'bg-[#EEF3FD]'}`}>
                    <Ionicons name={isDownloaded ? 'checkmark' : 'download-outline'} size={16} color={isDownloaded ? '#1E9D5F' : '#7E8FAC'} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

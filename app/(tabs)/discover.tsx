import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

type FeedType = 'instagram' | 'twitter';

const STORIES = [
  { id: 'story-1', name: 'RLC Prep', color: '#DCE7FF' },
  { id: 'story-2', name: 'Chapter', color: '#E8F6EE' },
  { id: 'story-3', name: 'Nationals', color: '#FDEFE3' },
  { id: 'story-4', name: 'Tips', color: '#F3EAFF' },
  { id: 'story-5', name: 'Updates', color: '#E8F2FF' },
];

const INSTAGRAM_POSTS = [
  {
    id: 'ig-1',
    author: 'fbla_virginia',
    label: 'Virginia FBLA',
    time: '2h',
    likes: '482',
    comments: '39',
    caption: 'State Leadership Conference prep starts now. Swipe for timeline and judging tips.',
    colors: ['#315DE6', '#2448B4'] as [string, string],
  },
  {
    id: 'ig-2',
    author: 'reston.chapter',
    label: 'Reston High Chapter',
    time: '5h',
    likes: '217',
    comments: '18',
    caption: 'Workshop recap: elevator pitch drills and interview rounds. Great turnout tonight.',
    colors: ['#0F2C6E', '#385BC2'] as [string, string],
  },
];

const TWITTER_POSTS = [
  {
    id: 'tw-1',
    name: 'FBLA Connect',
    handle: '@fblaconnect',
    time: '14m',
    body: 'Mobile App Development just jumped in popularity this week. Want a prep guide? Tap resources in the tab bar.',
    comments: 32,
    reposts: 61,
    likes: 248,
  },
  {
    id: 'tw-2',
    name: 'Virginia FBLA',
    handle: '@VAFBLA',
    time: '39m',
    body: 'Registration reminder: SLC closes in 12 days. Double-check your chapter roster and event entries.',
    comments: 21,
    reposts: 44,
    likes: 190,
  },
  {
    id: 'tw-3',
    name: 'Aiden Brooks',
    handle: '@aiden_builds',
    time: '1h',
    body: 'Anyone else practicing coding & programming with timed rounds this weekend? Looking for a teammate.',
    comments: 15,
    reposts: 17,
    likes: 92,
  },
];

export default function DiscoverScreen() {
  const [activeFeed, setActiveFeed] = useState<FeedType>('instagram');
  const { refreshing, onRefresh } = usePullToRefresh();

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white" loadingIndicatorColor="#1D4ED8">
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
        <Text className="font-urbanist-extrabold text-3xl text-[#1E2535]">Discover</Text>
        <Text className="mt-2 font-urbanist text-base  text-[#6A7892]">
          Switch social views to browse chapter buzz in the style you like.
        </Text>
        <View className="mt-6 rounded-2xl border border-[#E2E9F4] bg-white p-1">
          <View className="flex-row">
            <Pressable
              onPress={() => {
                if (activeFeed === 'instagram') {
                  return;
                }
                void triggerSelectionHaptic();
                setActiveFeed('instagram');
              }}
              className={`flex-1 items-center rounded-xl py-2.5 ${activeFeed === 'instagram' ? 'bg-white' : ''}`}
            >
              <Text
                className={`font-urbanist-semibold text-sm ${
                  activeFeed === 'instagram' ? 'text-[#1E2535]' : 'text-[#6A7892]'
                }`}
              >
                Instagram
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (activeFeed === 'twitter') {
                  return;
                }
                void triggerSelectionHaptic();
                setActiveFeed('twitter');
              }}
              className={`flex-1 items-center rounded-xl py-2.5 ${activeFeed === 'twitter' ? 'bg-white' : ''}`}
            >
              <Text
                className={`font-urbanist-semibold text-sm ${
                  activeFeed === 'twitter' ? 'text-[#1E2535]' : 'text-[#6A7892]'
                }`}
              >
                Twitter
              </Text>
            </Pressable>
          </View>
        </View>

        <View key={activeFeed} className="mt-5">
          {activeFeed === 'instagram' ? <InstagramFeed /> : <TwitterFeed />}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function InstagramFeed() {
  const [likedPosts, setLikedPosts] = useState<string[]>([]);

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="pr-2">
        <View className="flex-row gap-3">
          {STORIES.map((story) => (
            <Pressable
              key={story.id}
              onPressIn={() => {
                void triggerSelectionHaptic();
              }}
              className="items-center"
            >
              <View className="h-16 w-16 items-center justify-center rounded-full border border-[#CFD9EA] bg-white p-0.5">
                <View
                  className="h-full w-full items-center justify-center rounded-full"
                  style={{ backgroundColor: story.color }}
                >
                  <Ionicons name="sparkles-outline" size={18} color="#315DE6" />
                </View>
              </View>
              <Text className="mt-1.5 font-urbanist-medium text-xs text-[#5E6F8C]">{story.name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View className="mt-5 gap-4">
        {INSTAGRAM_POSTS.map((post) => {
          const isLiked = likedPosts.includes(post.id);

          return (
            <View key={post.id} className="overflow-hidden rounded-2xl border border-[#E2E9F4] bg-white shadow-sm shadow-black/5">
              <View className="flex-row items-center justify-between px-4 pt-4">
                <View className="flex-row items-center">
                  <View className="h-9 w-9 items-center justify-center rounded-full bg-[#E7EEFF]">
                    <Text className="font-urbanist-bold text-xs text-[#2D53D6]">
                      {post.label
                        .split(' ')
                        .map((segment) => segment[0])
                        .join('')
                        .slice(0, 2)}
                    </Text>
                  </View>
                  <View className="ml-2.5">
                    <Text className="font-urbanist-semibold text-sm text-[#1E2535]">{post.author}</Text>
                    <Text className="font-urbanist text-xs text-[#7A8AA6]">{post.time}</Text>
                  </View>
                </View>
                <Ionicons name="ellipsis-horizontal" size={16} color="#93A0BA" />
              </View>

              <LinearGradient colors={post.colors} className="mt-3 h-44 w-full px-4 py-4">
                <View className="rounded-full bg-white/20 px-3 py-1 self-start">
                  <Text className="font-urbanist-semibold text-xs text-white">FBLA CONNECT</Text>
                </View>
                <Text className="mt-3 font-urbanist-extrabold text-2xl leading-8 text-white">{post.label}</Text>
              </LinearGradient>

              <View className="px-4 pb-4 pt-3">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-4">
                    <Pressable
                      onPress={() => {
                        void triggerSelectionHaptic();
                        setLikedPosts((previous) =>
                          previous.includes(post.id)
                            ? previous.filter((value) => value !== post.id)
                            : [...previous, post.id]
                        );
                      }}
                    >
                      <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={20} color={isLiked ? '#EF4444' : '#1E2535'} />
                    </Pressable>
                    <Pressable
                      onPressIn={() => {
                        void triggerSelectionHaptic();
                      }}
                    >
                      <Ionicons name="chatbubble-outline" size={20} color="#1E2535" />
                    </Pressable>
                    <Pressable
                      onPressIn={() => {
                        void triggerSelectionHaptic();
                      }}
                    >
                      <Ionicons name="paper-plane-outline" size={20} color="#1E2535" />
                    </Pressable>
                  </View>
                  <Pressable
                    onPressIn={() => {
                      void triggerSelectionHaptic();
                    }}
                  >
                    <Ionicons name="bookmark-outline" size={20} color="#1E2535" />
                  </Pressable>
                </View>
                <Text className="mt-2 font-urbanist-semibold text-sm text-[#1E2535]">
                  {post.likes} likes · {post.comments} comments
                </Text>
                <Text className="mt-1 font-urbanist text-sm leading-5 text-[#5E6F8C]">{post.caption}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function TwitterFeed() {
  const [followedHandles, setFollowedHandles] = useState<string[]>([]);

  return (
    <View className="gap-3">
      {TWITTER_POSTS.map((post) => {
        const isFollowing = followedHandles.includes(post.handle);

        return (
          <View key={post.id} className="rounded-2xl border border-[#E2E9F4] bg-white p-4 shadow-sm shadow-black/5">
            <View className="flex-row">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-[#E8EEFC]">
                <Text className="font-urbanist-bold text-sm text-[#315DE6]">
                  {post.name
                    .split(' ')
                    .map((segment) => segment[0])
                    .join('')
                    .slice(0, 2)}
                </Text>
              </View>

              <View className="ml-3 flex-1">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Text className="font-urbanist-bold text-sm text-[#1E2535]">{post.name}</Text>
                    <Text className="ml-2 font-urbanist text-xs text-[#7A8AA6]">
                      {post.handle} · {post.time}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      void triggerSelectionHaptic();
                      setFollowedHandles((previous) =>
                        previous.includes(post.handle)
                          ? previous.filter((value) => value !== post.handle)
                          : [...previous, post.handle]
                      );
                    }}
                    className={`rounded-full px-3 py-1.5 ${isFollowing ? 'bg-[#E8EEF9]' : 'bg-[#1D4ED8]'}`}
                  >
                    <Text className={`font-urbanist-semibold text-xs ${isFollowing ? 'text-[#4B5A77]' : 'text-white'}`}>
                      {isFollowing ? 'Following' : 'Follow'}
                    </Text>
                  </Pressable>
                </View>

                <Text className="mt-2 font-urbanist text-sm leading-6 text-[#455672]">{post.body}</Text>

                <View className="mt-3 flex-row items-center gap-6">
                  <Pressable
                    onPressIn={() => {
                      void triggerSelectionHaptic();
                    }}
                    className="flex-row items-center"
                  >
                    <Ionicons name="chatbubble-outline" size={15} color="#6F809D" />
                    <Text className="ml-1.5 font-urbanist-medium text-xs text-[#6F809D]">{post.comments}</Text>
                  </Pressable>
                  <Pressable
                    onPressIn={() => {
                      void triggerSelectionHaptic();
                    }}
                    className="flex-row items-center"
                  >
                    <Ionicons name="repeat" size={15} color="#6F809D" />
                    <Text className="ml-1.5 font-urbanist-medium text-xs text-[#6F809D]">{post.reposts}</Text>
                  </Pressable>
                  <Pressable
                    onPressIn={() => {
                      void triggerSelectionHaptic();
                    }}
                    className="flex-row items-center"
                  >
                    <Ionicons name="heart-outline" size={15} color="#6F809D" />
                    <Text className="ml-1.5 font-urbanist-medium text-xs text-[#6F809D]">{post.likes}</Text>
                  </Pressable>
                  <Pressable
                    onPressIn={() => {
                      void triggerSelectionHaptic();
                    }}
                  >
                    <Ionicons name="share-social-outline" size={15} color="#6F809D" />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

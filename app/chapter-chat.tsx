import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

type ChapterView = 'announcements' | 'chat';

type Announcement = {
  id: string;
  title: string;
  detail: string;
  time: string;
  postedBy: string;
};

type GroupMessage = {
  id: string;
  sender: string;
  body: string;
  time: string;
  mine?: boolean;
};

const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'announcement-1',
    title: 'Advisor Bulletin: Weekly Meeting',
    detail: 'Thursday meeting starts at 3:30 PM in Room 304. Bring your event prep checklist.',
    time: '2h ago',
    postedBy: 'Advisor Patel',
  },
  {
    id: 'announcement-2',
    title: 'SLC Registration Deadline',
    detail: 'Final chapter roster and payments are due Friday by 5:00 PM.',
    time: 'Yesterday',
    postedBy: 'Chapter Advisor Team',
  },
  {
    id: 'announcement-3',
    title: 'Workshop Signup Open',
    detail: 'Interview skills and presentation rehearsal sessions are now available to book.',
    time: '2d ago',
    postedBy: 'Officer Council',
  },
];

const GROUP_MESSAGES: GroupMessage[] = [
  {
    id: 'group-msg-1',
    sender: 'Advisor Patel',
    body: 'Great work at this week’s prep session. Please review the updated rubric.',
    time: '9:10 AM',
  },
  {
    id: 'group-msg-2',
    sender: 'Emma Carter',
    body: 'I posted a shared notes doc in Resources for everyone.',
    time: '9:14 AM',
  },
  {
    id: 'group-msg-3',
    sender: 'You',
    body: 'Thanks! I will add my practice script this afternoon.',
    time: '9:16 AM',
    mine: true,
  },
];

export default function ChapterChatScreen() {
  const params = useLocalSearchParams<{ view?: string }>();
  const initialView: ChapterView = params.view === 'announcements' ? 'announcements' : 'chat';
  const [activeView, setActiveView] = useState<ChapterView>(initialView);
  const [draft, setDraft] = useState('');
  const { refreshing, onRefresh } = usePullToRefresh();

  const headerSubtitle = useMemo(() => {
    return activeView === 'announcements'
      ? 'Advisor updates for your chapter'
      : 'Group chat with members and advisors';
  }, [activeView]);

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <View className="flex-1 pt-2">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => {
              void triggerSelectionHaptic();
              router.back();
            }}
            className="h-10 w-10 items-center justify-center rounded-full border border-[#DFE6F2] bg-white"
          >
            <Ionicons name="arrow-back" size={18} color="#1E2535" />
          </Pressable>

          <View className="ml-3 flex-1">
            <Text className="font-urbanist-bold text-xl text-[#1E2535]">My Chapter</Text>
            <Text className="font-urbanist text-xs text-[#6A7892]">{headerSubtitle}</Text>
          </View>
        </View>

        <View className="mt-5 rounded-2xl bg-[#EFF3FB] p-1">
          <View className="flex-row">
            <Pressable
              onPress={() => {
                if (activeView === 'announcements') {
                  return;
                }
                void triggerSelectionHaptic();
                setActiveView('announcements');
              }}
              className={`flex-1 items-center rounded-xl py-2.5 ${activeView === 'announcements' ? 'bg-white' : ''}`}
            >
              <Text
                className={`font-urbanist-semibold text-sm ${
                  activeView === 'announcements' ? 'text-[#1E2535]' : 'text-[#6A7892]'
                }`}
              >
                Announcements
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                if (activeView === 'chat') {
                  return;
                }
                void triggerSelectionHaptic();
                setActiveView('chat');
              }}
              className={`flex-1 items-center rounded-xl py-2.5 ${activeView === 'chat' ? 'bg-white' : ''}`}
            >
              <Text
                className={`font-urbanist-semibold text-sm ${
                  activeView === 'chat' ? 'text-[#1E2535]' : 'text-[#6A7892]'
                }`}
              >
                Group Chat
              </Text>
            </Pressable>
          </View>
        </View>

        {activeView === 'announcements' ? (
          <ScrollView
            className="mt-4 flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-3 pb-6"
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
            {ANNOUNCEMENTS.map((announcement) => (
              <View key={announcement.id} className="rounded-2xl border border-[#DFE6F2] bg-white p-4">
                <View className="flex-row items-center justify-between">
                  <View className="rounded-full bg-[#E8EEFC] px-2.5 py-1">
                    <Text className="font-urbanist-semibold text-xs text-[#365EEB]">ADVISOR</Text>
                  </View>
                  <Text className="font-urbanist text-xs text-[#8A9BB8]">{announcement.time}</Text>
                </View>
                <Text className="mt-2 font-urbanist-bold text-base text-[#1E2535]">{announcement.title}</Text>
                <Text className="mt-1 font-urbanist text-sm leading-6 text-[#5F7190]">{announcement.detail}</Text>
                <Text className="mt-2 font-urbanist-medium text-xs text-[#8A9BB8]">Posted by {announcement.postedBy}</Text>
              </View>
            ))}
          </ScrollView>
        ) : (
          <View className="mt-4 flex-1">
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerClassName="gap-3 pb-5"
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
              {GROUP_MESSAGES.map((message) => (
                <View key={message.id} className={`max-w-[86%] rounded-2xl px-3.5 py-3 ${message.mine ? 'self-end bg-[#1D4ED8]' : 'self-start bg-[#F3F6FB]'}`}>
                  {!message.mine ? (
                    <Text className="font-urbanist-semibold text-xs text-[#365EEB]">{message.sender}</Text>
                  ) : null}
                  <Text className={`mt-1 font-urbanist text-sm leading-5 ${message.mine ? 'text-white' : 'text-[#41526D]'}`}>
                    {message.body}
                  </Text>
                  <Text className={`mt-1 font-urbanist text-[11px] ${message.mine ? 'text-white/80' : 'text-[#8A9BB8]'}`}>
                    {message.time}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <View className="mb-2 flex-row items-center rounded-2xl border border-[#DFE6F2] bg-[#F7FAFF] px-3 py-2">
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Message your chapter..."
                placeholderTextColor="#8A9BB8"
                className="flex-1 font-urbanist text-sm text-[#1E2535]"
              />
              <Pressable
                onPress={() => {
                  void triggerSelectionHaptic();
                  setDraft('');
                }}
                className="h-9 w-9 items-center justify-center rounded-full bg-[#1D4ED8]"
              >
                <Ionicons name="send" size={15} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

type ChatMessage = {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
};

export default function DirectMessageScreen() {
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    chapter?: string;
    role?: string;
    initials?: string;
    avatarColor?: string;
  }>();
  const [draft, setDraft] = useState('');
  const { refreshing, onRefresh } = usePullToRefresh();

  const memberName = params.name ?? 'Member';
  const memberChapter = params.chapter ?? 'FBLA Chapter';
  const memberRole = params.role ?? 'Member';
  const memberInitials = params.initials ?? memberName.slice(0, 2).toUpperCase();
  const avatarColor = params.avatarColor ?? '#E7EEFF';

  const messages = useMemo<ChatMessage[]>(
    () => [
      {
        id: 'chat-1',
        sender: 'them',
        text: `Hey! Are you joining the ${memberChapter} prep session today?`,
        time: '9:20 AM',
      },
      {
        id: 'chat-2',
        sender: 'me',
        text: 'Yes, I’ll be there. I’m bringing my pitch deck too.',
        time: '9:23 AM',
      },
      {
        id: 'chat-3',
        sender: 'them',
        text: 'Great. Let’s review our role-play rubric before we start.',
        time: '9:24 AM',
      },
    ],
    [memberChapter]
  );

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

          <View className="ml-3 h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: avatarColor }}>
            <Text className="font-urbanist-bold text-xs text-[#315DE6]">{memberInitials}</Text>
          </View>

          <View className="ml-2.5 flex-1">
            <Text className="font-urbanist-bold text-base text-[#1E2535]">{memberName}</Text>
            <Text className="font-urbanist text-xs text-[#6A7892]">
              {memberRole} • {memberChapter}
            </Text>
          </View>

          <Pressable
            onPressIn={() => {
              void triggerSelectionHaptic();
            }}
            className="h-10 w-10 items-center justify-center rounded-full bg-[#EEF3FD]"
          >
            <Ionicons name="call-outline" size={18} color="#365EEB" />
          </Pressable>
        </View>

        <ScrollView
          className="mt-5 flex-1"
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
          {messages.map((message) => (
            <View key={message.id} className={`max-w-[82%] rounded-2xl px-3.5 py-3 ${message.sender === 'me' ? 'self-end bg-[#1D4ED8]' : 'self-start bg-[#F3F6FB]'}`}>
              <Text className={`font-urbanist text-sm leading-5 ${message.sender === 'me' ? 'text-white' : 'text-[#41526D]'}`}>
                {message.text}
              </Text>
              <Text className={`mt-1 font-urbanist text-[11px] ${message.sender === 'me' ? 'text-white/80' : 'text-[#8A9BB8]'}`}>
                {message.time}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View className="mb-2 flex-row items-center rounded-2xl border border-[#DFE6F2] bg-[#F7FAFF] px-3 py-2">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Type a message..."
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
    </ScreenContainer>
  );
}

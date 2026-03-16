import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';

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

const EVENT_CALENDAR = [
  { day: 'Tue, Mar 18', label: 'Opening Session + Networking' },
  { day: 'Wed, Mar 19', label: 'Competition Round 1' },
  { day: 'Thu, Mar 20', label: 'Workshops + Finals' },
  { day: 'Fri, Mar 21', label: 'Awards + Closing Ceremony' },
];

export default function HomeScreen() {
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [followingEvent, setFollowingEvent] = useState(false);

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">   
    </ScreenContainer>
  );
}

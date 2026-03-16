import { useUser } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { Banner } from '@/components/Banner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TextField } from '@/components/TextField';
import { triggerSelectionHaptic, triggerSuccessHaptic, triggerWarningHaptic } from '@/lib/haptics';
import { upsertMemberProfile } from '@/lib/supabaseProfiles';
import { isSupabaseConfigured } from '@/lib/supabase';
import { usePullToRefresh } from '@/lib/usePullToRefresh';
import { useAuth } from '@/store/AuthContext';

type ProfileTab = 'registered' | 'info' | 'achievements';

const REGISTERED_EVENTS = [
  {
    id: 'business-law',
    title: 'Business Law',
    subtitle: 'SLC Virginia • April 12–14',
    status: 'QUALIFIED',
    statusTone: 'success' as const,
    icon: 'hammer-outline' as const,
  },
  {
    id: 'digital-animation',
    title: 'Digital Animation',
    subtitle: 'RLC Region 4 • Dec 08',
    status: 'REGISTERED',
    statusTone: 'info' as const,
    icon: 'aperture-outline' as const,
  },
];

const ACHIEVEMENTS = [
  { id: 'a-1', title: 'BAA Contributor', value: '84 Points', icon: 'ribbon-outline' as const },
  { id: 'a-2', title: 'Competition Streak', value: '12 Events', icon: 'trophy-outline' as const },
];

const getStatusPalette = (tone: 'success' | 'info') => {
  return tone === 'success'
    ? { bg: '#D6F3E2', text: '#0D8A4E' }
    : { bg: '#E2EAFF', text: '#274ED9' };
};

export default function ProfileScreen() {
  const { user: clerkUser } = useUser();
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>('registered');
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editingName, setEditingName] = useState('');
  const [editingLocalChapter, setEditingLocalChapter] = useState('');
  const [editingStateAssociation, setEditingStateAssociation] = useState('');
  const [editingRole, setEditingRole] = useState('');
  const [editingGraduationYear, setEditingGraduationYear] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const { refreshing, onRefresh } = usePullToRefresh();
  const profileImageUrl = clerkUser?.imageUrl ?? null;

  const displayName = user?.name?.trim() ? user.name : 'Jordan Smith';
  const schoolName = user?.localChapter?.trim() ? user.localChapter : 'Reston High School';
  const chapterName = user?.stateAssociation?.trim() ? `${user.stateAssociation} Chapter` : 'Virginia Chapter';

  const openEditProfileModal = (): void => {
    setEditingName(user?.name ?? '');
    setEditingLocalChapter(user?.localChapter ?? '');
    setEditingStateAssociation(user?.stateAssociation ?? '');
    setEditingRole(user?.role ?? '');
    setEditingGraduationYear(user?.graduationYear ?? '');
    setEditError(null);
    setEditModalVisible(true);
    void triggerSelectionHaptic();
  };

  const closeEditProfileModal = (): void => {
    if (savingProfile) {
      return;
    }

    setEditModalVisible(false);
    setEditError(null);
  };

  const handleSaveProfile = async (): Promise<void> => {
    const nextName = editingName.trim();
    const nextLocalChapter = editingLocalChapter.trim();
    const nextStateAssociation = editingStateAssociation.trim();
    const nextRole = editingRole.trim();
    const nextGraduationYear = editingGraduationYear.replace(/[^0-9]/g, '').slice(0, 4);

    if (!nextName || !nextLocalChapter || !nextStateAssociation) {
      setEditError('Name, chapter, and state association are required.');
      await triggerWarningHaptic();
      return;
    }

    setSavingProfile(true);
    setEditError(null);

    try {
      await updateProfile({
        name: nextName,
        localChapter: nextLocalChapter,
        stateAssociation: nextStateAssociation,
        role: nextRole,
        graduationYear: nextGraduationYear,
      });

      if (isSupabaseConfigured && user?.id && user?.email) {
        await upsertMemberProfile({
          clerkUserId: user.id,
          email: user.email,
          profile: {
            name: nextName,
            localChapter: nextLocalChapter,
            stateAssociation: nextStateAssociation,
            role: nextRole,
            graduationYear: nextGraduationYear,
            interests: user.interests ?? [],
          },
        });
      }

      setEditModalVisible(false);
      await triggerSuccessHaptic();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Unable to update profile right now.');
      await triggerWarningHaptic();
    } finally {
      setSavingProfile(false);
    }
  };

  const renderTabButton = (tab: ProfileTab, label: string) => {
    const active = activeTab === tab;

    return (
      <Pressable
        onPress={() => {
          void triggerSelectionHaptic();
          setActiveTab(tab);
        }}
        className="flex-1 items-center pb-2"
      >
        <Text className={`font-urbanist-semibold text-base ${active ? 'text-[#1F39D6]' : 'text-[#8A98B2]'}`}>{label}</Text>
        <View className={`mt-2.5 h-1 w-full rounded-full ${active ? 'bg-[#1F39D6]' : 'bg-transparent'}`} />
      </Pressable>
    );
  };

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-24 pt-2"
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
          <Text className="font-urbanist-extrabold text-2xl text-[#121A2F]">Profile</Text>
          <View className="flex-row gap-2">
            <Pressable
              onPressIn={() => {
                void triggerSelectionHaptic();
              }}
              className="h-10 w-10 items-center justify-center rounded-full bg-[#EEF3FF]"
            >
              <Ionicons name="qr-code-outline" size={18} color="#1F39D6" />
            </Pressable>
            <Pressable
              onPressIn={() => {
                void triggerSelectionHaptic();
              }}
              className="h-10 w-10 items-center justify-center rounded-full bg-[#EEF3FF]"
            >
              <Ionicons name="settings" size={18} color="#1F39D6" />
            </Pressable>
          </View>
        </View>

        <View className="mt-4 h-px bg-[#DDE3EE]" />

        <View className="mt-4 flex-row">
          <View className="relative">
            <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-full border-[3px] border-[#2E62E8] bg-[#F6D8C6]">
              {profileImageUrl ? (
                <Image source={{ uri: profileImageUrl }} resizeMode="cover" className="h-full w-full" />
              ) : (
                <Ionicons name="person" size={28} color="#24344E" />
              )}
            </View>
            <Pressable
              onPress={openEditProfileModal}
              className="absolute -bottom-1 -right-1 h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#1F39D6]"
            >
              <Ionicons name="pencil" size={12} color="#FFFFFF" />
            </Pressable>
          </View>

          <View className="ml-4 flex-1">
            <Text className="font-urbanist-extrabold text-2xl text-[#121A2F]">{displayName}</Text>
            <View className="mt-1 flex-row items-center">
              <Ionicons name="school-outline" size={14} color="#1F39D6" />
              <Text className="ml-1.5 font-urbanist-semibold text-base text-[#1F39D6]">{schoolName}</Text>
            </View>
            <View className="mt-1 flex-row items-center">
              <Ionicons name="location-outline" size={14} color="#73839F" />
              <Text className="ml-1.5 font-urbanist text-sm text-[#73839F]">{chapterName}</Text>
            </View>
          </View>
        </View>

        <Text className="mt-3 font-urbanist text-base leading-6 text-[#4E5D76]">
          FBLA Chapter President | Aspiring Business Leader | 2025 National Qualifier in Business Law.
        </Text>

        <View className="mt-4 rounded-2xl border border-[#E2E8F2] bg-white px-2 py-3">
          <View className="flex-row">
            <View className="flex-1 items-center">
              <Text className="font-urbanist-extrabold text-2xl text-[#1F39D6]">12</Text>
              <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#98A5BC]">Events</Text>
            </View>
            <View className="w-px bg-[#E6ECF5]" />
            <View className="flex-1 items-center">
              <Text className="font-urbanist-extrabold text-2xl text-[#1F39D6]">5</Text>
              <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#98A5BC]">Certifications</Text>
            </View>
            <View className="w-px bg-[#E6ECF5]" />
            <View className="flex-1 items-center">
              <Text className="font-urbanist-extrabold text-2xl text-[#1F39D6]">84</Text>
              <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#98A5BC]">BAA Points</Text>
            </View>
          </View>
        </View>

        <View className="mt-3 flex-row gap-3">
          <Pressable
            onPress={openEditProfileModal}
            className="flex-1 items-center justify-center rounded-2xl bg-[#1F39D6] py-2.5"
          >
            <Text className="font-urbanist-bold text-sm text-white">Edit Profile</Text>
          </Pressable>
          <Pressable
            onPressIn={() => {
              void triggerSelectionHaptic();
            }}
            className="flex-1 items-center justify-center rounded-2xl bg-[#DDE3F7] py-2.5"
          >
            <Text className="font-urbanist-bold text-sm text-[#1F39D6]">View Digital ID</Text>
          </Pressable>
        </View>

        <View className="mt-5 flex-row border-b border-[#DDE3EE]">
          {renderTabButton('registered', 'Registered Events')}
          {renderTabButton('info', 'Info')}
          {renderTabButton('achievements', 'Achievements')}
        </View>

        {activeTab === 'registered' ? (
          <>
            <View className="mt-5 flex-row items-center justify-between">
              <Text className="font-urbanist-bold text-sm uppercase tracking-[1px] text-[#2A3448]">2025-2026 Season</Text>
              <Pressable
                onPressIn={() => {
                  void triggerSelectionHaptic();
                }}
              >
                <Text className="font-urbanist-bold text-base text-[#1F39D6]">Add Event</Text>
              </Pressable>
            </View>

            <View className="mt-3 gap-3">
              {REGISTERED_EVENTS.map((event) => {
                const palette = getStatusPalette(event.statusTone);

                return (
                  <View key={event.id} className="rounded-2xl border border-[#E2E8F2] bg-white px-4 py-4">
                    <View className="flex-row items-center">
                      <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#E6EBF8]">
                        <Ionicons name={event.icon} size={18} color="#1F39D6" />
                      </View>
                      <View className="ml-3 flex-1">
                        <Text className="font-urbanist-bold text-lg text-[#1B2438]">{event.title}</Text>
                        <Text className="mt-1 font-urbanist text-sm text-[#6E7D97]">{event.subtitle}</Text>
                      </View>
                      <View className="rounded-full px-3 py-1" style={{ backgroundColor: palette.bg }}>
                        <Text className="font-urbanist-bold text-xs" style={{ color: palette.text }}>
                          {event.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        {(activeTab === 'registered' || activeTab === 'info') ? (
          <View className="mt-7">
            <Text className="font-urbanist-bold text-sm uppercase tracking-[1px] text-[#2A3448]">Membership Details</Text>
            <View className="mt-3 overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white">
              <View className="border-b border-[#E6ECF5] px-4 py-4">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#9AA8BF]">Member ID</Text>
                <View className="mt-1 flex-row items-center justify-between">
                  <Text className="font-urbanist-bold text-lg text-[#1B2438]">#2025-0048291</Text>
                  <Ionicons name="copy-outline" size={18} color="#B0BED2" />
                </View>
              </View>

              <View className="border-b border-[#E6ECF5] px-4 py-4">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#9AA8BF]">Division</Text>
                <View className="mt-1 flex-row items-center justify-between">
                  <Text className="font-urbanist-bold text-lg text-[#1B2438]">High School</Text>
                  <Ionicons name="chevron-forward" size={18} color="#B0BED2" />
                </View>
              </View>

              <View className="px-4 py-4">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#9AA8BF]">Member Since</Text>
                <Text className="mt-1 font-urbanist-bold text-lg text-[#1B2438]">August 2023</Text>
              </View>
            </View>
          </View>
        ) : null}

        {activeTab === 'achievements' ? (
          <View className="mt-6 gap-3">
            {ACHIEVEMENTS.map((achievement) => (
              <View key={achievement.id} className="rounded-2xl border border-[#E2E8F2] bg-white px-4 py-4">
                <View className="flex-row items-center">
                  <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1FF]">
                    <Ionicons name={achievement.icon} size={20} color="#1F39D6" />
                  </View>
                  <View className="ml-3">
                    <Text className="font-urbanist-bold text-lg text-[#1B2438]">{achievement.title}</Text>
                    <Text className="mt-1 font-urbanist text-sm text-[#6E7D97]">{achievement.value}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={isEditModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeEditProfileModal}
      >
        <View className="flex-1 justify-end bg-black/30">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View className="max-h-[90%] rounded-t-3xl bg-white px-6 pb-7 pt-5">
              <View className="mb-4 flex-row items-center justify-between">
                <Text className="font-urbanist-extrabold text-2xl text-[#121A2F]">Edit Profile</Text>
                <Pressable
                  onPress={closeEditProfileModal}
                  className="h-9 w-9 items-center justify-center rounded-full bg-[#EEF3FF]"
                >
                  <Ionicons name="close" size={20} color="#1F39D6" />
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerClassName="pb-4"
              >
                {editError ? <Banner tone="error" message={editError} /> : null}

                <View className="mt-4 gap-4">
                  <TextField
                    label="Full name"
                    value={editingName}
                    onChangeText={setEditingName}
                    placeholder="Your name"
                    autoCapitalize="words"
                  />
                  <TextField
                    label="Local chapter"
                    value={editingLocalChapter}
                    onChangeText={setEditingLocalChapter}
                    placeholder="Reston High School"
                    autoCapitalize="words"
                  />
                  <TextField
                    label="State association"
                    value={editingStateAssociation}
                    onChangeText={setEditingStateAssociation}
                    placeholder="Virginia FBLA"
                    autoCapitalize="words"
                  />
                  <TextField
                    label="Role"
                    value={editingRole}
                    onChangeText={setEditingRole}
                    placeholder="Member"
                    autoCapitalize="words"
                  />
                  <TextField
                    label="Graduation year"
                    value={editingGraduationYear}
                    onChangeText={(value) => setEditingGraduationYear(value.replace(/[^0-9]/g, '').slice(0, 4))}
                    placeholder="2027"
                    keyboardType="number-pad"
                  />
                </View>
              </ScrollView>

              <View className="mt-4 flex-row gap-3">
                <PrimaryButton
                  label="Cancel"
                  variant="secondary"
                  onPress={closeEditProfileModal}
                  className="flex-1"
                  fullWidth={false}
                />
                <PrimaryButton
                  label="Save"
                  onPress={handleSaveProfile}
                  loading={savingProfile}
                  disabled={savingProfile}
                  className="flex-1"
                  fullWidth={false}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressSegments } from '@/components/ProgressSegments';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TextField } from '@/components/TextField';
import { Banner } from '@/components/Banner';
import {
  CHAPTERS_BY_STATE,
  INTEREST_OPTIONS,
  ONBOARDING_STEP_COUNT,
  ROLE_OPTIONS,
  STATE_ASSOCIATIONS,
} from '@/lib/constants';
import { upsertMemberProfile } from '@/lib/supabaseProfiles';
import { triggerSelectionHaptic, triggerSuccessHaptic, triggerWarningHaptic } from '@/lib/haptics';
import { chapterSelectionSchema, detailsSchema, interestsSchema } from '@/lib/validation';
import { useAuth } from '@/store/AuthContext';

const STEP_TITLE: string[] = ['Find your chapter', 'Confirm your details', 'Choose your interests', 'You\'re all set'];
const STEP_DESCRIPTION: string[] = [
  'Select your state and school to connect with your local FBLA chapter.',
  'Add a few details so your profile is ready when you land in the app.',
  'Pick what you care about most so your feed feels relevant.',
  'Review your profile details before entering the main app.',
];

const normalizeStateValue = (value: string): string => value.replace(/\s+FBLA$/i, '').trim();

const getDefaultChaptersForState = (state: string): string[] => {
  if (!state) {
    return [];
  }

  return [
    `${state} Central High FBLA`,
    `${state} North Academy FBLA`,
    `${state} South Technical FBLA`,
  ];
};

export default function OnboardingScreen() {
  const { user, updateProfile, setOnboardingComplete } = useAuth();

  const [stepIndex, setStepIndex] = useState(0);
  const [stateAssociation, setStateAssociation] = useState(normalizeStateValue(user?.stateAssociation ?? ''));
  const [localChapter, setLocalChapter] = useState(user?.localChapter ?? '');
  const [name, setName] = useState(user?.name ?? '');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear ?? '');
  const [role, setRole] = useState(user?.role ?? '');
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);

  const [showStateModal, setShowStateModal] = useState(false);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [stateQuery, setStateQuery] = useState('');
  const [chapterQuery, setChapterQuery] = useState('');

  const [stateError, setStateError] = useState<string | null>(null);
  const [chapterError, setChapterError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [interestsError, setInterestsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const stepOpacity = useRef(new Animated.Value(0)).current;
  const stepTranslateX = useRef(new Animated.Value(16)).current;

  const stepAnimatedStyle = {
    opacity: stepOpacity,
    transform: [{ translateX: stepTranslateX }],
  };

  const runStepTransition = () => {
    stepOpacity.setValue(0);
    stepTranslateX.setValue(16);

    Animated.parallel([
      Animated.timing(stepOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(stepTranslateX, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    runStepTransition();
  }, [stepIndex]);

  const filteredStateOptions = useMemo(() => {
    if (!stateQuery.trim()) {
      return STATE_ASSOCIATIONS;
    }

    const query = stateQuery.trim().toLowerCase();
    return STATE_ASSOCIATIONS.filter((state) => state.toLowerCase().includes(query));
  }, [stateQuery]);

  const availableChapters = useMemo(() => {
    const chapters = stateAssociation
      ? CHAPTERS_BY_STATE[stateAssociation] ?? getDefaultChaptersForState(stateAssociation)
      : [];

    if (!chapterQuery.trim()) {
      return chapters;
    }

    const query = chapterQuery.trim().toLowerCase();
    return chapters.filter((chapter) => chapter.toLowerCase().includes(query));
  }, [stateAssociation, chapterQuery]);

  const clearCurrentStepErrors = () => {
    setStateError(null);
    setChapterError(null);
    setDetailsError(null);
    setInterestsError(null);
    setSubmitError(null);
  };

  const handleBack = async (): Promise<void> => {
    if (stepIndex === 0) {
      router.replace('/');
      return;
    }

    setStepIndex((current) => Math.max(0, current - 1));
    await triggerSelectionHaptic();
  };

  const handleNext = async (): Promise<void> => {
    clearCurrentStepErrors();

    if (stepIndex === 0) {
      const parsed = chapterSelectionSchema.safeParse({ stateAssociation, localChapter });

      if (!parsed.success) {
        parsed.error.issues.forEach((issue) => {
          if (issue.path[0] === 'stateAssociation') {
            setStateError(issue.message);
          }

          if (issue.path[0] === 'localChapter') {
            setChapterError(issue.message);
          }
        });

        await triggerWarningHaptic();
        return;
      }

      await triggerSuccessHaptic();
      setStepIndex(1);
      return;
    }

    if (stepIndex === 1) {
      const parsed = detailsSchema.safeParse({ graduationYear, role });

      if (!name.trim()) {
        setDetailsError('Enter your full name to continue.');
        await triggerWarningHaptic();
        return;
      }

      if (!parsed.success) {
        setDetailsError(parsed.error.issues[0]?.message ?? 'Complete your details to continue.');
        await triggerWarningHaptic();
        return;
      }

      await triggerSuccessHaptic();
      setStepIndex(2);
      return;
    }

    if (stepIndex === 2) {
      const parsed = interestsSchema.safeParse({ interests });

      if (!parsed.success) {
        setInterestsError(parsed.error.issues[0]?.message ?? 'Choose at least one interest.');
        await triggerWarningHaptic();
        return;
      }

      await triggerSuccessHaptic();
      setStepIndex(3);
      return;
    }

    if (!user?.id || !user?.email) {
      setSubmitError('Your user session is missing required account details. Please sign in again.');
      await triggerWarningHaptic();
      return;
    }

    const nextProfile = {
      name: name.trim(),
      stateAssociation,
      localChapter,
      graduationYear,
      role,
      interests,
    };

    setSubmitting(true);

    try {
      await updateProfile(nextProfile);
      await upsertMemberProfile({
        clerkUserId: user.id,
        email: user.email,
        profile: nextProfile,
      });
      await setOnboardingComplete(true);
      await triggerSuccessHaptic();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save your profile right now.');
      await triggerWarningHaptic();
    } finally {
      setSubmitting(false);
    }
  };

  const toggleInterest = async (value: string): Promise<void> => {
    setInterests((current) => {
      if (current.includes(value)) {
        return current.filter((interest) => interest !== value);
      }

      return [...current, value];
    });

    setInterestsError(null);
    await triggerSelectionHaptic();
  };

  const primaryLabel = stepIndex < ONBOARDING_STEP_COUNT - 1 ? 'Next Step' : 'Finish';

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <View className="flex-1">
        <View className="items-center">
          <Image source={require('../../assets/FBLA.png')} resizeMode="contain" className="h-20 w-20" />

          <View className="mt-4">
            <ProgressSegments stepIndex={stepIndex} totalSteps={ONBOARDING_STEP_COUNT} />
          </View>
        </View>

        <View className="mt-8 gap-2">
          <Text className="font-urbanist-extrabold text-3xl text-slate-900">{STEP_TITLE[stepIndex]}</Text>
          <Text className="font-urbanist text-base leading-6 text-[#6B7A99]">{STEP_DESCRIPTION[stepIndex]}</Text>
        </View>
        {submitError ? <View className="mt-4"><Banner tone="error" message={submitError} /></View> : null}

        <Animated.View style={stepAnimatedStyle} className="mt-6 flex-1 px-1 py-1">
          {stepIndex === 0 ? (
            <View className="gap-4">
              <Pressable
                onPress={() => {
                  setShowStateModal(true);
                  setStateQuery('');
                  setStateError(null);
                }}
                className="rounded-2xl border border-[#E6ECF5] bg-white px-4 py-3"
              >
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#93A3BF]">State</Text>
                <View className="mt-2 flex-row items-center justify-between">
                  <Text className={`font-urbanist-semibold text-base ${stateAssociation ? 'text-slate-900' : 'text-[#6B7A99]'}`}>
                    {stateAssociation || 'Select State'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#6B7A99" />
                </View>
              </Pressable>
              {stateError ? <Text className="font-urbanist text-sm text-rose-500">{stateError}</Text> : null}

              <Pressable
                onPress={() => {
                  setShowChapterModal(true);
                  setChapterError(null);
                }}
                className="rounded-2xl border border-[#E6ECF5] bg-white px-4 py-3"
              >
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#93A3BF]">Local Chapter</Text>
                <View className="mt-2 flex-row items-center justify-between">
                  <Text className={`font-urbanist-semibold text-base ${localChapter ? 'text-slate-900' : 'text-[#6B7A99]'}`}>
                    {localChapter || 'Search for your school...'}
                  </Text>
                  <Ionicons name="search-outline" size={16} color="#6B7A99" />
                </View>
              </Pressable>
              {chapterError ? <Text className="font-urbanist text-sm text-rose-500">{chapterError}</Text> : null}

              <Text className="text-center font-urbanist-semibold text-base text-[#1F39D6]">Can’t find your chapter?</Text>
            </View>
          ) : null}

          {stepIndex === 1 ? (
            <View className="gap-4">
              <TextField
                label="Full name"
                value={name}
                onChangeText={setName}
                placeholder="Jane Doe"
                autoCapitalize="words"
              />

              <TextField
                label="Graduation year"
                value={graduationYear}
                onChangeText={(value) => setGraduationYear(value.replace(/[^0-9]/g, '').slice(0, 4))}
                keyboardType="number-pad"
                placeholder="2027"
              />

              <View className="gap-2">
                <Text className="font-urbanist-semibold text-base text-slate-900">Role</Text>
                <View className="flex-row gap-2">
                  {ROLE_OPTIONS.map((option) => (
                    <Pressable
                      key={option}
                      onPress={async () => {
                        setRole(option);
                        setDetailsError(null);
                        await triggerSelectionHaptic();
                      }}
                      className={`flex-1 items-center rounded-xl border px-3 py-3 ${
                        role === option ? 'border-[#0F2C6E] bg-[#EAF3FF]' : 'border-[#E6ECF5] bg-white'
                      }`}
                    >
                      <Text className={`font-urbanist-semibold text-sm ${role === option ? 'text-[#0F2C6E]' : 'text-[#4A5A7C]'}`}>
                        {option}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {detailsError ? <Text className="font-urbanist text-sm text-rose-500">{detailsError}</Text> : null}
            </View>
          ) : null}

          {stepIndex === 2 ? (
            <View className="gap-4">
              <View className="flex-row flex-wrap gap-3">
                {INTEREST_OPTIONS.map((option) => (
                  <Chip
                    key={option}
                    label={option}
                    selected={interests.includes(option)}
                    onPress={() => {
                      void toggleInterest(option);
                    }}
                  />
                ))}
              </View>
              {interestsError ? <Text className="font-urbanist text-sm text-rose-500">{interestsError}</Text> : null}
            </View>
          ) : null}

          {stepIndex === 3 ? (
            <View className="gap-3">
              <View className="rounded-2xl bg-[#F6F9FF] px-4 py-3">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#93A3BF]">Name</Text>
                <Text className="mt-1 font-urbanist-semibold text-base text-slate-900">{name || 'Not provided'}</Text>
              </View>
              <View className="rounded-2xl bg-[#F6F9FF] px-4 py-3">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#93A3BF]">Chapter</Text>
                <Text className="mt-1 font-urbanist-semibold text-base text-slate-900">
                  {stateAssociation && localChapter ? `${localChapter} (${stateAssociation})` : 'Not selected'}
                </Text>
              </View>
              <View className="rounded-2xl bg-[#F6F9FF] px-4 py-3">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#93A3BF]">Role & Graduation</Text>
                <Text className="mt-1 font-urbanist-semibold text-base text-slate-900">
                  {role || 'Role not selected'} • {graduationYear || 'Year not set'}
                </Text>
              </View>
              <View className="rounded-2xl bg-[#F6F9FF] px-4 py-3">
                <Text className="font-urbanist-semibold text-xs uppercase tracking-wide text-[#93A3BF]">Interests</Text>
                <Text className="mt-1 font-urbanist-semibold text-base text-slate-900">
                  {interests.length > 0 ? interests.join(', ') : 'No interests selected'}
                </Text>
              </View>
            </View>
          ) : null}
        </Animated.View>

        <View className="pt-5 pb-2">
          <PrimaryButton label={primaryLabel} onPress={handleNext} loading={submitting} disabled={submitting} />

          <Pressable
            onPress={() => {
              void handleBack();
            }}
            className="mt-4 items-center"
          >
            <Text className="font-urbanist-semibold text-base text-[#6B7A99]">Go back</Text>
          </Pressable>
          <View className="mx-auto mt-3 h-px w-24 bg-[#E6ECF5]" />
        </View>
      </View>

      <Modal visible={showStateModal} transparent animationType="fade" onRequestClose={() => setShowStateModal(false)}>
        <View className="flex-1 items-center justify-center bg-black/20 px-8">
          <View className="w-full max-w-md rounded-3xl border border-[#E6ECF5] bg-white p-5">
            <Text className="font-urbanist-extrabold text-xl text-slate-900">Select State</Text>

            <View className="mt-4 rounded-xl border border-[#E6ECF5] bg-white px-3">
              <View className="h-11 flex-row items-center">
                <Ionicons name="search-outline" size={16} color="#6B7A99" />
                <TextInput
                  value={stateQuery}
                  onChangeText={setStateQuery}
                  placeholder="Search states..."
                  placeholderTextColor="#9AA8BF"
                  autoCapitalize="words"
                  className="ml-2 flex-1 font-urbanist text-base text-slate-900"
                />
              </View>
            </View>

            <ScrollView className="mt-4 max-h-80" showsVerticalScrollIndicator={false}>
              {filteredStateOptions.length > 0 ? (
                filteredStateOptions.map((state) => (
                  <Pressable
                    key={state}
                    onPress={async () => {
                      setStateAssociation(state);
                      setLocalChapter('');
                      setChapterQuery('');
                      setShowStateModal(false);
                      await triggerSelectionHaptic();
                    }}
                    className="rounded-xl px-3 py-3"
                  >
                    <Text className="font-urbanist-semibold text-base text-slate-900">{state}</Text>
                  </Pressable>
                ))
              ) : (
                <View className="rounded-xl bg-[#F7F9FC] px-4 py-4">
                  <Text className="font-urbanist text-sm text-[#6B7A99]">No states match your search.</Text>
                </View>
              )}
            </ScrollView>
            <Pressable
              onPress={() => setShowStateModal(false)}
              className="mt-3 items-center justify-center rounded-xl border border-[#E6ECF5] bg-[#F2F5F9] py-3"
            >
              <Text className="font-urbanist-semibold text-base text-[#0F2C6E]">Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={showChapterModal} transparent animationType="fade" onRequestClose={() => setShowChapterModal(false)}>
        <View className="flex-1 items-center justify-center bg-black/20 px-8">
          <View className="w-full max-w-md rounded-3xl border border-[#E6ECF5] bg-white p-5">
            <Text className="font-urbanist-extrabold text-xl text-slate-900">Select Local Chapter</Text>

            <View className="mt-4">
              <TextField
                label="Search"
                value={chapterQuery}
                onChangeText={setChapterQuery}
                placeholder={stateAssociation ? 'Search schools...' : 'Select a state first'}
                editable={Boolean(stateAssociation)}
                iconName="search-outline"
              />
            </View>

            <ScrollView className="mt-4 max-h-72" showsVerticalScrollIndicator={false}>
              {availableChapters.length > 0 ? (
                availableChapters.map((chapter) => (
                  <Pressable
                    key={chapter}
                    onPress={async () => {
                      setLocalChapter(chapter);
                      setShowChapterModal(false);
                      await triggerSelectionHaptic();
                    }}
                    className="rounded-xl px-3 py-3"
                  >
                    <Text className="font-urbanist-semibold text-base text-slate-900">{chapter}</Text>
                  </Pressable>
                ))
              ) : (
                <View className="rounded-xl bg-[#F7F9FC] px-4 py-4">
                  <Text className="font-urbanist text-sm text-[#6B7A99]">
                    {stateAssociation ? 'No matching chapters found.' : 'Select a state first.'}
                  </Text>
                </View>
              )}
            </ScrollView>

            <Pressable
              onPress={() => setShowChapterModal(false)}
              className="mt-3 items-center justify-center rounded-xl border border-[#E6ECF5] bg-[#F2F5F9] py-3"
            >
              <Text className="font-urbanist-semibold text-base text-[#0F2C6E]">Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

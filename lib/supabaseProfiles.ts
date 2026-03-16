import { Profile } from '@/lib/types';

import { isSupabaseConfigured, supabase } from './supabase';

interface UpsertMemberProfileInput {
  clerkUserId: string;
  email: string;
  profile: Profile;
}

export const upsertMemberProfile = async ({
  clerkUserId,
  email,
  profile,
}: UpsertMemberProfileInput): Promise<void> => {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env.');
  }

  const { error } = await supabase.from('member_profiles').upsert(
    {
      clerk_user_id: clerkUserId,
      email,
      full_name: profile.name,
      state_association: profile.stateAssociation,
      local_chapter: profile.localChapter,
      graduation_year: profile.graduationYear || null,
      role: profile.role || null,
      interests: profile.interests,
      onboarding_complete: true,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: 'clerk_user_id',
    },
  );

  if (error) {
    throw new Error(error.message);
  }
};

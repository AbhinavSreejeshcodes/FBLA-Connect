import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export interface SlcScheduleRecord {
  eventName: string;
  state: string;
  startDate: string;
  endDate: string;
}

export const fetchSlcScheduleForState = async (state: string): Promise<SlcScheduleRecord | null> => {
  const normalizedState = state.trim();
  if (!normalizedState) {
    return null;
  }

  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('fbla_slc_2026')
    .select('event_name,state,start_date,end_date,created_at')
    .ilike('state', normalizedState)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.start_date || !data?.state) {
    return null;
  }

  return {
    eventName: typeof data.event_name === 'string' && data.event_name.trim() ? data.event_name : `SLC ${data.state} 2026`,
    state: data.state,
    startDate: data.start_date,
    endDate: data.end_date ?? data.start_date,
  };
};

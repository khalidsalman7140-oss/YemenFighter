// ─── Tribes Service ───────────────────────────────────────────────────────────
import { getSupabaseClient } from '@/template';

const supabase = getSupabaseClient();

export interface CustomTribe {
  id: string;
  tribe_name: string;
  governorate: string;
  leader_id?: string;
  leader_name?: string;
  members_count: number;
  total_wins: number;
  description?: string;
  emblem: string;
  attack_bonus: number;
  defense_bonus: number;
  speed_bonus: number;
  special_ability: string;
  is_verified: boolean;
  created_at: string;
}

export const tribesService = {
  // Search tribes by governorate
  async searchByGovernorate(governorate: string): Promise<CustomTribe[]> {
    const { data } = await supabase
      .from('custom_tribes')
      .select('*')
      .ilike('governorate', `%${governorate}%`)
      .order('members_count', { ascending: false })
      .limit(50);
    return (data || []) as CustomTribe[];
  },

  // Search tribes by name
  async searchByName(query: string): Promise<CustomTribe[]> {
    const { data } = await supabase
      .from('custom_tribes')
      .select('*')
      .ilike('tribe_name', `%${query}%`)
      .order('total_wins', { ascending: false })
      .limit(30);
    return (data || []) as CustomTribe[];
  },

  // Get all tribes
  async getAll(): Promise<CustomTribe[]> {
    const { data } = await supabase
      .from('custom_tribes')
      .select('*')
      .order('total_wins', { ascending: false })
      .limit(100);
    return (data || []) as CustomTribe[];
  },

  // Register a new tribe
  async registerTribe(params: {
    tribe_name: string;
    governorate: string;
    leader_id: string;
    leader_name: string;
    description?: string;
    emblem?: string;
    special_ability?: string;
  }): Promise<{ tribe: CustomTribe | null; error: string | null }> {
    // Check if tribe name already exists in this governorate
    const { data: existing } = await supabase
      .from('custom_tribes')
      .select('id')
      .ilike('tribe_name', params.tribe_name)
      .ilike('governorate', params.governorate)
      .single();

    if (existing) {
      return { tribe: null, error: 'هذه القبيلة موجودة بالفعل في هذه المحافظة' };
    }

    const { data, error } = await supabase
      .from('custom_tribes')
      .insert({
        tribe_name: params.tribe_name,
        governorate: params.governorate,
        leader_id: params.leader_id,
        leader_name: params.leader_name,
        description: params.description || '',
        emblem: params.emblem || '🏴',
        attack_bonus: 15,
        defense_bonus: 12,
        speed_bonus: 10,
        special_ability: params.special_ability || `قوة ${params.tribe_name}`,
        members_count: 1,
      })
      .select()
      .single();

    if (error) return { tribe: null, error: 'فشل تسجيل القبيلة — حاول مجدداً' };
    return { tribe: data as CustomTribe, error: null };
  },

  // Join existing tribe (increment members)
  async joinTribe(tribeId: string, userId: string, tribeName: string, governorate: string): Promise<boolean> {
    // Update user profile
    const { error: profileError } = await supabase
      .from('user_profiles')
      .update({
        tribe_name: tribeName,
        tribe_custom_id: tribeId,
      })
      .eq('id', userId);

    if (profileError) return false;

    // Increment members count
    await supabase.rpc('increment_tribe_members', { tribe_id: tribeId }).catch(() => {
      // Fallback: manual increment
      supabase.from('custom_tribes')
        .select('members_count')
        .eq('id', tribeId)
        .single()
        .then(({ data }) => {
          if (data) {
            supabase.from('custom_tribes')
              .update({ members_count: (data.members_count || 0) + 1 })
              .eq('id', tribeId);
          }
        });
    });

    return true;
  },

  // Add win to tribe
  async addWin(tribeId: string): Promise<void> {
    const { data } = await supabase
      .from('custom_tribes')
      .select('total_wins')
      .eq('id', tribeId)
      .single();
    if (data) {
      await supabase.from('custom_tribes')
        .update({ total_wins: (data.total_wins || 0) + 1 })
        .eq('id', tribeId);
    }
  },

  // Get top tribes leaderboard
  async getLeaderboard(): Promise<CustomTribe[]> {
    const { data } = await supabase
      .from('custom_tribes')
      .select('*')
      .order('total_wins', { ascending: false })
      .limit(20);
    return (data || []) as CustomTribe[];
  },
};

import { getSupabaseClient } from '@/template';
import { APP_CONFIG } from '@/constants/config';

const supabase = getSupabaseClient();

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  phone?: string;
  governorate?: string;
  district?: string;
  village?: string;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  wins: number;
  losses: number;
  rank: string;
  avatar_url?: string;
  profile_background: string;
  is_admin: boolean;
  last_seen: string;
  latitude?: number;
  longitude?: number;
  is_online: boolean;
  fighters_owned: string[];
  weapons_owned: string[];
  selected_fighter: string;
  selected_weapon: string;
  tribe_id?: string;
  tribe_name?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  user_name: string;
  message: string;
  type: string;
  room: string;
  created_at: string;
}

export interface PrivateMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Friendship {
  id: string;
  user_id: string;
  friend_id: string;
  status: string;
  created_at: string;
  friend_profile?: UserProfile;
}

export interface Tournament {
  id: string;
  name: string;
  governorate?: string;
  start_date: string;
  end_date: string;
  prize_coins: number;
  prize_gems: number;
  status: string;
  max_players: number;
  current_players: number;
  created_at: string;
}

export interface Battle {
  id: string;
  user_id: string;
  opponent_name: string;
  result: string;
  duration: number;
  coins_earned: number;
  xp_earned: number;
  governorate?: string;
  fighter_used?: string;
  weapon_used?: string;
  created_at: string;
}

export interface GameRoom {
  id: string;
  host_id: string;
  guest_id?: string;
  status: string;
  room_code: string;
  governorate?: string;
  host_fighter?: string;
  guest_fighter?: string;
  host_hp: number;
  guest_hp: number;
  current_turn?: string;
  winner_id?: string;
  created_at: string;
}

// ─── User Profile ────────────────────────────────────
export const profileService = {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data as UserProfile;
  },

  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<boolean> {
    const { error } = await supabase
      .from('user_profiles')
      .update({ ...updates, last_seen: new Date().toISOString() })
      .eq('id', userId);
    return !error;
  },

  async getAllUsers(): Promise<UserProfile[]> {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .order('level', { ascending: false });
    return (data || []) as UserProfile[];
  },

  async searchUsers(query: string): Promise<UserProfile[]> {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .or(`display_name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`)
      .limit(20);
    return (data || []) as UserProfile[];
  },

  async getLeaderboard(): Promise<UserProfile[]> {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .order('wins', { ascending: false })
      .limit(50);
    return (data || []) as UserProfile[];
  },

  async setOnline(userId: string, online: boolean): Promise<void> {
    await supabase
      .from('user_profiles')
      .update({ is_online: online, last_seen: new Date().toISOString() })
      .eq('id', userId);
  },

  async initProfile(userId: string, email: string, displayName: string, phone?: string): Promise<void> {
    const isAdmin = email.toLowerCase() === APP_CONFIG.ADMIN_EMAIL.toLowerCase() ||
      phone === APP_CONFIG.ADMIN_PHONE;
    await supabase.from('user_profiles').update({
      email,
      display_name: displayName,
      phone: phone || null,
      is_admin: isAdmin,
      coins: APP_CONFIG.INITIAL_COINS,
      gems: APP_CONFIG.INITIAL_GEMS,
      level: 1,
      xp: 0,
      wins: 0,
      losses: 0,
      rank: 'مبتدئ',
      profile_background: 'bg_1',
      fighters_owned: ['sanaa_legend'],
      weapons_owned: ['janbiya_basic'],
      selected_fighter: 'sanaa_legend',
      selected_weapon: 'janbiya_basic',
      is_online: true,
      last_seen: new Date().toISOString(),
    }).eq('id', userId);
  },
};

// ─── Chat ────────────────────────────────────────────
export const chatService = {
  async getGlobalMessages(limit = 60): Promise<ChatMessage[]> {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('room', 'global')
      .order('created_at', { ascending: true })
      .limit(limit);
    return (data || []) as ChatMessage[];
  },

  async sendMessage(userId: string, userName: string, message: string, type = 'text', room = 'global'): Promise<ChatMessage | null> {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({ user_id: userId, user_name: userName, message, type, room })
      .select()
      .single();
    if (error) return null;
    return data as ChatMessage;
  },

  async getPrivateMessages(userId: string, friendId: string): Promise<PrivateMessage[]> {
    const { data } = await supabase
      .from('private_messages')
      .select('*')
      .or(`and(sender_id.eq.${userId},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${userId})`)
      .order('created_at', { ascending: true })
      .limit(100);
    return (data || []) as PrivateMessage[];
  },

  async sendPrivateMessage(senderId: string, receiverId: string, message: string): Promise<PrivateMessage | null> {
    const { data, error } = await supabase
      .from('private_messages')
      .insert({ sender_id: senderId, receiver_id: receiverId, message })
      .select()
      .single();
    if (error) return null;
    return data as PrivateMessage;
  },

  async markRead(receiverId: string, senderId: string): Promise<void> {
    await supabase
      .from('private_messages')
      .update({ is_read: true })
      .eq('receiver_id', receiverId)
      .eq('sender_id', senderId)
      .eq('is_read', false);
  },
};

// ─── Friends ─────────────────────────────────────────
export const friendService = {
  async getFriends(userId: string): Promise<UserProfile[]> {
    const { data } = await supabase
      .from('friendships')
      .select('*, friend_id')
      .eq('user_id', userId)
      .eq('status', 'accepted');
    if (!data || data.length === 0) return [];
    const friendIds = data.map((f: any) => f.friend_id);
    const { data: profiles } = await supabase
      .from('user_profiles')
      .select('*')
      .in('id', friendIds);
    return (profiles || []) as UserProfile[];
  },

  async getPendingRequests(userId: string): Promise<Friendship[]> {
    const { data } = await supabase
      .from('friendships')
      .select('*')
      .eq('friend_id', userId)
      .eq('status', 'pending');
    return (data || []) as Friendship[];
  },

  async sendRequest(userId: string, friendId: string): Promise<boolean> {
    const { error } = await supabase
      .from('friendships')
      .insert({ user_id: userId, friend_id: friendId, status: 'pending' });
    return !error;
  },

  async acceptRequest(userId: string, friendId: string): Promise<boolean> {
    const { error } = await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('user_id', friendId)
      .eq('friend_id', userId);
    if (!error) {
      await supabase.from('friendships').insert({
        user_id: userId, friend_id: friendId, status: 'accepted',
      });
    }
    return !error;
  },

  async removeFriend(userId: string, friendId: string): Promise<void> {
    await supabase.from('friendships').delete()
      .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`);
  },
};

// ─── Battles ─────────────────────────────────────────
export const battleService = {
  async recordBattle(battle: Omit<Battle, 'id' | 'created_at'>): Promise<Battle | null> {
    const { data, error } = await supabase
      .from('battles')
      .insert(battle)
      .select()
      .single();
    if (error) return null;
    return data as Battle;
  },

  async getUserBattles(userId: string): Promise<Battle[]> {
    const { data } = await supabase
      .from('battles')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
    return (data || []) as Battle[];
  },

  async getLeaderboard(): Promise<UserProfile[]> {
    return profileService.getLeaderboard();
  },
};

// ─── Tournaments ─────────────────────────────────────
export const tournamentService = {
  async getAll(): Promise<Tournament[]> {
    const { data } = await supabase
      .from('tournaments')
      .select('*')
      .order('start_date', { ascending: true });
    return (data || []) as Tournament[];
  },

  async join(tournamentId: string, userId: string): Promise<boolean> {
    const { error } = await supabase
      .from('tournament_participants')
      .insert({ tournament_id: tournamentId, user_id: userId });
    if (!error) {
      await supabase.rpc('increment', { table: 'tournaments', column: 'current_players', id: tournamentId }).catch(() => {});
    }
    return !error;
  },

  async getParticipants(tournamentId: string): Promise<any[]> {
    const { data } = await supabase
      .from('tournament_participants')
      .select('*, user_profiles(*)')
      .eq('tournament_id', tournamentId)
      .order('wins', { ascending: false });
    return data || [];
  },
};

// ─── Game Rooms ───────────────────────────────────────
export const roomService = {
  async createRoom(hostId: string, governorate: string, fighterUsed: string): Promise<GameRoom | null> {
    const code = Math.random().toString(36).substr(2, 6).toUpperCase();
    const { data, error } = await supabase
      .from('game_rooms')
      .insert({
        host_id: hostId,
        status: 'waiting',
        room_code: code,
        governorate,
        host_fighter: fighterUsed,
        host_hp: 100,
        guest_hp: 100,
      })
      .select()
      .single();
    if (error) return null;
    return data as GameRoom;
  },

  async joinRoom(roomCode: string, guestId: string, fighterUsed: string): Promise<GameRoom | null> {
    const { data: room } = await supabase
      .from('game_rooms')
      .select('*')
      .eq('room_code', roomCode)
      .eq('status', 'waiting')
      .single();
    if (!room) return null;
    const { data, error } = await supabase
      .from('game_rooms')
      .update({ guest_id: guestId, guest_fighter: fighterUsed, status: 'active' })
      .eq('id', room.id)
      .select()
      .single();
    if (error) return null;
    return data as GameRoom;
  },

  async pollRoom(roomCode: string): Promise<GameRoom | null> {
    const { data } = await supabase
      .from('game_rooms')
      .select('*')
      .eq('room_code', roomCode)
      .single();
    return data as GameRoom | null;
  },

  async updateRoom(roomId: string, updates: Partial<GameRoom>): Promise<boolean> {
    const { error } = await supabase
      .from('game_rooms')
      .update(updates)
      .eq('id', roomId);
    return !error;
  },
};

export const aiTips = [
  'تلميح الذكاء الاصطناعي: محاربو صنعاء أقوى في الدفاع، استخدم استراتيجية الصبر',
  'الذكاء الاصطناعي: الهجوم السريع يناسب محاربي عدن وإب',
  'نصيحة: تدرب على خصم أضعف لرفع مستواك بسرعة',
  'الذكاء الاصطناعي: الصمصامة أقوى سيف تاريخي — احصل عليه مبكراً',
  'تذكر: رفع مستوى الدفاع يطيل بقاءك في المعارك الطويلة',
  'الذكاء الاصطناعي: مقاتلو مأرب أصعب في الدفاع، تجنبهم في البداية',
  'الذكاء الاصطناعي: العب مع صديق وتدربا معاً لرفع المستوى بضعف السرعة',
  'نصيحة: اشترِ درع الأسطورة لمقاومة هجمات الأعداء القويين',
  'الذكاء الاصطناعي: ساحة مأرب مكافأتها 2x — لكنها الأصعب',
  'تلميح: شراء مقاتل حضرموت يعطيك أفضل توازن هجوم-دفاع',
];

export function getRandomTip(): string {
  return aiTips[Math.floor(Math.random() * aiTips.length)];
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import { FIGHTERS, WEAPONS } from '@/constants/config';

export interface BattleResult {
  id: string;
  userId: string;
  opponentName: string;
  result: 'win' | 'lose' | 'draw';
  duration: number;
  coinsEarned: number;
  xpEarned: number;
  governorate: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  message: string;
  timestamp: string;
  type: 'text' | 'system' | 'battle';
}

export interface GameStats {
  totalUsers: number;
  totalBattles: number;
  activeUsers: number;
  topFighters: Array<{ name: string; wins: number; level: number }>;
}

const BATTLES_KEY = 'yemen_battles';
const CHAT_KEY = 'yemen_chat';
const INVENTORY_KEY = 'yemen_inventory';

const SAMPLE_MESSAGES: ChatMessage[] = [
  { id: '1', userId: 'sys', userName: 'النظام', message: 'مرحباً بكم في غرفة محادثة محارب اليمن 🇾🇪', timestamp: new Date(Date.now() - 3600000).toISOString(), type: 'system' },
  { id: '2', userId: 'u1', userName: 'محمد الصنعاني', message: 'السلام عليكم جميعاً، هل من منافس اليوم؟', timestamp: new Date(Date.now() - 2700000).toISOString(), type: 'text' },
  { id: '3', userId: 'u2', userName: 'أحمد العدني', message: 'أنا جاهز! محارب عدن لا يهزم 💪', timestamp: new Date(Date.now() - 2400000).toISOString(), type: 'text' },
  { id: '4', userId: 'u3', userName: 'علي التعزي', message: 'المنافسة شريفة والنصر لمن يستحق', timestamp: new Date(Date.now() - 1800000).toISOString(), type: 'text' },
  { id: '5', userId: 'u1', userName: 'محمد الصنعاني', message: 'فزت اليوم في معركة مأرب 🏆', timestamp: new Date(Date.now() - 900000).toISOString(), type: 'battle' },
  { id: '6', userId: 'u4', userName: 'حسين الحضرمي', message: 'مبروك أخي! المنافسة تحفزنا', timestamp: new Date(Date.now() - 600000).toISOString(), type: 'text' },
];

export const gameService = {
  async getBattleHistory(userId: string): Promise<BattleResult[]> {
    const data = await AsyncStorage.getItem(BATTLES_KEY);
    const all: BattleResult[] = data ? JSON.parse(data) : [];
    return all.filter(b => b.userId === userId);
  },

  async recordBattle(result: Omit<BattleResult, 'id' | 'timestamp'>): Promise<BattleResult> {
    const data = await AsyncStorage.getItem(BATTLES_KEY);
    const all: BattleResult[] = data ? JSON.parse(data) : [];
    const battle: BattleResult = {
      ...result,
      id: `battle_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    all.push(battle);
    await AsyncStorage.setItem(BATTLES_KEY, JSON.stringify(all));
    return battle;
  },

  async getChatMessages(): Promise<ChatMessage[]> {
    const data = await AsyncStorage.getItem(CHAT_KEY);
    if (!data) {
      await AsyncStorage.setItem(CHAT_KEY, JSON.stringify(SAMPLE_MESSAGES));
      return SAMPLE_MESSAGES;
    }
    return JSON.parse(data);
  },

  async sendChatMessage(msg: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
    const messages = await this.getChatMessages();
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    messages.push(newMsg);
    await AsyncStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    return newMsg;
  },

  async getUserInventory(userId: string): Promise<string[]> {
    const data = await AsyncStorage.getItem(`${INVENTORY_KEY}_${userId}`);
    return data ? JSON.parse(data) : ['janbiya_basic'];
  },

  async purchaseWeapon(userId: string, weaponId: string): Promise<void> {
    const inventory = await this.getUserInventory(userId);
    if (!inventory.includes(weaponId)) {
      inventory.push(weaponId);
      await AsyncStorage.setItem(`${INVENTORY_KEY}_${userId}`, JSON.stringify(inventory));
    }
  },

  simulateBattle(playerStats: { attack: number; defense: number; speed: number }, opponentId: string): {
    result: 'win' | 'lose' | 'draw';
    rounds: number;
    coinsEarned: number;
    xpEarned: number;
  } {
    const opponent = FIGHTERS.find(f => f.id === opponentId) || FIGHTERS[0];
    const playerScore = playerStats.attack * 0.5 + playerStats.defense * 0.3 + playerStats.speed * 0.2;
    const opponentScore = opponent.attack * 0.5 + opponent.defense * 0.3 + opponent.speed * 0.2;
    const random = Math.random() * 20 - 10;
    const diff = playerScore - opponentScore + random;

    let result: 'win' | 'lose' | 'draw';
    if (diff > 5) result = 'win';
    else if (diff < -5) result = 'lose';
    else result = 'draw';

    const rounds = Math.floor(Math.random() * 5) + 3;
    const coinsEarned = result === 'win' ? Math.floor(Math.random() * 100) + 50 : result === 'draw' ? 20 : 10;
    const xpEarned = result === 'win' ? Math.floor(Math.random() * 200) + 100 : 50;

    return { result, rounds, coinsEarned, xpEarned };
  },

  getFighters() {
    return FIGHTERS;
  },

  getWeapons() {
    return WEAPONS;
  },

  getAITip(): string {
    const tips = [
      'تلميح الذكاء الاصطناعي: المحاربون من صنعاء أقوى في الدفاع، استخدم استراتيجية الصبر',
      'الذكاء الاصطناعي: الهجوم السريع يناسب محاربي عدن وإب',
      'نصيحة: تدرب على خصم أضعف منك لرفع مستواك بسرعة',
      'الذكاء الاصطناعي: الجنبية الملكية تعطيك أفضل نسبة هجوم/سعر',
      'تذكر: رفع مستوى الدفاع يطيل عمرك في المعارك الطويلة',
      'الذكاء الاصطناعي يحلل: مقاتلو مأرب أصعب في الدفاع، تجنبهم مبكراً',
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  },
};

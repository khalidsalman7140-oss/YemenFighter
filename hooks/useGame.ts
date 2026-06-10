import { useState, useCallback } from 'react';
import {
  chatService, battleService, tournamentService, roomService,
  profileService, friendService,
  ChatMessage, PrivateMessage, Tournament, Battle, GameRoom, UserProfile,
  getRandomTip,
} from '@/services/supabaseService';
import { FIGHTERS, WEAPONS } from '@/constants/config';
import { useAuth } from './useAuth';

export function useGame() {
  const { user, updateUser } = useAuth();
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [privateMessages, setPrivateMessages] = useState<PrivateMessage[]>([]);
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [battleHistory, setBattleHistory] = useState<Battle[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [activeRoom, setActiveRoom] = useState<GameRoom | null>(null);
  const [inventory, setInventory] = useState<string[]>(user?.weapons_owned || ['janbiya_basic']);
  const [ownedFighters, setOwnedFighters] = useState<string[]>(user?.fighters_owned || ['sanaa_legend']);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isBattling, setIsBattling] = useState(false);
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);

  // ─── Chat ─────────────────────────────────────────
  const loadChat = useCallback(async () => {
    setIsLoadingChat(true);
    const msgs = await chatService.getGlobalMessages();
    setChatMessages(msgs);
    setIsLoadingChat(false);
  }, []);

  const sendMessage = useCallback(async (message: string) => {
    if (!user) return;
    const newMsg = await chatService.sendMessage(user.id, user.display_name || user.email, message);
    if (newMsg) setChatMessages(prev => [...prev, newMsg]);
  }, [user]);

  // ─── Private Chat ─────────────────────────────────
  const loadPrivateMessages = useCallback(async (friendId: string) => {
    if (!user) return;
    const msgs = await chatService.getPrivateMessages(user.id, friendId);
    setPrivateMessages(msgs);
    await chatService.markRead(user.id, friendId);
  }, [user]);

  const sendPrivateMessage = useCallback(async (receiverId: string, message: string) => {
    if (!user) return;
    const msg = await chatService.sendPrivateMessage(user.id, receiverId, message);
    if (msg) setPrivateMessages(prev => [...prev, msg]);
  }, [user]);

  // ─── Friends ──────────────────────────────────────
  const loadFriends = useCallback(async () => {
    if (!user) return;
    const list = await friendService.getFriends(user.id);
    setFriends(list);
    const pending = await friendService.getPendingRequests(user.id);
    setPendingRequests(pending);
  }, [user]);

  const sendFriendRequest = useCallback(async (friendId: string) => {
    if (!user) return false;
    return friendService.sendRequest(user.id, friendId);
  }, [user]);

  const acceptFriendRequest = useCallback(async (requesterId: string) => {
    if (!user) return false;
    const ok = await friendService.acceptRequest(user.id, requesterId);
    if (ok) await loadFriends();
    return ok;
  }, [user, loadFriends]);

  const removeFriend = useCallback(async (friendId: string) => {
    if (!user) return;
    await friendService.removeFriend(user.id, friendId);
    setFriends(prev => prev.filter(f => f.id !== friendId));
  }, [user]);

  // ─── Battle ───────────────────────────────────────
  const loadBattleHistory = useCallback(async () => {
    if (!user) return;
    const history = await battleService.getUserBattles(user.id);
    setBattleHistory(history);
  }, [user]);

  const startBattle = useCallback(async (opponentId: string, governorate: string) => {
    if (!user || isBattling) return null;
    setIsBattling(true);
    await new Promise(r => setTimeout(r, 2000));

    const fighter = FIGHTERS.find(f => f.id === (user.selected_fighter || 'sanaa_legend')) || FIGHTERS[0];
    const opponent = FIGHTERS.find(f => f.id === opponentId) || FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];

    const playerScore = fighter.attack * 0.5 + fighter.defense * 0.3 + fighter.speed * 0.2 + user.level * 2;
    const opponentScore = opponent.attack * 0.5 + opponent.defense * 0.3 + opponent.speed * 0.2;
    const diff = playerScore - opponentScore + (Math.random() * 20 - 10);

    let result: 'win' | 'lose' | 'draw';
    if (diff > 5) result = 'win';
    else if (diff < -5) result = 'lose';
    else result = 'draw';

    const coinsEarned = result === 'win' ? Math.floor(Math.random() * 100) + 50 : result === 'draw' ? 20 : 10;
    const xpEarned = result === 'win' ? Math.floor(Math.random() * 200) + 100 : 50;
    const rounds = Math.floor(Math.random() * 5) + 3;

    const battle = await battleService.recordBattle({
      user_id: user.id,
      opponent_name: opponent.name,
      result,
      duration: rounds * 30,
      coins_earned: coinsEarned,
      xp_earned: xpEarned,
      governorate,
      fighter_used: fighter.id,
      weapon_used: user.selected_weapon,
    });

    const newCoins = (user.coins || 0) + coinsEarned;
    const newXp = (user.xp || 0) + xpEarned;
    const newWins = result === 'win' ? (user.wins || 0) + 1 : (user.wins || 0);
    const newLosses = result === 'lose' ? (user.losses || 0) + 1 : (user.losses || 0);
    const newLevel = Math.floor(newXp / 500) + 1;
    const rank = newLevel >= 50 ? 'أسطوري' : newLevel >= 30 ? 'خبير' : newLevel >= 15 ? 'متقدم' : newLevel >= 5 ? 'محترف' : 'مبتدئ';

    await updateUser({ coins: newCoins, xp: newXp, wins: newWins, losses: newLosses, level: newLevel, rank });
    if (battle) setBattleHistory(prev => [battle, ...prev]);
    setIsBattling(false);

    return { result, rounds, coinsEarned, xpEarned, opponentName: opponent.name };
  }, [user, isBattling, updateUser]);

  // ─── Multiplayer Room ─────────────────────────────
  const createRoom = useCallback(async (governorate: string) => {
    if (!user) return null;
    const room = await roomService.createRoom(user.id, governorate, user.selected_fighter || 'sanaa_legend');
    if (room) setActiveRoom(room);
    return room;
  }, [user]);

  const joinRoom = useCallback(async (code: string) => {
    if (!user) return null;
    const room = await roomService.joinRoom(code, user.id, user.selected_fighter || 'sanaa_legend');
    if (room) setActiveRoom(room);
    return room;
  }, [user]);

  const pollRoom = useCallback(async (code: string) => {
    const room = await roomService.pollRoom(code);
    if (room) setActiveRoom(room);
    return room;
  }, []);

  // ─── Weapons / Store ──────────────────────────────
  const loadInventory = useCallback(async () => {
    if (!user) return;
    setInventory(user.weapons_owned || ['janbiya_basic']);
    setOwnedFighters(user.fighters_owned || ['sanaa_legend']);
  }, [user]);

  const purchaseWeapon = useCallback(async (weaponId: string, price: number, currency: 'coins' | 'gems') => {
    if (!user) return { success: false, error: 'غير مسجل الدخول' };
    const balance = currency === 'coins' ? user.coins : user.gems;
    if (balance < price) return { success: false, error: 'رصيدك غير كافٍ' };
    if (inventory.includes(weaponId)) return { success: false, error: 'تمتلك هذا السلاح بالفعل' };
    const newInventory = [...inventory, weaponId];
    const updates = currency === 'coins'
      ? { coins: user.coins - price, weapons_owned: newInventory }
      : { gems: user.gems - price, weapons_owned: newInventory };
    await updateUser(updates);
    setInventory(newInventory);
    return { success: true };
  }, [user, inventory, updateUser]);

  const purchaseFighter = useCallback(async (fighterId: string, price: number, currency: 'coins' | 'gems') => {
    if (!user) return { success: false, error: 'غير مسجل الدخول' };
    const balance = currency === 'coins' ? user.coins : user.gems;
    if (balance < price) return { success: false, error: 'رصيدك غير كافٍ' };
    if (ownedFighters.includes(fighterId)) return { success: false, error: 'تمتلك هذا المقاتل بالفعل' };
    const newOwned = [...ownedFighters, fighterId];
    const updates = currency === 'coins'
      ? { coins: user.coins - price, fighters_owned: newOwned }
      : { gems: user.gems - price, fighters_owned: newOwned };
    await updateUser(updates);
    setOwnedFighters(newOwned);
    return { success: true };
  }, [user, ownedFighters, updateUser]);

  const selectFighter = useCallback(async (fighterId: string) => {
    await updateUser({ selected_fighter: fighterId });
  }, [updateUser]);

  const selectWeapon = useCallback(async (weaponId: string) => {
    await updateUser({ selected_weapon: weaponId });
  }, [updateUser]);

  // ─── Tournaments ──────────────────────────────────
  const loadTournaments = useCallback(async () => {
    const list = await tournamentService.getAll();
    setTournaments(list);
  }, []);

  const joinTournament = useCallback(async (tournamentId: string) => {
    if (!user) return false;
    return tournamentService.join(tournamentId, user.id);
  }, [user]);

  // ─── Leaderboard ──────────────────────────────────
  const loadLeaderboard = useCallback(async () => {
    const list = await profileService.getLeaderboard();
    setLeaderboard(list);
  }, []);

  // ─── Search Players ───────────────────────────────
  const searchPlayers = useCallback(async (query: string) => {
    return profileService.searchUsers(query);
  }, []);

  return {
    chatMessages, privateMessages, friends, pendingRequests,
    battleHistory, tournaments, activeRoom, inventory, ownedFighters,
    isLoadingChat, isBattling, leaderboard,
    loadChat, sendMessage,
    loadPrivateMessages, sendPrivateMessage,
    loadFriends, sendFriendRequest, acceptFriendRequest, removeFriend,
    loadBattleHistory, startBattle,
    createRoom, joinRoom, pollRoom,
    loadInventory, purchaseWeapon, purchaseFighter, selectFighter, selectWeapon,
    loadTournaments, joinTournament,
    loadLeaderboard, searchPlayers,
    getAITip: getRandomTip,
    fighters: FIGHTERS,
    weapons: WEAPONS,
  };
}

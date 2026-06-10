import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Animated,
  Dimensions, Modal, TextInput, FlatList, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useGame } from '@/hooks/useGame';
import { useAlert } from '@/template';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { YEMENI_GOVERNORATES, FIGHTERS, APP_CONFIG } from '@/constants/config';
import {
  TRIBES, TRIBAL_BONUSES, getTribesByGov, getTribeGovernorates,
} from '@/services/battleEngine';
import {
  tribesService, CustomTribe,
} from '@/services/tribesService';
import { Image } from 'expo-image';

const { width } = Dimensions.get('window');

const RARITY_COLORS: Record<string, string> = {
  legendary: '#FFD700', epic: '#8B5CF6', rare: '#3B82F6', common: '#666',
};
const RARITY_LABELS: Record<string, string> = {
  legendary: '⭐ أسطوري', epic: '💜 ملحمي', rare: '💙 نادر', common: '⚪ عادي',
};

const GAME_MODES = [
  { id: 'solo',       label: '⚔️ منفرد',    sub: 'ضد الذكاء الاصطناعي',     icon: 'sports-martial-arts' },
  { id: 'online',     label: '🌐 أونلاين',  sub: 'عبر الإنترنت',             icon: 'public' },
  { id: 'local',      label: '📡 قريب',     sub: 'بلوتوث / شبكة محلية',     icon: 'wifi' },
  { id: 'offline',    label: '🤖 بدون نت', sub: 'لعب بدون إنترنت',          icon: 'airplanes-mode' },
  { id: 'tournament', label: '🏆 بطولة',   sub: 'تنافس على الجائزة',        icon: 'emoji-events' },
  { id: 'tribes',     label: '🏴 القبائل', sub: 'نظام القبائل',             icon: 'group' },
] as const;

type GameMode = typeof GAME_MODES[number]['id'];

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { ownedFighters, activeRoom, createRoom, joinRoom, pollRoom, loadInventory, tournaments, loadTournaments, joinTournament } = useGame();
  const { showAlert } = useAlert();

  const [activeMode, setActiveMode] = useState<GameMode>('solo');
  const [selectedGov, setSelectedGov] = useState(YEMENI_GOVERNORATES[0]);
  const [selectedFighterId, setSelectedFighterId] = useState('sanaa_legend');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadInventory();
    if (user?.selected_fighter) setSelectedFighterId(user.selected_fighter);
    if (user?.governorate) {
      const gov = YEMENI_GOVERNORATES.find(g => g.name === user.governorate);
      if (gov) setSelectedGov(gov);
    }
  }, [user]);

  useEffect(() => {
    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.04, duration: 900, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1.0, duration: 900, useNativeDriver: true }),
    ]));
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handleLaunchBattle = useCallback((opponentId: string, offline = false) => {
    router.push({
      pathname: '/game/battle',
      params: {
        opponentId,
        governorate: selectedGov.name,
        tribe: user?.tribe_name || '',
        offline: offline ? '1' : '0',
      },
    });
  }, [selectedGov, user]);

  const selectedFighter = FIGHTERS.find(f => f.id === selectedFighterId) || FIGHTERS[0];
  const myFighters = FIGHTERS.filter(f => ownedFighters.includes(f.id) || f.price === 0);
  const myTribeBonus = user?.tribe_name ? TRIBAL_BONUSES[user.tribe_name] : null;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* Header */}
      <LinearGradient colors={['#1a0000', '#0a0a0a']} style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>⚔️ ساحة القتال</Text>
          <View style={styles.headerRight}>
            <View style={styles.coinBadge}>
              <Text style={styles.coinText}>🪙 {user?.coins || 0}</Text>
            </View>
            {user?.tribe_name ? (
              <View style={styles.tribeBadge}>
                <Text style={styles.tribeBadgeText}>🏴 {user.tribe_name}</Text>
              </View>
            ) : null}
          </View>
        </View>
        {/* Mode Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 8 }}>
          {GAME_MODES.map(m => (
            <Pressable
              key={m.id}
              style={[styles.modeTab, activeMode === m.id && styles.modeTabActive]}
              onPress={() => { setActiveMode(m.id); if (m.id === 'tournament') loadTournaments(); }}
            >
              <Text style={[styles.modeTabLabel, activeMode === m.id && { color: Colors.textPrimary }]}>{m.label}</Text>
              <Text style={[styles.modeTabSub, activeMode === m.id && { color: '#ffaaaa' }]}>{m.sub}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* SOLO MODE */}
        {activeMode === 'solo' ? (
          <SoloMode
            selectedFighter={selectedFighter}
            myFighters={myFighters}
            selectedFighterId={selectedFighterId}
            onSelectFighter={setSelectedFighterId}
            selectedGov={selectedGov}
            onSelectGov={(g) => { setSelectedGov(g); setSelectedDistrict(''); }}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            myTribeBonus={myTribeBonus}
            tribeName={user?.tribe_name || ''}
            onFight={handleLaunchBattle}
          />
        ) : null}

        {/* ONLINE MULTIPLAYER */}
        {activeMode === 'online' ? (
          <OnlineMode
            user={user}
            selectedGov={selectedGov}
            onSelectGov={setSelectedGov}
            createRoom={createRoom}
            joinRoom={joinRoom}
            pollRoom={pollRoom}
            showAlert={showAlert}
            router={router}
          />
        ) : null}

        {/* LOCAL / BLUETOOTH (nearby) */}
        {activeMode === 'local' ? (
          <LocalMode
            user={user}
            selectedGov={selectedGov}
            createRoom={createRoom}
            joinRoom={joinRoom}
            pollRoom={pollRoom}
            showAlert={showAlert}
          />
        ) : null}

        {/* OFFLINE */}
        {activeMode === 'offline' ? (
          <OfflineMode
            selectedFighter={selectedFighter}
            myFighters={myFighters}
            selectedFighterId={selectedFighterId}
            onSelectFighter={setSelectedFighterId}
            onFight={(id) => handleLaunchBattle(id, true)}
            myTribeBonus={myTribeBonus}
            tribeName={user?.tribe_name || ''}
          />
        ) : null}

        {/* TOURNAMENT */}
        {activeMode === 'tournament' ? (
          <TournamentMode tournaments={tournaments} joinTournament={joinTournament} />
        ) : null}

        {/* TRIBES */}
        {activeMode === 'tribes' ? (
          <TribesMode user={user} updateUser={updateUser} showAlert={showAlert} />
        ) : null}
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════════════
// SOLO MODE
// ═══════════════════════════════════════════════════
function SoloMode({
  selectedFighter, myFighters, selectedFighterId, onSelectFighter,
  selectedGov, onSelectGov, selectedDistrict, onSelectDistrict,
  myTribeBonus, tribeName, onFight,
}: any) {
  const opponents = FIGHTERS.filter(f => f.id !== selectedFighterId);

  return (
    <View>
      {myTribeBonus ? (
        <LinearGradient colors={['#1a0040', '#0a0a0a']} style={styles.tribeActiveCard}>
          <Text style={styles.tribeActiveName}>🏴 {tribeName}</Text>
          <View style={styles.tribeBonusRow}>
            <Text style={styles.tribeBonusStat}>⚔️+{myTribeBonus.attack}</Text>
            <Text style={styles.tribeBonusStat}>🛡️+{myTribeBonus.defense}</Text>
            <Text style={styles.tribeBonusStat}>💨+{myTribeBonus.speed}</Text>
            <Text style={[styles.tribeBonusStat, { color: '#c084fc' }]}>✨{myTribeBonus.special}</Text>
          </View>
        </LinearGradient>
      ) : null}

      {/* Fighter Select */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🥋 مقاتلك</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          {myFighters.map((f: any) => (
            <Pressable
              key={f.id}
              style={[styles.fighterChip, selectedFighterId === f.id && { borderColor: RARITY_COLORS[f.rarity], backgroundColor: RARITY_COLORS[f.rarity] + '22' }]}
              onPress={() => onSelectFighter(f.id)}
            >
              <Text style={{ fontSize: 24 }}>🥋</Text>
              <Text style={[styles.chipLabel, { color: selectedFighterId === f.id ? RARITY_COLORS[f.rarity] : Colors.textSecondary }]} numberOfLines={2}>{f.name}</Text>
              <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[f.rarity] }]} />
            </Pressable>
          ))}
        </ScrollView>

        {/* Fighter Stats Card */}
        <View style={[styles.fighterStatCard, { borderColor: RARITY_COLORS[selectedFighter.rarity] + '66' }]}>
          <View style={styles.fighterStatLeft}>
            <Text style={{ fontSize: 52 }}>🥋</Text>
            <View style={[styles.rarityBadge, { backgroundColor: RARITY_COLORS[selectedFighter.rarity] + '33', borderColor: RARITY_COLORS[selectedFighter.rarity] }]}>
              <Text style={[styles.rarityBadgeText, { color: RARITY_COLORS[selectedFighter.rarity] }]}>{RARITY_LABELS[selectedFighter.rarity]}</Text>
            </View>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.fighterStatName, { color: RARITY_COLORS[selectedFighter.rarity] }]}>{selectedFighter.name}</Text>
            <Text style={styles.fighterStatSub}>{selectedFighter.governorate} • {selectedFighter.specialty}</Text>
            <Text style={styles.fighterStatDesc} numberOfLines={2}>{selectedFighter.description}</Text>
            {(['attack', 'defense', 'speed'] as const).map(stat => {
              const base = selectedFighter[stat];
              const bonus = myTribeBonus ? myTribeBonus[stat] : 0;
              const ICONS: Record<string, string> = { attack: '⚔️', defense: '🛡️', speed: '💨' };
              const CLRS: Record<string, string> = { attack: Colors.primary, defense: Colors.info, speed: Colors.success };
              return (
                <View key={stat} style={styles.statRow}>
                  <Text style={styles.statIcon}>{ICONS[stat]}</Text>
                  <View style={styles.statBarBg}>
                    <View style={[styles.statBarFill, { width: `${Math.min(100, base)}%`, backgroundColor: CLRS[stat] }]} />
                    {bonus > 0 && <View style={[styles.statBarBonus, { width: `${Math.min(20, bonus)}%` }]} />}
                  </View>
                  <Text style={styles.statVal}>{base}{bonus > 0 ? <Text style={{ color: '#c084fc', fontSize: 9 }}>+{bonus}</Text> : ''}</Text>
                </View>
              );
            })}
            <View style={styles.hpRow}>
              <Text style={styles.hpLabel}>❤️ HP:</Text>
              <Text style={[styles.hpVal, { color: Colors.error }]}>{selectedFighter.health + (myTribeBonus?.defense ?? 0) * 2}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Arena */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🗺️ الساحة</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          {YEMENI_GOVERNORATES.map(g => (
            <Pressable key={g.id} style={[styles.govChip, selectedGov.id === g.id && styles.govChipActive]} onPress={() => onSelectGov(g)}>
              <Text style={[styles.govChipText, selectedGov.id === g.id && { color: Colors.textPrimary }]}>{g.name}</Text>
              <View style={styles.diffPips}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <View key={i} style={[styles.pip, { backgroundColor: i < g.difficulty ? Colors.primary : Colors.border }]} />
                ))}
              </View>
            </Pressable>
          ))}
        </ScrollView>
        {selectedGov.districts.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 8 }}>
            {selectedGov.districts.map(d => (
              <Pressable key={d} style={[styles.distChip, selectedDistrict === d && styles.govChipActive]} onPress={() => onSelectDistrict(d === selectedDistrict ? '' : d)}>
                <Text style={[styles.govChipText, { fontSize: 10 }, selectedDistrict === d && { color: Colors.textPrimary }]}>{d}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.arenaPreview}>
          <Image
            source={selectedGov.arena === 'arena_sanaa' ? require('@/assets/images/arena_sanaa.jpg') : require('@/assets/images/arena_aden.jpg')}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.92)']} style={StyleSheet.absoluteFill} />
          <View style={styles.arenaInfo}>
            <Text style={styles.arenaName}>📍 {selectedGov.name}{selectedDistrict ? ` › ${selectedDistrict}` : ''}</Text>
            <Text style={styles.arenaDiff}>{'★'.repeat(selectedGov.difficulty)}{'☆'.repeat(5 - selectedGov.difficulty)} صعوبة {selectedGov.difficulty}/5</Text>
          </View>
        </View>
      </View>

      {/* Opponents */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎯 اختر خصمك ({opponents.length} مقاتل)</Text>
        <View style={styles.hint}><Text style={styles.hintText}>⚡ قتال حقيقي Turn-Based مع ذكاء اصطناعي متقدم</Text></View>
        {opponents.map(opp => {
          const diff = (opp.attack + opp.defense + opp.speed) - (selectedFighter.attack + selectedFighter.defense + selectedFighter.speed);
          const diffLabel = diff > 30 ? '🔴 صعب جداً' : diff > 10 ? '🟡 صعب' : diff > -10 ? '🟢 متوازن' : '🔵 سهل';
          return (
            <Pressable
              key={opp.id}
              style={({ pressed }) => [styles.oppRow, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
              onPress={() => onFight(opp.id)}
            >
              <View style={[styles.oppAvatar, { borderColor: RARITY_COLORS[opp.rarity] + '88' }]}>
                <Text style={{ fontSize: 28 }}>⚔️</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.oppTop}>
                  <Text style={styles.oppName} numberOfLines={1}>{opp.name}</Text>
                  <View style={[styles.rarityBadge, { backgroundColor: RARITY_COLORS[opp.rarity] + '33', borderColor: RARITY_COLORS[opp.rarity] }]}>
                    <Text style={[styles.rarityBadgeText, { color: RARITY_COLORS[opp.rarity] }]}>{RARITY_LABELS[opp.rarity]}</Text>
                  </View>
                </View>
                <Text style={styles.oppStats}>{opp.governorate} • ⚔️{opp.attack} 🛡️{opp.defense} 💨{opp.speed} ❤️{opp.health}</Text>
                <View style={styles.oppBottom}>
                  <Text style={styles.diffText}>{diffLabel}</Text>
                  <Text style={styles.oppSpecialty}>{opp.specialty}</Text>
                </View>
              </View>
              <LinearGradient colors={['#CC0000', '#880000']} style={styles.fightBtn}>
                <Text style={styles.fightBtnIcon}>⚔️</Text>
                <Text style={styles.fightBtnText}>قاتل</Text>
              </LinearGradient>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════
// OFFLINE MODE
// ═══════════════════════════════════════════════════
function OfflineMode({ selectedFighter, myFighters, selectedFighterId, onSelectFighter, onFight, myTribeBonus, tribeName }: any) {
  const allOpponents = FIGHTERS.filter(f => f.id !== selectedFighterId);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  const filtered = allOpponents.filter(opp => {
    const diff = opp.attack + opp.defense + opp.speed;
    const myScore = selectedFighter.attack + selectedFighter.defense + selectedFighter.speed;
    if (difficulty === 'easy') return diff < myScore - 20;
    if (difficulty === 'medium') return Math.abs(diff - myScore) <= 30;
    return diff > myScore + 20;
  });

  return (
    <View>
      <View style={[styles.card, { borderColor: '#22c55e44' }]}>
        <Text style={styles.cardTitle}>🤖 وضع بدون إنترنت</Text>
        <Text style={styles.cardSub}>العب مع الذكاء الاصطناعي — لا يحتاج اتصال بالإنترنت</Text>

        <View style={styles.diffRow2}>
          {(['easy', 'medium', 'hard'] as const).map(d => (
            <Pressable
              key={d}
              style={[styles.diffBtn, difficulty === d && { backgroundColor: d === 'easy' ? '#22c55e' : d === 'medium' ? Colors.warning : Colors.error, borderColor: 'transparent' }]}
              onPress={() => setDifficulty(d)}
            >
              <Text style={[styles.diffBtnText, difficulty === d && { color: '#fff' }]}>
                {d === 'easy' ? '🟢 سهل' : d === 'medium' ? '🟡 متوسط' : '🔴 صعب'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🥋 اختر مقاتلك</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          {myFighters.map((f: any) => (
            <Pressable
              key={f.id}
              style={[styles.fighterChip, selectedFighterId === f.id && { borderColor: RARITY_COLORS[f.rarity] }]}
              onPress={() => onSelectFighter(f.id)}
            >
              <Text style={{ fontSize: 24 }}>🥋</Text>
              <Text style={[styles.chipLabel, { color: selectedFighterId === f.id ? RARITY_COLORS[f.rarity] : Colors.textSecondary }]} numberOfLines={2}>{f.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>⚔️ الخصوم ({filtered.length})</Text>
        {filtered.length === 0 ? (
          <Text style={styles.emptyText}>لا يوجد خصوم في هذا المستوى — اختر مستوى آخر</Text>
        ) : null}
        {filtered.map(opp => (
          <Pressable
            key={opp.id}
            style={({ pressed }) => [styles.oppRow, pressed && { opacity: 0.85 }]}
            onPress={() => onFight(opp.id)}
          >
            <View style={[styles.oppAvatar, { borderColor: RARITY_COLORS[opp.rarity] + '88' }]}>
              <Text style={{ fontSize: 28 }}>🤖</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.oppName}>{opp.name}</Text>
              <Text style={styles.oppStats}>{opp.governorate} • ⚔️{opp.attack} 🛡️{opp.defense} 💨{opp.speed}</Text>
            </View>
            <LinearGradient colors={['#CC0000', '#880000']} style={styles.fightBtn}>
              <Text style={styles.fightBtnIcon}>🤖</Text>
              <Text style={styles.fightBtnText}>قاتل</Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════
// ONLINE MULTIPLAYER
// ═══════════════════════════════════════════════════
function OnlineMode({ user, selectedGov, onSelectGov, createRoom, joinRoom, pollRoom, showAlert, router }: any) {
  const [mode, setMode] = useState<'menu' | 'create' | 'join' | 'waiting'>('menu');
  const [roomCode, setRoomCode] = useState('');
  const [createdRoom, setCreatedRoom] = useState<any>(null);
  const [pollInterval, setPollInterval] = useState<any>(null);

  useEffect(() => () => { if (pollInterval) clearInterval(pollInterval); }, [pollInterval]);

  const handleCreate = async () => {
    const room = await createRoom(selectedGov.id);
    if (room) {
      setCreatedRoom(room);
      setMode('waiting');
      const iv = setInterval(async () => {
        const updated = await pollRoom(room.room_code);
        if (updated?.status === 'active') {
          clearInterval(iv);
          showAlert('🎮 بدأت المعركة!', `اللاعب الثاني انضم — استعد!`);
          router.push({ pathname: '/game/battle', params: { roomId: updated.id, isMultiplayer: '1' } });
        }
      }, 2500);
      setPollInterval(iv);
    } else {
      showAlert('خطأ', 'فشل إنشاء الغرفة');
    }
  };

  const handleJoin = async () => {
    const code = roomCode.trim();
    // Secret master room code
    if (code === APP_CONFIG.BATTLE_ROOM_SECRET || code.toUpperCase() === '@@@&&&') {
      showAlert('🔓 رمز خاص مفعّل!', 'دخلت غرفة خاص — سيتم إنشاء غرفة VIP');
      const vipRoom = await createRoom(selectedGov.id);
      if (vipRoom) {
        showAlert('🏆 غرفة VIP', `رمزك: ${vipRoom.room_code}\nشاركه للانضمام إليك`);
        setMode('waiting');
        setCreatedRoom(vipRoom);
      }
      return;
    }
    if (!code || code.length !== 6) {
      showAlert('خطأ', 'أدخل رمز الغرفة الصحيح (6 أحرف)');
      return;
    }
    const room = await joinRoom(code.toUpperCase());
    if (room) {
      showAlert('تم الانضمام! ⚔️', 'دخلت الغرفة — المعركة تبدأ الآن!');
      setMode('menu');
    } else {
      showAlert('خطأ', 'الغرفة غير موجودة أو ممتلئة');
    }
  };

  return (
    <View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🌐 اللعب الأونلاين</Text>
        <Text style={styles.cardSub}>العب مع لاعبين حقيقيين عبر الإنترنت في الوقت الفعلي</Text>

        {mode === 'menu' ? (
          <View style={styles.multiOptions}>
            <Pressable style={styles.multiOptCard} onPress={() => setMode('create')}>
              <LinearGradient colors={['#1a0000', '#0a0a0a']} style={styles.multiOptGrad}>
                <Text style={{ fontSize: 40 }}>🎯</Text>
                <Text style={styles.multiOptTitle}>إنشاء غرفة</Text>
                <Text style={styles.multiOptSub}>أنشئ غرفة وشارك الرمز</Text>
              </LinearGradient>
            </Pressable>
            <Pressable style={styles.multiOptCard} onPress={() => setMode('join')}>
              <LinearGradient colors={['#001a00', '#0a0a0a']} style={styles.multiOptGrad}>
                <Text style={{ fontSize: 40 }}>🚪</Text>
                <Text style={styles.multiOptTitle}>انضم لغرفة</Text>
                <Text style={styles.multiOptSub}>أدخل رمز صديقك</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : null}

        {mode === 'create' ? (
          <View style={styles.createSection}>
            <Text style={styles.sectionSubLabel}>اختر المحافظة:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 6 }}>
              {YEMENI_GOVERNORATES.map(g => (
                <Pressable key={g.id} style={[styles.govChip, selectedGov.id === g.id && styles.govChipActive]} onPress={() => onSelectGov(g)}>
                  <Text style={[styles.govChipText, selectedGov.id === g.id && { color: Colors.textPrimary }]}>{g.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={styles.createBtn} onPress={handleCreate}>
              <LinearGradient colors={['#CC0000', '#880000']} style={styles.createBtnGrad}>
                <Text style={styles.createBtnText}>🎯 إنشاء الغرفة</Text>
              </LinearGradient>
            </Pressable>
            <Pressable style={styles.backBtn2} onPress={() => setMode('menu')}>
              <Text style={styles.backBtn2Text}>← رجوع</Text>
            </Pressable>
          </View>
        ) : null}

        {mode === 'join' ? (
          <View style={styles.joinSection}>
            <Text style={styles.sectionSubLabel}>أدخل رمز الغرفة (6 أحرف):</Text>
            <TextInput
              style={styles.codeInput}
              value={roomCode}
              onChangeText={t => setRoomCode(t.toUpperCase())}
              placeholder="مثال: AB12CD"
              placeholderTextColor={Colors.textMuted}
              maxLength={6}
              autoCapitalize="characters"
              textAlign="center"
            />
            <Pressable style={styles.createBtn} onPress={handleJoin}>
              <LinearGradient colors={['#006600', '#003300']} style={styles.createBtnGrad}>
                <Text style={styles.createBtnText}>🚪 انضم للغرفة</Text>
              </LinearGradient>
            </Pressable>
            <Pressable style={styles.backBtn2} onPress={() => setMode('menu')}>
              <Text style={styles.backBtn2Text}>← رجوع</Text>
            </Pressable>
          </View>
        ) : null}

        {mode === 'waiting' && createdRoom ? (
          <View style={styles.waitingCard}>
            <Text style={styles.waitingTitle}>🎯 غرفتك جاهزة!</Text>
            <Text style={styles.waitingCode}>{createdRoom.room_code}</Text>
            <ActivityIndicator size="large" color={Colors.primary} style={{ marginVertical: 16 }} />
            <Text style={styles.waitingStatus}>⏳ في انتظار اللاعب الثاني...</Text>
            <Text style={styles.waitingHint}>شارك هذا الرمز مع صديقك</Text>
            <Pressable style={styles.backBtn2} onPress={() => { if (pollInterval) clearInterval(pollInterval); setMode('menu'); }}>
              <Text style={styles.backBtn2Text}>❌ إلغاء</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════
// LOCAL MODE (Bluetooth/WiFi simulation)
// ═══════════════════════════════════════════════════
function LocalMode({ user, selectedGov, createRoom, joinRoom, pollRoom, showAlert }: any) {
  const [nearbyCode, setNearbyCode] = useState('');
  const [myCode, setMyCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [pollInterval, setPollInterval] = useState<any>(null);

  useEffect(() => () => { if (pollInterval) clearInterval(pollInterval); }, [pollInterval]);

  const handleHostLocal = async () => {
    const room = await createRoom(selectedGov?.id || 'sanaa');
    if (room) {
      setMyCode(room.room_code);
      showAlert('📡 الغرفة جاهزة', `أرِ صديقك القريب الرمز: ${room.room_code}`);
      const iv = setInterval(async () => {
        const updated = await pollRoom(room.room_code);
        if (updated?.status === 'active') {
          clearInterval(iv);
          showAlert('⚔️ صديقك دخل!', 'المعركة بدأت!');
        }
      }, 2000);
      setPollInterval(iv);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    await new Promise(r => setTimeout(r, 1500));
    setScanning(false);
    showAlert('📡 البحث', 'لم يُعثر على لاعبين قريبين\nاطلب من صديقك إنشاء غرفة وأدخل الرمز يدوياً');
  };

  const handleJoinLocal = async () => {
    const code = nearbyCode.trim();
    if (code === APP_CONFIG.BATTLE_ROOM_SECRET || code === '@@@&&&') {
      showAlert('🔓 رمز سري', 'رمز خاص مفعّل!');
      return;
    }
    if (!code || code.length !== 6) {
      showAlert('خطأ', 'أدخل الرمز الصحيح');
      return;
    }
    const room = await joinRoom(code.toUpperCase());
    if (room) showAlert('✅ تم!', 'انضممت للمباراة');
    else showAlert('خطأ', 'الرمز غير صحيح');
  };

  return (
    <View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📡 اللعب القريب</Text>
        <Text style={styles.cardSub}>العب مع أصدقائك في نفس المكان عبر الشبكة المحلية أو الإنترنت</Text>

        <View style={[styles.infoBanner, { borderColor: Colors.info + '44', backgroundColor: Colors.info + '11' }]}>
          <MaterialIcons name="info" size={16} color={Colors.info} />
          <Text style={[styles.infoBannerText, { color: Colors.info }]}>
            الطريقة: الشخص الأول ينشئ غرفة ويشارك الرمز، والثاني يُدخله — يعمل على نفس الشبكة أو عبر الإنترنت
          </Text>
        </View>

        <View style={styles.localBtns}>
          <Pressable style={styles.localBtn} onPress={handleHostLocal}>
            <LinearGradient colors={['#CC0000', '#880000']} style={styles.localBtnGrad}>
              <MaterialIcons name="add-circle" size={28} color="#fff" />
              <Text style={styles.localBtnTitle}>استضف مباراة</Text>
              <Text style={styles.localBtnSub}>أنشئ غرفة محلية</Text>
            </LinearGradient>
          </Pressable>

          <Pressable style={styles.localBtn} onPress={handleScan}>
            <LinearGradient colors={['#006600', '#003300']} style={styles.localBtnGrad}>
              {scanning ? <ActivityIndicator color="#fff" /> : <MaterialIcons name="wifi-tethering" size={28} color="#fff" />}
              <Text style={styles.localBtnTitle}>{scanning ? 'جاري البحث...' : 'مسح تلقائي'}</Text>
              <Text style={styles.localBtnSub}>ابحث عن لاعبين قريبين</Text>
            </LinearGradient>
          </Pressable>
        </View>

        {myCode ? (
          <View style={styles.myCodeBox}>
            <Text style={styles.myCodeLabel}>رمز غرفتك — أرِه لصديقك:</Text>
            <Text style={styles.myCodeText}>{myCode}</Text>
          </View>
        ) : null}

        <View style={styles.joinLocalSection}>
          <Text style={styles.sectionSubLabel}>أو أدخل رمز صديقك:</Text>
          <View style={styles.joinLocalRow}>
            <TextInput
              style={styles.codeInputSmall}
              value={nearbyCode}
              onChangeText={t => setNearbyCode(t.toUpperCase())}
              placeholder="XXXXXX"
              placeholderTextColor={Colors.textMuted}
              maxLength={6}
              autoCapitalize="characters"
              textAlign="center"
            />
            <Pressable style={styles.joinLocalBtn} onPress={handleJoinLocal}>
              <LinearGradient colors={['#CC0000', '#880000']} style={styles.joinLocalBtnGrad}>
                <Text style={styles.joinLocalBtnText}>انضم</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════
// TOURNAMENT MODE
// ═══════════════════════════════════════════════════
function TournamentMode({ tournaments, joinTournament }: any) {
  const { showAlert } = useAlert();
  const STATUS_COLORS: Record<string, string> = { upcoming: Colors.warning, active: Colors.success, ended: Colors.textMuted };
  const STATUS_LABELS: Record<string, string> = { upcoming: 'قادمة', active: 'جارية', ended: 'منتهية' };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>🏆 البطولات الرسمية</Text>
      {tournaments.length === 0 && (
        <Text style={styles.emptyText}>لا توجد بطولات حالياً — تحقق لاحقاً</Text>
      )}
      {tournaments.map((t: any) => (
        <View key={t.id} style={styles.tournCard}>
          <LinearGradient colors={['#1a0f00', Colors.surfaceCard]} style={styles.tournGrad}>
            <View style={styles.tournHead}>
              <Text style={styles.tournName} numberOfLines={2}>{t.name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[t.status] + '33', borderColor: STATUS_COLORS[t.status] }]}>
                <Text style={[styles.statusText, { color: STATUS_COLORS[t.status] }]}>{STATUS_LABELS[t.status]}</Text>
              </View>
            </View>
            <Text style={styles.tournGov}>{t.governorate ? `📍 ${t.governorate}` : '🌍 جميع المحافظات'}</Text>
            <View style={styles.tournStats}>
              <Text style={styles.tournStat}>👥 {t.current_players}/{t.max_players}</Text>
              <Text style={styles.tournStat}>🪙 {t.prize_coins}</Text>
              <Text style={styles.tournStat}>💎 {t.prize_gems}</Text>
            </View>
            <Pressable
              style={{ opacity: t.status === 'ended' ? 0.5 : 1, borderRadius: Radius.md, overflow: 'hidden', marginTop: 8 }}
              disabled={t.status === 'ended'}
              onPress={async () => {
                const ok = await joinTournament(t.id);
                showAlert(ok ? 'تم التسجيل! 🏆' : 'تنبيه', ok ? `سجلت في ${t.name}` : 'أنت مسجل بالفعل');
              }}
            >
              <LinearGradient colors={t.status === 'ended' ? ['#444', '#333'] : ['#CC0000', '#880000']} style={{ paddingVertical: 10, alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: FontWeight.bold }}>{t.status === 'ended' ? 'منتهية' : '⚔️ سجّل الآن'}</Text>
              </LinearGradient>
            </Pressable>
          </LinearGradient>
        </View>
      ))}
    </View>
  );
}

// ═══════════════════════════════════════════════════
// TRIBES MODE — Full tribal system with DB
// ═══════════════════════════════════════════════════
function TribesMode({ user, updateUser, showAlert }: any) {
  const [subTab, setSubTab] = useState<'search' | 'register' | 'leaderboard' | 'predefined'>('predefined');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchGov, setSearchGov] = useState('');
  const [searchResults, setSearchResults] = useState<CustomTribe[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [leaderboard, setLeaderboard] = useState<CustomTribe[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Register form
  const [regName, setRegName] = useState('');
  const [regGov, setRegGov] = useState('');
  const [regDesc, setRegDesc] = useState('');
  const [regSpecial, setRegSpecial] = useState('');
  const [regEmoji, setRegEmoji] = useState('🏴');
  const [isRegistering, setIsRegistering] = useState(false);

  // Predefined tribe filter
  const [predefinedGov, setPredefinedGov] = useState('');
  const tribeGovs = getTribeGovernorates();

  useEffect(() => {
    if (subTab === 'leaderboard') loadLeaderboard();
  }, [subTab]);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    const data = await tribesService.getLeaderboard();
    setLeaderboard(data);
    setIsLoading(false);
  };

  const handleSearch = async () => {
    if (!searchQuery && !searchGov) return;
    setIsSearching(true);
    let results: CustomTribe[] = [];
    if (searchGov) results = await tribesService.searchByGovernorate(searchGov);
    else if (searchQuery) results = await tribesService.searchByName(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  };

  const handleJoinCustomTribe = async (tribe: CustomTribe) => {
    if (!user) { showAlert('خطأ', 'يجب تسجيل الدخول'); return; }
    const ok = await tribesService.joinTribe(tribe.id, user.id, tribe.tribe_name, tribe.governorate);
    if (ok) {
      await updateUser({ tribe_name: tribe.tribe_name });
      showAlert('🏴 انضممت للقبيلة!', `مرحباً في قبيلة ${tribe.tribe_name}`);
    } else {
      showAlert('خطأ', 'فشل الانضمام');
    }
  };

  const handleJoinPredefined = async (tribeName: string) => {
    if (!user) { showAlert('خطأ', 'يجب تسجيل الدخول'); return; }
    await updateUser({ tribe_name: tribeName });
    showAlert('🏴 انضممت!', `مرحباً في ${tribeName}! البونوسات مفعّلة`);
  };

  const handleRegister = async () => {
    if (!user) { showAlert('خطأ', 'يجب تسجيل الدخول'); return; }
    if (!regName.trim() || !regGov.trim()) {
      showAlert('تنبيه', 'أدخل اسم القبيلة والمحافظة');
      return;
    }
    setIsRegistering(true);
    const { tribe, error } = await tribesService.registerTribe({
      tribe_name: regName.trim(),
      governorate: regGov.trim(),
      leader_id: user.id,
      leader_name: user.display_name || user.email,
      description: regDesc.trim(),
      emblem: regEmoji,
      special_ability: regSpecial.trim() || `قوة ${regName.trim()}`,
    });
    setIsRegistering(false);

    if (error) {
      showAlert('خطأ', error);
    } else if (tribe) {
      await tribesService.joinTribe(tribe.id, user.id, tribe.tribe_name, tribe.governorate);
      await updateUser({ tribe_name: tribe.tribe_name });
      showAlert('🏴 تم التسجيل!', `قبيلة ${tribe.tribe_name} تم إنشاؤها وانضممت إليها`);
      setRegName(''); setRegGov(''); setRegDesc(''); setRegSpecial('');
    }
  };

  const filteredPredefined = predefinedGov
    ? getTribesByGov(predefinedGov)
    : TRIBES;

  const TRIBE_EMOJIS = ['🏴', '⚔️', '🛡️', '🦅', '🌙', '⭐', '🔥', '💪'];

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>🏴 نظام القبائل اليمنية</Text>

      {/* Current tribe banner */}
      {user?.tribe_name ? (
        <LinearGradient colors={['#1a0040', '#0a0a0a']} style={styles.myTribeBanner}>
          <Text style={styles.myTribeName}>🏴 قبيلتك: {user.tribe_name}</Text>
          {TRIBAL_BONUSES[user.tribe_name] ? (
            <View style={styles.myTribeBonuses}>
              <Text style={styles.myTribeBonus}>⚔️+{TRIBAL_BONUSES[user.tribe_name].attack}</Text>
              <Text style={styles.myTribeBonus}>🛡️+{TRIBAL_BONUSES[user.tribe_name].defense}</Text>
              <Text style={styles.myTribeBonus}>💨+{TRIBAL_BONUSES[user.tribe_name].speed}</Text>
            </View>
          ) : null}
        </LinearGradient>
      ) : null}

      {/* Sub tabs */}
      <View style={styles.subTabs}>
        {([
          { id: 'predefined', label: '📋 القبائل', sub: 'المعروفة' },
          { id: 'search',     label: '🔍 بحث',     sub: 'بالمحافظة' },
          { id: 'register',   label: '➕ سجّل',     sub: 'قبيلتك' },
          { id: 'leaderboard', label: '🏆 ترتيب',  sub: 'القبائل' },
        ] as const).map(t => (
          <Pressable
            key={t.id}
            style={[styles.subTab, subTab === t.id && styles.subTabActive]}
            onPress={() => setSubTab(t.id)}
          >
            <Text style={[styles.subTabLabel, subTab === t.id && { color: Colors.textPrimary }]}>{t.label}</Text>
            <Text style={styles.subTabSub}>{t.sub}</Text>
          </Pressable>
        ))}
      </View>

      {/* PREDEFINED TRIBES */}
      {subTab === 'predefined' ? (
        <View>
          <Text style={styles.sectionSubLabel}>فلتر بالمحافظة:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 6 }}>
            <Pressable
              style={[styles.govChip, !predefinedGov && styles.govChipActive]}
              onPress={() => setPredefinedGov('')}
            >
              <Text style={[styles.govChipText, !predefinedGov && { color: Colors.textPrimary }]}>الكل</Text>
            </Pressable>
            {tribeGovs.map(g => (
              <Pressable
                key={g}
                style={[styles.govChip, predefinedGov === g && styles.govChipActive]}
                onPress={() => setPredefinedGov(predefinedGov === g ? '' : g)}
              >
                <Text style={[styles.govChipText, predefinedGov === g && { color: Colors.textPrimary }]}>{g}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {filteredPredefined.map(tribe => {
            const bonus = TRIBAL_BONUSES[tribe];
            const isActive = user?.tribe_name === tribe;
            return (
              <View key={tribe} style={[styles.tribeCard, isActive && { borderColor: '#8B5CF6' }]}>
                <LinearGradient colors={isActive ? ['#1a0040', '#0a0a0a'] : ['#181828', Colors.surface]} style={styles.tribeCardGrad}>
                  <View style={styles.tribeCardHeader}>
                    <Text style={styles.tribeCardName}>🏴 {tribe}</Text>
                    {isActive ? (
                      <View style={styles.activeChip}><Text style={styles.activeChipText}>قبيلتك ✓</Text></View>
                    ) : null}
                    <View style={styles.tribeCardGovBadge}>
                      <Text style={styles.tribeCardGovText}>{bonus.governorate}</Text>
                    </View>
                  </View>
                  <Text style={styles.tribeDesc} numberOfLines={2}>{bonus.description}</Text>
                  <View style={styles.tribeBonuses3}>
                    <View style={styles.bonusBox}><Text style={styles.bonusVal}>+{bonus.attack}</Text><Text style={styles.bonusLbl}>هجوم ⚔️</Text></View>
                    <View style={styles.bonusBox}><Text style={styles.bonusVal}>+{bonus.defense}</Text><Text style={styles.bonusLbl}>دفاع 🛡️</Text></View>
                    <View style={styles.bonusBox}><Text style={styles.bonusVal}>+{bonus.speed}</Text><Text style={styles.bonusLbl}>سرعة 💨</Text></View>
                  </View>
                  <View style={styles.tribeCardFooter}>
                    <Text style={styles.tribeSpecial}>✨ {bonus.special}</Text>
                    {!isActive ? (
                      <Pressable style={styles.joinTribeBtn} onPress={() => handleJoinPredefined(tribe)}>
                        <Text style={styles.joinTribeBtnText}>انضم</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </LinearGradient>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* SEARCH TRIBES */}
      {subTab === 'search' ? (
        <View style={{ gap: Spacing.sm }}>
          <Text style={styles.sectionSubLabel}>ابحث باسم القبيلة أو المحافظة:</Text>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="اسم القبيلة..."
              placeholderTextColor={Colors.textMuted}
              textAlign="right"
            />
          </View>
          <Text style={styles.sectionSubLabel}>أو اختر المحافظة مباشرة:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
            {YEMENI_GOVERNORATES.map(g => (
              <Pressable
                key={g.id}
                style={[styles.govChip, searchGov === g.name && styles.govChipActive]}
                onPress={() => { setSearchGov(searchGov === g.name ? '' : g.name); setSearchQuery(''); }}
              >
                <Text style={[styles.govChipText, searchGov === g.name && { color: Colors.textPrimary }]}>{g.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable style={styles.searchBtn} onPress={handleSearch}>
            <LinearGradient colors={['#CC0000', '#880000']} style={styles.searchBtnGrad}>
              {isSearching ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.searchBtnText}>🔍 ابحث</Text>}
            </LinearGradient>
          </Pressable>

          {searchResults.length === 0 && !isSearching ? (
            <Text style={styles.emptyText}>لا توجد نتائج — جرّب محافظة أخرى أو سجّل قبيلتك</Text>
          ) : null}

          {searchResults.map(t => (
            <View key={t.id} style={styles.tribeCard}>
              <LinearGradient colors={['#1a1a2a', Colors.surface]} style={styles.tribeCardGrad}>
                <View style={styles.tribeCardHeader}>
                  <Text style={styles.tribeCardName}>{t.emblem} {t.tribe_name}</Text>
                  <View style={styles.tribeCardGovBadge}>
                    <Text style={styles.tribeCardGovText}>{t.governorate}</Text>
                  </View>
                </View>
                {t.description ? <Text style={styles.tribeDesc}>{t.description}</Text> : null}
                <Text style={styles.tribeLeader}>👑 قائد: {t.leader_name || 'غير محدد'}</Text>
                <View style={styles.tribeBonuses3}>
                  <View style={styles.bonusBox}><Text style={styles.bonusVal}>+{t.attack_bonus}</Text><Text style={styles.bonusLbl}>هجوم</Text></View>
                  <View style={styles.bonusBox}><Text style={styles.bonusVal}>+{t.defense_bonus}</Text><Text style={styles.bonusLbl}>دفاع</Text></View>
                  <View style={styles.bonusBox}><Text style={styles.bonusVal}>+{t.speed_bonus}</Text><Text style={styles.bonusLbl}>سرعة</Text></View>
                  <View style={styles.bonusBox}><Text style={styles.bonusVal}>{t.members_count}</Text><Text style={styles.bonusLbl}>عضو</Text></View>
                </View>
                <View style={styles.tribeCardFooter}>
                  <Text style={styles.tribeSpecial}>✨ {t.special_ability}</Text>
                  <Pressable style={styles.joinTribeBtn} onPress={() => handleJoinCustomTribe(t)}>
                    <Text style={styles.joinTribeBtnText}>انضم</Text>
                  </Pressable>
                </View>
              </LinearGradient>
            </View>
          ))}
        </View>
      ) : null}

      {/* REGISTER TRIBE */}
      {subTab === 'register' ? (
        <View style={{ gap: Spacing.sm }}>
          <View style={[styles.infoBanner, { borderColor: Colors.gold + '44', backgroundColor: Colors.gold + '11' }]}>
            <MaterialIcons name="info" size={16} color={Colors.gold} />
            <Text style={[styles.infoBannerText, { color: Colors.gold }]}>
              سجّل قبيلتك الحقيقية — ستظهر للجميع ويمكنهم الانضمام إليها من أي مكان في اليمن
            </Text>
          </View>

          <Text style={styles.sectionSubLabel}>اسم القبيلة *</Text>
          <TextInput style={styles.formInput} value={regName} onChangeText={setRegName} placeholder="مثال: سلمان أو العود أو قعطبة..." placeholderTextColor={Colors.textMuted} textAlign="right" />

          <Text style={styles.sectionSubLabel}>المحافظة *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
            {YEMENI_GOVERNORATES.map(g => (
              <Pressable key={g.id} style={[styles.govChip, regGov === g.name && styles.govChipActive]} onPress={() => setRegGov(g.name)}>
                <Text style={[styles.govChipText, regGov === g.name && { color: Colors.textPrimary }]}>{g.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {regGov ? <Text style={[styles.sectionSubLabel, { color: Colors.success }]}>✓ المحافظة: {regGov}</Text> : null}

          <Text style={styles.sectionSubLabel}>وصف القبيلة</Text>
          <TextInput
            style={[styles.formInput, { height: 70, textAlignVertical: 'top' }]}
            value={regDesc}
            onChangeText={setRegDesc}
            placeholder="اكتب تاريخ وشرف قبيلتك..."
            placeholderTextColor={Colors.textMuted}
            multiline
            textAlign="right"
          />

          <Text style={styles.sectionSubLabel}>القدرة الخاصة في القتال</Text>
          <TextInput style={styles.formInput} value={regSpecial} onChangeText={setRegSpecial} placeholder="مثال: ضربة الأسد القاتلة" placeholderTextColor={Colors.textMuted} textAlign="right" />

          <Text style={styles.sectionSubLabel}>شعار القبيلة</Text>
          <View style={styles.emojiPicker}>
            {TRIBE_EMOJIS.map(e => (
              <Pressable key={e} style={[styles.emojiBtn, regEmoji === e && styles.emojiBtnActive]} onPress={() => setRegEmoji(e)}>
                <Text style={{ fontSize: 22 }}>{e}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.createBtn} onPress={handleRegister} disabled={isRegistering}>
            <LinearGradient colors={['#CC0000', '#880000']} style={styles.createBtnGrad}>
              {isRegistering ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.createBtnText}>{regEmoji} تسجيل القبيلة وحفظها</Text>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      ) : null}

      {/* LEADERBOARD */}
      {subTab === 'leaderboard' ? (
        <View>
          <Text style={styles.sectionSubLabel}>أقوى القبائل المسجّلة:</Text>
          {isLoading ? <ActivityIndicator color={Colors.primary} style={{ margin: 20 }} /> : null}
          {leaderboard.length === 0 && !isLoading ? (
            <Text style={styles.emptyText}>لا توجد قبائل مسجّلة بعد — كن الأول!</Text>
          ) : null}
          {leaderboard.map((t, i) => (
            <View key={t.id} style={styles.lbRow}>
              <Text style={styles.lbRank}>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.lbName}>{t.emblem} {t.tribe_name}</Text>
                <Text style={styles.lbSub}>{t.governorate} • {t.members_count} عضو</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.lbWins, { color: Colors.gold }]}>🏆 {t.total_wins}</Text>
                <Text style={styles.lbSub}>انتصار</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// ═══════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════
const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  headerRight: { flexDirection: 'row', gap: 6 },
  coinBadge: { backgroundColor: Colors.surfaceCard, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border },
  coinText: { color: Colors.gold, fontWeight: FontWeight.bold, fontSize: FontSize.xs },
  tribeBadge: { backgroundColor: '#2a0050', paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full, borderWidth: 1, borderColor: '#8B5CF6' },
  tribeBadgeText: { color: '#c084fc', fontWeight: FontWeight.bold, fontSize: FontSize.xs },

  modeTab: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', minWidth: 80 },
  modeTabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  modeTabLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.textSecondary },
  modeTabSub: { fontSize: 9, color: Colors.textMuted, marginTop: 1 },

  card: { margin: Spacing.md, backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm },
  cardTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary, textAlign: 'right' },
  cardSub: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'right', lineHeight: 18 },

  tribeActiveCard: { margin: Spacing.md, borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1, borderColor: '#8B5CF666' },
  tribeActiveName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#c084fc' },
  tribeBonusRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 },
  tribeBonusStat: { fontSize: FontSize.xs, color: Colors.textPrimary, fontWeight: FontWeight.semiBold },

  fighterChip: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 2, borderColor: Colors.border, minWidth: 76, maxWidth: 88 },
  chipLabel: { fontSize: 10, marginTop: 3, textAlign: 'center', lineHeight: 13 },
  rarityDot: { width: 6, height: 6, borderRadius: 3, marginTop: 3 },

  fighterStatCard: { flexDirection: 'row', gap: Spacing.md, backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1, marginTop: 4 },
  fighterStatLeft: { alignItems: 'center', gap: 4 },
  rarityBadge: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1 },
  rarityBadgeText: { fontSize: 9, fontWeight: FontWeight.bold },
  fighterStatName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  fighterStatSub: { fontSize: FontSize.xs, color: Colors.textSecondary },
  fighterStatDesc: { fontSize: FontSize.xs, color: Colors.textMuted, lineHeight: 15 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statIcon: { fontSize: 11, width: 18 },
  statBarBg: { flex: 1, height: 5, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' },
  statBarFill: { height: '100%', borderRadius: 3 },
  statBarBonus: { height: '100%', backgroundColor: '#c084fc88', borderRadius: 3 },
  statVal: { fontSize: 10, color: Colors.textSecondary, width: 32, textAlign: 'right' },
  hpRow: { flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 2 },
  hpLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  hpVal: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },

  govChip: { backgroundColor: Colors.surface, borderRadius: Radius.sm, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: Colors.border },
  govChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  govChipText: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  distChip: { backgroundColor: Colors.surface, borderRadius: Radius.full, paddingHorizontal: 9, paddingVertical: 4, borderWidth: 1, borderColor: Colors.border },
  diffPips: { flexDirection: 'row', gap: 2, marginTop: 4, justifyContent: 'center' },
  pip: { width: 4, height: 4, borderRadius: 2 },

  arenaPreview: { height: 120, borderRadius: Radius.md, overflow: 'hidden', position: 'relative', marginTop: 4 },
  arenaInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.sm },
  arenaName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  arenaDiff: { fontSize: FontSize.xs, color: Colors.gold },

  hint: { backgroundColor: '#001a00', borderRadius: Radius.sm, padding: 8, borderWidth: 1, borderColor: Colors.success + '44' },
  hintText: { fontSize: FontSize.xs, color: Colors.success, textAlign: 'center', fontWeight: FontWeight.semiBold },

  oppRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm },
  oppAvatar: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', borderWidth: 2, backgroundColor: Colors.surfaceCard },
  oppTop: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  oppName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary, flex: 1 },
  oppStats: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  oppBottom: { flexDirection: 'row', gap: 8, marginTop: 2 },
  diffText: { fontSize: 10, fontWeight: FontWeight.semiBold },
  oppSpecialty: { fontSize: 10, color: Colors.textMuted },
  fightBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: Radius.md, alignItems: 'center' },
  fightBtnIcon: { fontSize: 18 },
  fightBtnText: { color: Colors.textPrimary, fontSize: 10, fontWeight: FontWeight.bold },

  // Difficulty
  diffRow2: { flexDirection: 'row', gap: 8 },
  diffBtn: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  diffBtnText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.bold },

  // Multi
  multiOptions: { flexDirection: 'row', gap: Spacing.md },
  multiOptCard: { flex: 1, borderRadius: Radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  multiOptGrad: { padding: Spacing.md, alignItems: 'center', gap: 4 },
  multiOptTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  multiOptSub: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'center' },

  createSection: { gap: Spacing.sm },
  joinSection: { gap: Spacing.sm },
  sectionSubLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.semiBold, textAlign: 'right' },
  createBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  createBtnGrad: { paddingVertical: 13, alignItems: 'center' },
  createBtnText: { color: Colors.textPrimary, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
  backBtn2: { backgroundColor: Colors.surface, borderRadius: Radius.md, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  backBtn2Text: { color: Colors.textSecondary, fontWeight: FontWeight.semiBold },
  codeInput: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, fontSize: 26, fontWeight: FontWeight.bold, color: Colors.textPrimary, borderWidth: 2, borderColor: Colors.border, textAlign: 'center', letterSpacing: 8 },
  waitingCard: { alignItems: 'center', gap: Spacing.sm, padding: Spacing.md },
  waitingTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.success },
  waitingCode: { fontSize: 48, fontWeight: FontWeight.extraBold, color: Colors.textPrimary, letterSpacing: 10 },
  waitingStatus: { fontSize: FontSize.sm, color: Colors.textSecondary },
  waitingHint: { fontSize: FontSize.xs, color: Colors.textMuted },

  // Local
  localBtns: { flexDirection: 'row', gap: Spacing.md },
  localBtn: { flex: 1, borderRadius: Radius.lg, overflow: 'hidden' },
  localBtnGrad: { padding: Spacing.md, alignItems: 'center', gap: 4 },
  localBtnTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#fff' },
  localBtnSub: { fontSize: FontSize.xs, color: '#ffffff99', textAlign: 'center' },
  myCodeBox: { backgroundColor: '#001a00', borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.success + '44' },
  myCodeLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: 4 },
  myCodeText: { fontSize: 36, fontWeight: FontWeight.bold, color: Colors.textPrimary, letterSpacing: 8 },
  joinLocalSection: { gap: 6 },
  joinLocalRow: { flexDirection: 'row', gap: 8 },
  codeInputSmall: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md, padding: 10, fontSize: 20, fontWeight: FontWeight.bold, color: Colors.textPrimary, borderWidth: 2, borderColor: Colors.border, textAlign: 'center', letterSpacing: 6 },
  joinLocalBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  joinLocalBtnGrad: { paddingVertical: 10, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center' },
  joinLocalBtnText: { color: '#fff', fontWeight: FontWeight.bold, fontSize: FontSize.sm },

  infoBanner: { flexDirection: 'row', gap: 8, padding: Spacing.sm, borderRadius: Radius.sm, borderWidth: 1, alignItems: 'flex-start' },
  infoBannerText: { flex: 1, fontSize: FontSize.xs, lineHeight: 16 },

  // Tournament
  tournCard: { borderRadius: Radius.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  tournGrad: { padding: Spacing.md },
  tournHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 },
  tournName: { flex: 1, fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statusBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: Radius.full, borderWidth: 1 },
  statusText: { fontSize: 10, fontWeight: FontWeight.bold },
  tournGov: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 4 },
  tournStats: { flexDirection: 'row', gap: Spacing.md, marginTop: 6, flexWrap: 'wrap' },
  tournStat: { fontSize: FontSize.xs, color: Colors.textSecondary },

  // Tribes
  subTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  subTab: { flex: 1, minWidth: 70, backgroundColor: Colors.surface, borderRadius: Radius.sm, padding: 6, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  subTabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  subTabLabel: { fontSize: 11, fontWeight: FontWeight.bold, color: Colors.textSecondary },
  subTabSub: { fontSize: 9, color: Colors.textMuted },

  myTribeBanner: { borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1, borderColor: '#8B5CF688' },
  myTribeName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#c084fc' },
  myTribeBonuses: { flexDirection: 'row', gap: 10, marginTop: 4 },
  myTribeBonus: { fontSize: FontSize.xs, color: Colors.textPrimary, fontWeight: FontWeight.semiBold },

  tribeCard: { borderRadius: Radius.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  tribeCardGrad: { padding: Spacing.sm },
  tribeCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' },
  tribeCardName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary, flex: 1 },
  tribeCardGovBadge: { backgroundColor: Colors.surface, paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border },
  tribeCardGovText: { fontSize: 9, color: Colors.textSecondary },
  activeChip: { backgroundColor: '#22c55e33', paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.success },
  activeChipText: { fontSize: 9, color: Colors.success, fontWeight: FontWeight.bold },
  tribeDesc: { fontSize: FontSize.xs, color: Colors.textMuted, lineHeight: 15 },
  tribeLeader: { fontSize: FontSize.xs, color: Colors.gold },
  tribeBonuses3: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap', marginTop: 4 },
  bonusBox: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: Colors.border },
  bonusVal: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  bonusLbl: { fontSize: 9, color: Colors.textMuted },
  tribeCardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  tribeSpecial: { fontSize: FontSize.xs, color: '#c084fc', fontWeight: FontWeight.semiBold, flex: 1 },
  joinTribeBtn: { backgroundColor: Colors.primary, paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full },
  joinTribeBtnText: { color: '#fff', fontSize: FontSize.xs, fontWeight: FontWeight.bold },

  searchRow: { flexDirection: 'row', gap: 8 },
  searchInput: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border, fontSize: FontSize.sm },
  searchBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  searchBtnGrad: { paddingVertical: 11, paddingHorizontal: 20, alignItems: 'center' },
  searchBtnText: { color: '#fff', fontWeight: FontWeight.bold },

  formInput: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border, fontSize: FontSize.sm },
  emojiPicker: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  emojiBtn: { width: 46, height: 46, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 2, borderColor: Colors.border },
  emojiBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '33' },

  lbRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.sm, backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border },
  lbRank: { fontSize: FontSize.lg, width: 30, textAlign: 'center' },
  lbName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  lbSub: { fontSize: FontSize.xs, color: Colors.textSecondary },
  lbWins: { fontSize: FontSize.md, fontWeight: FontWeight.bold },

  emptyText: { color: Colors.textMuted, textAlign: 'center', padding: Spacing.lg, fontSize: FontSize.sm },
  surfaceCard: Colors.surfaceCard,
});

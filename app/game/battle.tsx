import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, ScrollView,
  Dimensions, Platform, Vibration,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAlert } from '@/template';
import { useAuth } from '@/hooks/useAuth';
import { FIGHTERS, WEAPONS } from '@/constants/config';
import {
  initBattleState, processPlayerAction, TRIBAL_BONUSES, TRIBES,
  BattleState, BattleAction, BattleLogEntry,
} from '@/services/battleEngine';
import { battleService } from '@/services/supabaseService';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { Audio } from 'expo-av';

const { width, height } = Dimensions.get('window');

// ─── Fighter Images Map ──────────────────────────────
const FIGHTER_IMAGES: Record<string, any> = {
  sanaa_legend:        require('@/assets/images/fighter_legend.png'),
  maadyakrib:          require('@/assets/images/fighter_legend.png'),
  antar:               require('@/assets/images/fighter_legend.png'),
  shams:               require('@/assets/images/fighter_legend.png'),
  khaled_ibn_waleed_y: require('@/assets/images/fighter_legend.png'),
  aden_sea:            require('@/assets/images/fighter_aden.png'),
  aden_pirate:         require('@/assets/images/fighter_aden.png'),
  hodeidah_wave:       require('@/assets/images/fighter_aden.png'),
  hodeidah_fisherman:  require('@/assets/images/fighter_aden.png'),
  dhale_fire:          require('@/assets/images/fighter_tribal.png'),
  dhale_guardian:      require('@/assets/images/fighter_tribal.png'),
  saada_iron:          require('@/assets/images/fighter_tribal.png'),
  saada_defender:      require('@/assets/images/fighter_tribal.png'),
  marib_guard:         require('@/assets/images/fighter_tribal.png'),
  marib_titan:         require('@/assets/images/fighter_tribal.png'),
};

function getFighterImage(fighterId: string) {
  return FIGHTER_IMAGES[fighterId] || require('@/assets/images/fighter_sanaa.png');
}

// ─── Action Buttons Config ───────────────────────────
const ACTIONS: { id: BattleAction; label: string; emoji: string; color: string; description: string }[] = [
  { id: 'normal_attack',  label: 'هجوم عادي',   emoji: '⚔️',  color: '#CC0000', description: 'ضربة متوازنة موثوقة' },
  { id: 'heavy_attack',   label: 'هجوم ثقيل',   emoji: '🔥',  color: '#FF6600', description: 'ضرر عالٍ لكن قد يخطئ' },
  { id: 'special_attack', label: 'هجوم خاص',    emoji: '💥',  color: '#8B5CF6', description: 'هجوم أسطوري — كولداون 3' },
  { id: 'defend',         label: 'دفاع',         emoji: '🛡️',  color: '#3B82F6', description: 'يرفع درعك لجولتين' },
  { id: 'counter',        label: 'مضاد',         emoji: '🌪️',  color: '#F59E0B', description: 'ضربة مضادة مع بوست' },
  { id: 'dodge',          label: 'تحاشٍ',        emoji: '💨',  color: '#22C55E', description: 'تجنب + حماية جزئية' },
];

const RARITY_COLORS: Record<string, string> = {
  legendary: '#FFD700', epic: '#8B5CF6', rare: '#3B82F6', common: '#666',
};

export default function BattleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { user, updateUser } = useAuth();
  const params = useLocalSearchParams<{ opponentId?: string; governorate?: string; tribe?: string }>();

  const playerFighter = FIGHTERS.find(f => f.id === (user?.selected_fighter || 'sanaa_legend')) || FIGHTERS[0];
  const opponentFighter = FIGHTERS.find(f => f.id === (params.opponentId || 'aden_sea')) || FIGHTERS[1];
  const playerWeapon = WEAPONS.find(w => w.id === (user?.selected_weapon || 'janbiya_basic'));
  const playerTribe = params.tribe || user?.tribe_name;
  const opponentTribeRef = useRef(TRIBES[Math.floor(Math.random() * TRIBES.length)]);
  const opponentTribe = opponentTribeRef.current;

  const playerWeaponBonus = playerWeapon?.attack || 0;
  const opponentWeaponBonus = 10 + Math.floor(Math.random() * 20);

  const [battleState, setBattleState] = useState<BattleState>(() =>
    initBattleState(playerFighter, opponentFighter, playerWeaponBonus, opponentWeaponBonus, playerTribe || undefined, opponentTribe)
  );
  const [isAnimating, setIsAnimating] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastActionText, setLastActionText] = useState('⚔️ المعركة بدأت!');
  const [critEffect, setCritEffect] = useState(false);

  // ─── Animations ───────────────────────────────────
  const playerShake = useRef(new Animated.Value(0)).current;
  const opponentShake = useRef(new Animated.Value(0)).current;
  const playerScale = useRef(new Animated.Value(1)).current;
  const opponentScale = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const critFlash = useRef(new Animated.Value(0)).current;
  const playerHpAnim = useRef(new Animated.Value(1)).current;
  const opponentHpAnim = useRef(new Animated.Value(1)).current;
  const playerHpPrevRef = useRef(battleState.playerMaxHp);
  const opponentHpPrevRef = useRef(battleState.opponentMaxHp);
  const dmgBounce = useRef(new Animated.Value(0)).current;
  const logScrollRef = useRef<ScrollView>(null);

  // ─── Sound Refs ───────────────────────────────────
  const attackSound = useRef<Audio.Sound | null>(null);
  const critSound = useRef<Audio.Sound | null>(null);
  const winSound = useRef<Audio.Sound | null>(null);

  // Initialize audio
  useEffect(() => {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true }).catch(() => {});
    return () => {
      attackSound.current?.unloadAsync().catch(() => {});
      critSound.current?.unloadAsync().catch(() => {});
      winSound.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const playHitSound = useCallback(async (isCritical: boolean) => {
    try {
      // Use system sounds via Vibration as audio fallback
      if (Platform.OS !== 'web') {
        Vibration.vibrate(isCritical ? [0, 60, 30, 80] : [0, 40]);
      }
    } catch (_) {}
  }, []);

  const playWinSound = useCallback(async () => {
    try {
      if (Platform.OS !== 'web') {
        Vibration.vibrate([0, 100, 50, 100, 50, 200]);
      }
    } catch (_) {}
  }, []);

  // ─── HP Bar Animations ────────────────────────────
  useEffect(() => {
    const playerRatio = Math.max(0, battleState.playerHp / battleState.playerMaxHp);
    const opponentRatio = Math.max(0, battleState.opponentHp / battleState.opponentMaxHp);

    Animated.parallel([
      Animated.spring(playerHpAnim, {
        toValue: playerRatio,
        useNativeDriver: false,
        tension: 80,
        friction: 12,
      }),
      Animated.spring(opponentHpAnim, {
        toValue: opponentRatio,
        useNativeDriver: false,
        tension: 80,
        friction: 12,
      }),
    ]).start();
  }, [battleState.playerHp, battleState.opponentHp]);

  useEffect(() => {
    if (battleState.status !== 'fighting' && !battleEnded) {
      setBattleEnded(true);
      handleBattleEnd(battleState);
      if (battleState.status === 'player_won') playWinSound();
    }
  }, [battleState.status]);

  // ─── Hit Animations ───────────────────────────────
  const animateHit = useCallback((target: 'player' | 'opponent', critical: boolean) => {
    const shakeAnim = target === 'player' ? playerShake : opponentShake;
    const scaleAnim = target === 'player' ? playerScale : opponentScale;

    playHitSound(critical);

    if (critical) {
      setCritEffect(true);
      Animated.sequence([
        Animated.timing(critFlash, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(critFlash, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start(() => setCritEffect(false));
    }

    Animated.sequence([
      Animated.timing(flashAnim, { toValue: critical ? 0.7 : 0.3, duration: 50, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();

    Animated.parallel([
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: critical ? 20 : 12, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: critical ? -20 : -12, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: critical ? 15 : 8, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: critical ? -10 : -5, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: critical ? 0.75 : 0.88, duration: 90, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: critical ? 1.12 : 1.05, duration: 110, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1.0, duration: 90, useNativeDriver: true }),
      ]),
    ]).start();

    // Damage bounce
    Animated.sequence([
      Animated.timing(dmgBounce, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(dmgBounce, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [playHitSound]);

  const handleAction = useCallback((action: BattleAction) => {
    if (isAnimating || battleState.status !== 'fighting') return;
    if (action === 'special_attack' && battleState.specialCooldown > 0) {
      showAlert('🔄 كولداون', `الهجوم الخاص متاح بعد ${battleState.specialCooldown} جولات`);
      return;
    }

    setIsAnimating(true);
    const newState = processPlayerAction(
      battleState, action, playerFighter, opponentFighter,
      playerWeaponBonus, opponentWeaponBonus, playerTribe || undefined, opponentTribe,
    );
    setBattleState(newState);

    const logs = newState.log;
    const lastPlayerLog = [...logs].reverse().find(l => l.attacker === 'player');
    const lastOpponentLog = [...logs].reverse().find(l => l.attacker === 'opponent');

    if (lastPlayerLog) {
      setLastActionText(`${lastPlayerLog.emoji} ${lastPlayerLog.message}`);
      if (lastPlayerLog.damage > 0) {
        setTimeout(() => animateHit('opponent', lastPlayerLog.critical), 80);
      }
    }
    if (lastOpponentLog && lastOpponentLog.damage > 0) {
      setTimeout(() => animateHit('player', lastOpponentLog.critical), 420);
    }

    setTimeout(() => {
      setIsAnimating(false);
      logScrollRef.current?.scrollToEnd({ animated: true });
    }, 750);
  }, [isAnimating, battleState, playerFighter, opponentFighter, animateHit]);

  const handleBattleEnd = async (finalState: BattleState) => {
    if (!user) return;
    setIsSaving(true);
    const isWin = finalState.status === 'player_won';
    const isDraw = finalState.status === 'draw';
    const coinsEarned = isWin ? Math.floor(Math.random() * 150) + 80 : isDraw ? 25 : 12;
    const xpEarned = isWin ? Math.floor(Math.random() * 300) + 150 : 60;

    await battleService.recordBattle({
      user_id: user.id,
      opponent_name: opponentFighter.name,
      result: finalState.status === 'player_won' ? 'win' : finalState.status === 'opponent_won' ? 'lose' : 'draw',
      duration: finalState.round * 30,
      coins_earned: coinsEarned,
      xp_earned: xpEarned,
      governorate: params.governorate || '',
      fighter_used: playerFighter.id,
      weapon_used: user.selected_weapon,
    });

    const newXp = (user.xp || 0) + xpEarned;
    const newLevel = Math.floor(newXp / 500) + 1;
    const rank = newLevel >= 50 ? 'أسطوري' : newLevel >= 30 ? 'خبير' : newLevel >= 15 ? 'متقدم' : newLevel >= 5 ? 'محترف' : 'مبتدئ';
    await updateUser({
      coins: (user.coins || 0) + coinsEarned,
      xp: newXp,
      wins: isWin ? (user.wins || 0) + 1 : (user.wins || 0),
      losses: !isWin && !isDraw ? (user.losses || 0) + 1 : (user.losses || 0),
      level: newLevel,
      rank,
    });
    setIsSaving(false);
  };

  // ─── Derived Values ───────────────────────────────
  const playerHpPct = Math.max(0, battleState.playerHp / battleState.playerMaxHp);
  const opponentHpPct = Math.max(0, battleState.opponentHp / battleState.opponentMaxHp);
  const playerHpColor = playerHpPct > 0.6 ? Colors.success : playerHpPct > 0.3 ? Colors.warning : Colors.error;
  const opponentHpColor = opponentHpPct > 0.6 ? Colors.success : opponentHpPct > 0.3 ? Colors.warning : Colors.error;

  const playerHpWidth = playerHpAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const opponentHpWidth = opponentHpAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const dmgScaleY = dmgBounce.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1.2, 0] });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Critical Flash Screen Effect */}
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.critFlashOverlay, { opacity: critFlash }]}
        pointerEvents="none"
      />
      {/* Normal Hit Flash */}
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.flashOverlay, { opacity: flashAnim }]}
        pointerEvents="none"
      />

      {/* CRIT Text FX */}
      {critEffect ? (
        <View style={styles.critTextContainer} pointerEvents="none">
          <Text style={styles.critText}>💥 CRITICAL!</Text>
        </View>
      ) : null}

      {/* Header */}
      <LinearGradient colors={['#1a0000', '#0a0000']} style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.roundText}>⚔️ الجولة {battleState.round}</Text>
          {params.governorate ? <Text style={styles.govText}>📍 {params.governorate}</Text> : null}
          {battleState.combo > 2 ? (
            <View style={styles.comboBadge}>
              <Text style={styles.comboText}>🔥 x{battleState.combo} COMBO</Text>
            </View>
          ) : null}
        </View>
        <Pressable style={styles.logBtn} onPress={() => setShowLog(!showLog)}>
          <MaterialIcons name="history" size={22} color={Colors.gold} />
        </Pressable>
      </LinearGradient>

      {/* ═══ BATTLE ARENA ═══ */}
      <LinearGradient colors={['#0d0000', '#1a0300', '#0a0a0a']} style={styles.arena}>

        {/* PLAYER SIDE */}
        <View style={styles.fighterSide}>
          {/* Name & tribe */}
          <Text style={[styles.fighterName, { color: RARITY_COLORS[playerFighter.rarity] }]} numberOfLines={1}>
            {playerFighter.name}
          </Text>
          {playerTribe ? (
            <View style={styles.tribeBadge}>
              <Text style={styles.tribeText}>🏴 {playerTribe}</Text>
            </View>
          ) : null}

          {/* HP Bar - ANIMATED */}
          <View style={styles.hpWrapper}>
            <View style={styles.hpBarBg}>
              <Animated.View style={[styles.hpBarFill, { width: playerHpWidth, backgroundColor: playerHpColor }]} />
            </View>
            <View style={styles.hpTextRow}>
              <Text style={[styles.hpText, { color: playerHpColor }]}>
                {battleState.playerHp}/{battleState.playerMaxHp}
              </Text>
              <Text style={styles.hpLabel}>❤️</Text>
            </View>
          </View>

          {/* Buffs */}
          {battleState.playerBuffs.length > 0 ? (
            <View style={styles.buffsRow}>
              {battleState.playerBuffs.slice(0, 3).map((b, i) => (
                <View key={i} style={[styles.buffChip, { backgroundColor: b.type === 'bleed' ? '#FF000033' : b.type === 'defense_up' ? '#3B82F633' : '#FFD70033' }]}>
                  <Text style={styles.buffText}>{b.label}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* FIGHTER IMAGE - Real Art */}
          <Animated.View style={[styles.fighterImageContainer, {
            transform: [{ translateX: playerShake }, { scale: playerScale }],
            borderColor: RARITY_COLORS[playerFighter.rarity] + '66',
          }]}>
            <Image
              source={getFighterImage(playerFighter.id)}
              style={styles.fighterImage}
              contentFit="cover"
              transition={0}
            />
            <LinearGradient
              colors={['transparent', RARITY_COLORS[playerFighter.rarity] + '44']}
              style={styles.fighterImageOverlay}
            />
            {/* Damage number bubble */}
            {battleState.lastOpponentDmg > 0 ? (
              <Animated.View style={[styles.dmgBubble, styles.dmgBubblePlayer, { transform: [{ scaleY: dmgScaleY }] }]}>
                <Text style={styles.dmgText}>-{battleState.lastOpponentDmg}</Text>
              </Animated.View>
            ) : null}
          </Animated.View>

          <Text style={styles.fighterGov}>{playerFighter.governorate}</Text>
        </View>

        {/* VS Center */}
        <View style={styles.vsSection}>
          <Text style={styles.vsText}>VS</Text>
          <View style={styles.roundBadge}>
            <Text style={styles.roundBadgeText}>{battleState.round}</Text>
          </View>
        </View>

        {/* OPPONENT SIDE */}
        <View style={styles.fighterSide}>
          <Text style={[styles.fighterName, { color: RARITY_COLORS[opponentFighter.rarity] }]} numberOfLines={1}>
            {opponentFighter.name}
          </Text>
          <View style={styles.tribeBadge}>
            <Text style={styles.tribeText}>🏴 {opponentTribe}</Text>
          </View>

          {/* HP Bar - ANIMATED */}
          <View style={styles.hpWrapper}>
            <View style={styles.hpBarBg}>
              <Animated.View style={[styles.hpBarFill, { width: opponentHpWidth, backgroundColor: opponentHpColor }]} />
            </View>
            <View style={styles.hpTextRow}>
              <Text style={styles.hpLabel}>💀</Text>
              <Text style={[styles.hpText, { color: opponentHpColor }]}>
                {battleState.opponentHp}/{battleState.opponentMaxHp}
              </Text>
            </View>
          </View>

          {battleState.opponentBuffs.length > 0 ? (
            <View style={styles.buffsRow}>
              {battleState.opponentBuffs.slice(0, 3).map((b, i) => (
                <View key={i} style={[styles.buffChip, { backgroundColor: b.type === 'bleed' ? '#FF000033' : b.type === 'defense_up' ? '#3B82F633' : '#FFD70033' }]}>
                  <Text style={styles.buffText}>{b.label}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* OPPONENT IMAGE - Real Art */}
          <Animated.View style={[styles.fighterImageContainer, styles.fighterImageOpponent, {
            transform: [{ translateX: opponentShake }, { scale: opponentScale }],
            borderColor: RARITY_COLORS[opponentFighter.rarity] + '66',
          }]}>
            <Image
              source={getFighterImage(opponentFighter.id)}
              style={[styles.fighterImage, { transform: [{ scaleX: -1 }] }]}
              contentFit="cover"
              transition={0}
            />
            <LinearGradient
              colors={['transparent', RARITY_COLORS[opponentFighter.rarity] + '44']}
              style={styles.fighterImageOverlay}
            />
            {battleState.lastPlayerDmg > 0 ? (
              <Animated.View style={[styles.dmgBubble, { transform: [{ scaleY: dmgScaleY }] }]}>
                <Text style={styles.dmgText}>-{battleState.lastPlayerDmg}</Text>
              </Animated.View>
            ) : null}
          </Animated.View>

          <Text style={styles.fighterGov}>{opponentFighter.governorate}</Text>
        </View>
      </LinearGradient>

      {/* Action Ticker */}
      <View style={styles.ticker}>
        <Text style={styles.tickerText} numberOfLines={2}>{lastActionText}</Text>
      </View>

      {/* Full Log Panel */}
      {showLog ? (
        <View style={styles.fullLogContainer}>
          <View style={styles.fullLogHeader}>
            <Text style={styles.fullLogTitle}>📜 سجل المعركة</Text>
            <Pressable onPress={() => setShowLog(false)} style={styles.closeLogBtn}>
              <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView ref={logScrollRef} style={styles.fullLogScroll} showsVerticalScrollIndicator={false}>
            {battleState.log.map((entry, i) => (
              <View key={i} style={[
                styles.logEntry,
                entry.attacker === 'player' ? styles.logEntryPlayer : styles.logEntryOpponent,
                entry.critical && styles.logEntryCritBorder,
              ]}>
                <Text style={styles.logEntryEmoji}>{entry.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.logEntryMsg, entry.critical && { color: Colors.gold }]}>{entry.message}</Text>
                  {entry.critical ? <Text style={styles.logCritLabel}>💥 ضربة حاسمة!</Text> : null}
                </View>
                <Text style={styles.logEntryRound}>ج{entry.round}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* ═══ ACTION BUTTONS ═══ */}
      {battleState.status === 'fighting' && !showLog ? (
        <View style={[styles.actionsContainer, { paddingBottom: insets.bottom + 8 }]}>
          <View style={styles.actionsGrid}>
            {ACTIONS.map(action => {
              const isSpecial = action.id === 'special_attack';
              const onCooldown = isSpecial && battleState.specialCooldown > 0;
              const disabled = isAnimating || onCooldown;
              return (
                <Pressable
                  key={action.id}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    { borderColor: disabled ? '#333' : action.color + 'AA' },
                    pressed && !disabled && styles.actionBtnPressed,
                    disabled && styles.actionBtnDisabled,
                  ]}
                  onPress={() => handleAction(action.id)}
                  disabled={disabled}
                >
                  <LinearGradient
                    colors={disabled ? ['#1a1a1a', '#111'] : [`${action.color}22`, '#0d0d0d']}
                    style={styles.actionBtnGrad}
                  >
                    <Text style={styles.actionEmoji}>{action.emoji}</Text>
                    <Text style={[styles.actionLabel, { color: disabled ? '#555' : action.color }]}>
                      {action.label}
                    </Text>
                    {onCooldown ? (
                      <View style={styles.cooldownBadge}>
                        <Text style={styles.cooldownText}>🔄 {battleState.specialCooldown}</Text>
                      </View>
                    ) : (
                      <Text style={styles.actionDesc} numberOfLines={1}>{action.description}</Text>
                    )}
                  </LinearGradient>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* ═══ BATTLE END OVERLAY ═══ */}
      {battleState.status !== 'fighting' ? (
        <View style={styles.endOverlay}>
          <LinearGradient
            colors={
              battleState.status === 'player_won'
                ? ['rgba(0,60,0,0.97)', 'rgba(0,30,0,0.97)']
                : ['rgba(90,0,0,0.97)', 'rgba(40,0,0,0.97)']
            }
            style={styles.endCard}
          >
            {/* Winner Fighter Image */}
            <View style={styles.endFighterImg}>
              <Image
                source={battleState.status === 'player_won'
                  ? getFighterImage(playerFighter.id)
                  : getFighterImage(opponentFighter.id)}
                style={styles.endFighterImageStyle}
                contentFit="cover"
              />
              <LinearGradient
                colors={['transparent', battleState.status === 'player_won' ? 'rgba(0,80,0,0.8)' : 'rgba(80,0,0,0.8)']}
                style={StyleSheet.absoluteFill}
              />
            </View>

            <Text style={styles.endEmoji}>
              {battleState.status === 'player_won' ? '🏆' : '💀'}
            </Text>
            <Text style={[styles.endTitle, { color: battleState.status === 'player_won' ? Colors.gold : Colors.error }]}>
              {battleState.status === 'player_won' ? 'انتصار مجيد!' : 'هزيمة... ارجع أقوى!'}
            </Text>
            <Text style={styles.endSubtitle}>
              {playerFighter.name} {battleState.status === 'player_won' ? '🏆 vs 💀' : '💀 vs 🏆'} {opponentFighter.name}
            </Text>

            <View style={styles.endStats}>
              <View style={styles.endStatRow}>
                <Text style={styles.endStatLabel}>الجولات</Text>
                <Text style={styles.endStatVal}>{battleState.round - 1}</Text>
              </View>
              <View style={styles.endStatRow}>
                <Text style={styles.endStatLabel}>HP المتبقي</Text>
                <Text style={[styles.endStatVal, { color: battleState.status === 'player_won' ? Colors.success : Colors.error }]}>
                  {battleState.playerHp}
                </Text>
              </View>
            </View>

            {isSaving ? (
              <Text style={styles.savingText}>⏳ جاري حفظ النتائج...</Text>
            ) : null}

            <View style={styles.endBtns}>
              <Pressable
                style={styles.endRetryBtn}
                onPress={() => {
                  setBattleState(initBattleState(
                    playerFighter, opponentFighter,
                    playerWeaponBonus, opponentWeaponBonus,
                    playerTribe || undefined, opponentTribe,
                  ));
                  setBattleEnded(false);
                  setLastActionText('⚔️ المعركة بدأت!');
                  setCritEffect(false);
                }}
              >
                <LinearGradient colors={['#CC0000', '#880000']} style={styles.endBtnGrad}>
                  <Text style={styles.endBtnText}>⚔️ إعادة القتال</Text>
                </LinearGradient>
              </Pressable>
              <Pressable style={styles.endBackBtn} onPress={() => router.back()}>
                <Text style={styles.endBackText}>← الرجوع</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  flashOverlay: {
    backgroundColor: '#FF0000',
    zIndex: 998,
  },
  critFlashOverlay: {
    backgroundColor: '#FFD700',
    zIndex: 999,
  },
  critTextContainer: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  critText: {
    fontSize: 36,
    fontWeight: FontWeight.bold,
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#2a0000',
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { alignItems: 'center', gap: 2 },
  roundText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  govText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  comboBadge: {
    backgroundColor: '#FF660033',
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#FF6600',
  },
  comboText: { fontSize: 10, color: '#FF6600', fontWeight: FontWeight.bold },
  logBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },

  // Arena
  arena: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#2a0000',
    flex: 1,
  },
  fighterSide: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  fighterName: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  tribeBadge: {
    backgroundColor: '#2a1500',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#8B5CF644',
  },
  tribeText: { fontSize: 9, color: '#c084fc' },

  hpWrapper: { width: '100%', gap: 2 },
  hpBarBg: {
    width: '100%',
    height: 10,
    backgroundColor: '#1a1a1a',
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  hpBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  hpTextRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hpText: { fontSize: 10, fontWeight: FontWeight.bold },
  hpLabel: { fontSize: 10 },

  buffsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, justifyContent: 'center' },
  buffChip: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: Radius.full },
  buffText: { fontSize: 9, color: Colors.textPrimary },

  // Fighter Images
  fighterImageContainer: {
    width: (width / 2) - 36,
    height: 160,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 2,
    position: 'relative',
  },
  fighterImageOpponent: {},
  fighterImage: {
    width: '100%',
    height: '100%',
  },
  fighterImageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  dmgBubble: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#CC000099',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#FF0000',
  },
  dmgBubblePlayer: {
    right: undefined,
    left: 8,
    backgroundColor: '#00000099',
  },
  dmgText: { fontSize: 13, fontWeight: FontWeight.bold, color: '#fff' },

  fighterGov: { fontSize: 9, color: Colors.textMuted },

  vsSection: {
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 40,
  },
  vsText: {
    fontSize: 22,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    textShadowColor: Colors.primary,
    textShadowRadius: 10,
  },
  roundBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roundBadgeText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#fff' },

  // Ticker
  ticker: {
    backgroundColor: '#0d0000',
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#2a0000',
    minHeight: 48,
    justifyContent: 'center',
  },
  tickerText: {
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 18,
  },

  // Full Log
  fullLogContainer: {
    flex: 1,
    backgroundColor: '#0a0000',
    padding: Spacing.sm,
  },
  fullLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  fullLogTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.gold },
  closeLogBtn: { padding: 4 },
  fullLogScroll: { flex: 1 },
  logEntry: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginBottom: 4,
    gap: Spacing.sm,
    borderWidth: 1,
  },
  logEntryPlayer: { backgroundColor: '#001500', borderColor: Colors.success + '33' },
  logEntryOpponent: { backgroundColor: '#150000', borderColor: Colors.error + '33' },
  logEntryCritBorder: { borderColor: Colors.gold + '88' },
  logEntryEmoji: { fontSize: 14, width: 18 },
  logEntryMsg: { fontSize: FontSize.xs, color: Colors.textSecondary },
  logCritLabel: { fontSize: 10, color: Colors.gold, fontWeight: FontWeight.bold },
  logEntryRound: { fontSize: FontSize.xs, color: Colors.textMuted, width: 22, textAlign: 'right' },

  // Actions
  actionsContainer: {
    backgroundColor: '#0a0000',
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#2a0000',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'center',
  },
  actionBtn: {
    width: (width - Spacing.sm * 2 - 5 * 2) / 3,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  actionBtnPressed: { opacity: 0.75, transform: [{ scale: 0.96 }] },
  actionBtnDisabled: { opacity: 0.4 },
  actionBtnGrad: { padding: Spacing.sm, alignItems: 'center', gap: 1 },
  actionEmoji: { fontSize: 22 },
  actionLabel: { fontSize: 11, fontWeight: FontWeight.bold, textAlign: 'center' },
  actionDesc: { fontSize: 9, color: Colors.textMuted, textAlign: 'center' },
  cooldownBadge: {
    backgroundColor: '#33333388',
    borderRadius: Radius.full,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  cooldownText: { fontSize: 9, color: '#888' },

  // End Overlay
  endOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: 100,
  },
  endCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    width: '90%',
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  endFighterImg: {
    width: 120,
    height: 140,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.gold + '66',
  },
  endFighterImageStyle: { width: '100%', height: '100%' },
  endEmoji: { fontSize: 56 },
  endTitle: { fontSize: 28, fontWeight: FontWeight.bold, textAlign: 'center' },
  endSubtitle: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'center' },
  endStats: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    width: '100%',
    gap: 8,
  },
  endStatRow: { flexDirection: 'row', justifyContent: 'space-between' },
  endStatLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  endStatVal: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  savingText: { fontSize: FontSize.xs, color: Colors.textMuted },
  endBtns: { width: '100%', gap: Spacing.sm },
  endRetryBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  endBtnGrad: { paddingVertical: 14, alignItems: 'center' },
  endBtnText: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  endBackBtn: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  endBackText: { color: Colors.textSecondary, fontWeight: FontWeight.semiBold },
});

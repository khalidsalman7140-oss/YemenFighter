import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Animated, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useGame } from '@/hooks/useGame';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { YEMENI_GOVERNORATES, FIGHTERS } from '@/constants/config';
import { getRandomTip } from '@/services/supabaseService';

const { width } = Dimensions.get('window');

const RANK_COLORS: Record<string, string> = {
  'أسطوري': '#FFD700', 'خبير': '#8B5CF6', 'متقدم': '#3B82F6', 'محترف': '#22C55E', 'مبتدئ': '#666',
};
const RARITY_COLORS: Record<string, string> = {
  legendary: '#FFD700', epic: '#8B5CF6', rare: '#3B82F6', common: '#666',
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const { loadChat, loadLeaderboard, leaderboard, ownedFighters } = useGame();
  const [aiTip, setAiTip] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setAiTip(getRandomTip());
    loadLeaderboard();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const myFighters = FIGHTERS.filter(f => ownedFighters.includes(f.id));
  const topLeaders = leaderboard.slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient colors={['#1a0000', '#0a0a0a']} style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.flagBar}>
          <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
          <View style={[styles.stripe, { backgroundColor: '#FFFFFF' }]} />
          <View style={[styles.stripe, { backgroundColor: '#333' }]} />
        </View>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.welcomeText}>مرحباً، {user?.display_name || 'المحارب'} 👋</Text>
            <View style={styles.rankBadge}>
              <Text style={[styles.rankText, { color: RANK_COLORS[user?.rank || 'مبتدئ'] }]}>{user?.rank || 'مبتدئ'}</Text>
              <Text style={styles.levelText}>• المستوى {user?.level || 1}</Text>
            </View>
            {user?.governorate ? <Text style={styles.govText}>📍 {user.governorate}{user.district ? ` - ${user.district}` : ''}</Text> : null}
          </View>
          <View style={styles.headerRight}>
            <View style={styles.currencyRow}>
              <View style={styles.currency}><Text>🪙</Text><Text style={styles.currencyVal}>{user?.coins || 0}</Text></View>
              <View style={styles.currency}><Text>💎</Text><Text style={styles.currencyVal}>{user?.gems || 0}</Text></View>
            </View>
            {isAdmin ? (
              <Pressable onPress={() => router.push('/admin')} style={styles.adminBtn} hitSlop={8}>
                <MaterialIcons name="admin-panel-settings" size={26} color={Colors.admin} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </LinearGradient>

      {/* Hero Battle Banner */}
      <Pressable onPress={() => router.push('/(tabs)/game')} style={styles.heroBanner}>
        <Image source={require('@/assets/images/arena_sanaa.jpg')} style={styles.arenaImg} contentFit="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.8)']} style={styles.arenaOverlay}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Text style={styles.heroTitle}>⚔️ ابدأ القتال</Text>
          </Animated.View>
          <Text style={styles.heroSub}>22 محافظة يمنية • 40 مقاتل أسطوري</Text>
          <View style={styles.heroBtn}>
            <Text style={styles.heroBtnText}>قاتل الآن</Text>
            <MaterialIcons name="arrow-forward" size={16} color={Colors.textPrimary} />
          </View>
        </LinearGradient>
      </Pressable>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}><Text style={styles.statVal}>{user?.wins || 0}</Text><Text style={styles.statLabel}>انتصارات</Text></View>
        <View style={styles.statCard}><Text style={styles.statVal}>{user?.losses || 0}</Text><Text style={styles.statLabel}>هزائم</Text></View>
        <View style={styles.statCard}><Text style={styles.statVal}>{user?.level || 1}</Text><Text style={styles.statLabel}>المستوى</Text></View>
        <View style={styles.statCard}><Text style={styles.statVal}>{myFighters.length}</Text><Text style={styles.statLabel}>مقاتلون</Text></View>
      </View>

      {/* AI Agent Tip */}
      <View style={styles.aiSection}>
        <View style={styles.aiHeader}>
          <MaterialIcons name="psychology" size={20} color={Colors.gold} />
          <Text style={styles.aiTitle}>وكيل الذكاء الاصطناعي</Text>
        </View>
        <Text style={styles.aiTip}>{aiTip}</Text>
        <Pressable onPress={() => setAiTip(getRandomTip())} style={styles.aiRefresh}>
          <MaterialIcons name="refresh" size={16} color={Colors.primary} />
          <Text style={styles.aiRefreshText}>نصيحة جديدة</Text>
        </Pressable>
      </View>

      {/* Top Leaderboard */}
      {topLeaders.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏆 أفضل المحاربين</Text>
            <Pressable onPress={() => router.push('/(tabs)/profile')}><Text style={styles.seeAll}>الكل</Text></Pressable>
          </View>
          {topLeaders.map((p, idx) => (
            <View key={p.id} style={styles.leaderItem}>
              <Text style={[styles.leaderRankNum, { color: idx === 0 ? Colors.gold : idx === 1 ? '#C0C0C0' : '#CD7F32' }]}>
                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
              </Text>
              <Text style={styles.leaderName}>{p.display_name || p.email}</Text>
              <Text style={styles.leaderWins}>🏆 {p.wins} • LV{p.level}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Governorate Arenas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🗺️ ساحات المحافظات ({YEMENI_GOVERNORATES.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
          {YEMENI_GOVERNORATES.map(gov => (
            <Pressable key={gov.id} style={styles.arenaCard} onPress={() => router.push('/(tabs)/game')}>
              <Image
                source={gov.arena === 'arena_sanaa' ? require('@/assets/images/arena_sanaa.jpg') : require('@/assets/images/arena_aden.jpg')}
                style={styles.arenaCardImg}
                contentFit="cover"
              />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.9)']} style={styles.arenaCardOverlay}>
                <Text style={styles.arenaCardName}>{gov.name}</Text>
                <Text style={styles.arenaDistricts}>{gov.districts.length} مديرية</Text>
                <View style={styles.difficultyRow}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <MaterialIcons key={i} name="star" size={9} color={i < gov.difficulty ? Colors.gold : Colors.border} />
                  ))}
                </View>
              </LinearGradient>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Featured Fighters */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>⚔️ أبطال اليمن (40)</Text>
          <Pressable onPress={() => router.push('/(tabs)/store')}><Text style={styles.seeAll}>المتجر</Text></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
          {FIGHTERS.slice(0, 8).map(f => (
            <View key={f.id} style={[styles.fighterCard, { borderColor: RARITY_COLORS[f.rarity] + '55' }]}>
              <View style={[styles.fighterRarity, { borderColor: RARITY_COLORS[f.rarity] }]}>
                <MaterialIcons name="sports-martial-arts" size={36} color={RARITY_COLORS[f.rarity]} />
              </View>
              <Text style={[styles.fighterName, { color: RARITY_COLORS[f.rarity] }]} numberOfLines={1}>{f.name}</Text>
              <Text style={styles.fighterGov}>{f.governorate}</Text>
              <View style={styles.fighterStats}>
                <Text style={styles.fighterStat}>⚔️{f.attack}</Text>
                <Text style={styles.fighterStat}>🛡️{f.defense}</Text>
              </View>
              {ownedFighters.includes(f.id) ? (
                <Text style={styles.ownedTag}>✓ تمتلكه</Text>
              ) : (
                <Text style={styles.priceTag}>{f.price === 0 ? 'مجاني' : `${f.price} ${f.currency === 'gems' ? '💎' : '🪙'}`}</Text>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Quick Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎮 الأقسام</Text>
        <View style={styles.quickGrid}>
          {[
            { icon: 'sports-martial-arts', label: 'قتال', color: Colors.primary, route: '/(tabs)/game' },
            { icon: 'chat', label: 'دردشة', color: Colors.info, route: '/(tabs)/chat' },
            { icon: 'store', label: 'متجر', color: Colors.gold, route: '/(tabs)/store' },
            { icon: 'play-circle-filled', label: 'مشاهدة', color: Colors.success, route: '/(tabs)/watch' },
            { icon: 'emoji-events', label: 'بطولات', color: Colors.warning, route: '/(tabs)/game' },
            { icon: 'person', label: 'حسابي', color: Colors.admin, route: '/(tabs)/profile' },
          ].map((item, idx) => (
            <Pressable
              key={idx}
              style={({ pressed }) => [styles.quickItem, pressed && { opacity: 0.7 }]}
              onPress={() => router.push(item.route as any)}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.color + '22', borderColor: item.color + '44' }]}>
                <MaterialIcons name={item.icon as any} size={26} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flagBar: { flexDirection: 'row', height: 3, marginBottom: Spacing.md },
  stripe: { flex: 1 },
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  welcomeText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  rankBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  rankText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  levelText: { fontSize: FontSize.xs, color: Colors.textMuted, marginLeft: 4 },
  govText: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  headerRight: { alignItems: 'flex-end', gap: 8 },
  currencyRow: { flexDirection: 'row', gap: 6 },
  currency: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.full, gap: 4 },
  currencyVal: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.semiBold },
  adminBtn: { padding: 4 },
  heroBanner: { margin: Spacing.lg, borderRadius: Radius.xl, overflow: 'hidden', height: 180 },
  arenaImg: { width: '100%', height: '100%' },
  arenaOverlay: { position: 'absolute', inset: 0, justifyContent: 'flex-end', padding: Spacing.md },
  heroTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.extraBold, color: Colors.textPrimary },
  heroSub: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: Spacing.sm },
  heroBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full, gap: 4 },
  heroBtnText: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semiBold },
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.lg },
  statCard: { flex: 1, backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  statVal: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  aiSection: { marginHorizontal: Spacing.lg, backgroundColor: '#1a1000', borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: '#332200', marginBottom: Spacing.lg },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.sm },
  aiTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.gold },
  aiTip: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 22, textAlign: 'right' },
  aiRefresh: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.sm, alignSelf: 'flex-end' },
  aiRefreshText: { fontSize: FontSize.xs, color: Colors.primary },
  section: { marginBottom: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semiBold },
  leaderItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: 8, gap: Spacing.md },
  leaderRankNum: { fontSize: 20, width: 30 },
  leaderName: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  leaderWins: { fontSize: FontSize.xs, color: Colors.textSecondary },
  horizontalScroll: { paddingLeft: Spacing.lg },
  arenaCard: { width: 130, height: 95, borderRadius: Radius.md, overflow: 'hidden', marginRight: Spacing.sm },
  arenaCardImg: { width: '100%', height: '100%' },
  arenaCardOverlay: { position: 'absolute', inset: 0, justifyContent: 'flex-end', padding: Spacing.sm },
  arenaCardName: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  arenaDistricts: { fontSize: 9, color: Colors.textMuted },
  difficultyRow: { flexDirection: 'row', gap: 2, marginTop: 2 },
  fighterCard: { width: 100, backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.sm, marginRight: Spacing.sm, alignItems: 'center', borderWidth: 1 },
  fighterRarity: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xs, backgroundColor: Colors.surface },
  fighterName: { fontSize: 10, fontWeight: FontWeight.bold, textAlign: 'center' },
  fighterGov: { fontSize: 9, color: Colors.textMuted, marginTop: 2 },
  fighterStats: { flexDirection: 'row', gap: 6, marginTop: 4 },
  fighterStat: { fontSize: 9, color: Colors.textSecondary },
  ownedTag: { fontSize: 9, color: Colors.success, fontWeight: FontWeight.bold, marginTop: 4 },
  priceTag: { fontSize: 9, color: Colors.gold, fontWeight: FontWeight.bold, marginTop: 4 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  quickItem: { width: (width - Spacing.lg * 2 - Spacing.sm * 2) / 3, alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  quickIcon: { width: 48, height: 48, borderRadius: Radius.md, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xs },
  quickLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
});

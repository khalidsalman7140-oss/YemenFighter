import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Modal } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useGame } from '@/hooks/useGame';
import { useAlert } from '@/template';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { PROFILE_BACKGROUNDS, FIGHTERS, APP_CONFIG } from '@/constants/config';

const RANK_COLORS: Record<string, string> = {
  'أسطوري': '#FFD700', 'خبير': '#8B5CF6', 'متقدم': '#3B82F6', 'محترف': '#22C55E', 'مبتدئ': '#888',
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser, isAdmin } = useAuth();
  const { battleHistory, loadBattleHistory, leaderboard, loadLeaderboard, ownedFighters } = useGame();
  const { showAlert } = useAlert();
  const [activeTab, setActiveTab] = useState<'profile' | 'history' | 'leaderboard' | 'settings'>('profile');
  const [showBgPicker, setShowBgPicker] = useState(false);
  const [editName, setEditName] = useState(false);
  const [newName, setNewName] = useState(user?.display_name || '');

  useEffect(() => {
    loadBattleHistory();
    loadLeaderboard();
  }, []);

  const selectedBg = PROFILE_BACKGROUNDS.find(b => b.id === (user?.profile_background || 'bg_1')) || PROFILE_BACKGROUNDS[0];
  const myFighters = FIGHTERS.filter(f => ownedFighters.includes(f.id));
  const winRate = user && (user.wins + user.losses) > 0 ? Math.round((user.wins / (user.wins + user.losses)) * 100) : 0;
  const xpToNext = ((user?.level || 1)) * 500;
  const xpProgress = Math.min(100, ((user?.xp || 0) % xpToNext) / xpToNext * 100);

  const handleChangeBg = async (bgId: string) => {
    const bg = PROFILE_BACKGROUNDS.find(b => b.id === bgId);
    if (!bg) return;
    if (bg.price > 0) {
      const balance = bg.currency === 'gems' ? user?.gems || 0 : user?.coins || 0;
      if (balance < bg.price) {
        showAlert('رصيد غير كافٍ', `تحتاج ${bg.price} ${bg.currency === 'gems' ? 'جوهرة' : 'عملة'}`);
        return;
      }
      await updateUser({
        profile_background: bgId,
        ...(bg.currency === 'gems' ? { gems: (user?.gems || 0) - bg.price } : { coins: (user?.coins || 0) - bg.price }),
      });
    } else {
      await updateUser({ profile_background: bgId });
    }
    setShowBgPicker(false);
    showAlert('تم ✓', `تم تغيير خلفية ملفك الشخصي إلى "${bg.label}"`);
  };

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    await updateUser({ display_name: newName.trim() });
    setEditName(false);
    showAlert('تم ✓', 'تم تحديث اسمك');
  };

  const handleLogout = () => {
    showAlert('تسجيل الخروج', 'هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'خروج', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Profile Header with Background */}
      <View style={[styles.profileHeader, { paddingTop: insets.top }]}>
        <Image source={selectedBg.image} style={styles.profileBg} contentFit="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.9)']} style={styles.profileBgOverlay} />

        <View style={styles.profileHeaderContent}>
          <Pressable style={styles.changeBgBtn} onPress={() => setShowBgPicker(true)} hitSlop={8}>
            <MaterialIcons name="wallpaper" size={18} color={Colors.textPrimary} />
            <Text style={styles.changeBgText}>تغيير الخلفية</Text>
          </Pressable>

          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { borderColor: RANK_COLORS[user?.rank || 'مبتدئ'] }]}>
              <MaterialIcons name="person" size={48} color={RANK_COLORS[user?.rank || 'مبتدئ']} />
            </View>
            {isAdmin ? (
              <View style={styles.adminCrown}>
                <Text style={{ fontSize: 18 }}>👑</Text>
              </View>
            ) : null}
          </View>

          {editName ? (
            <View style={styles.editNameRow}>
              <TextInput
                style={styles.editNameInput}
                value={newName}
                onChangeText={setNewName}
                autoFocus
                textAlign="center"
                onSubmitEditing={handleSaveName}
              />
              <Pressable onPress={handleSaveName} hitSlop={8}><MaterialIcons name="check" size={22} color={Colors.success} /></Pressable>
              <Pressable onPress={() => setEditName(false)} hitSlop={8}><MaterialIcons name="close" size={22} color={Colors.error} /></Pressable>
            </View>
          ) : (
            <Pressable style={styles.nameRow} onPress={() => { setNewName(user?.display_name || ''); setEditName(true); }}>
              <Text style={styles.profileName}>{user?.display_name || user?.email}</Text>
              <MaterialIcons name="edit" size={16} color={Colors.textMuted} />
            </Pressable>
          )}

          <Text style={[styles.profileRank, { color: RANK_COLORS[user?.rank || 'مبتدئ'] }]}>
            {user?.rank || 'مبتدئ'} • المستوى {user?.level || 1}
          </Text>
          {user?.governorate ? <Text style={styles.profileGov}>📍 {user.governorate}{user.district ? ` - ${user.district}` : ''}</Text> : null}
          {user?.phone ? <Text style={styles.profilePhone}>📱 {user.phone}</Text> : null}

          {/* XP Bar */}
          <View style={styles.xpContainer}>
            <View style={styles.xpBar}>
              <View style={[styles.xpFill, { width: `${xpProgress}%` }]} />
            </View>
            <Text style={styles.xpText}>{user?.xp || 0} XP</Text>
          </View>

          {/* Balances */}
          <View style={styles.balancesRow}>
            <View style={styles.balanceItem}><Text style={styles.balanceIcon}>🪙</Text><Text style={styles.balanceVal}>{user?.coins || 0}</Text></View>
            <View style={styles.balanceItem}><Text style={styles.balanceIcon}>💎</Text><Text style={styles.balanceVal}>{user?.gems || 0}</Text></View>
            <View style={styles.balanceItem}><Text style={styles.balanceIcon}>🏆</Text><Text style={styles.balanceVal}>{user?.wins || 0}</Text></View>
            <View style={styles.balanceItem}><Text style={styles.balanceIcon}>📊</Text><Text style={styles.balanceVal}>{winRate}%</Text></View>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabContainer}>
        {(['profile', 'history', 'leaderboard', 'settings'] as const).map(tab => (
          <Pressable key={tab} style={[styles.tab, activeTab === tab && styles.tabActive]} onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'profile' ? '👤 ملفي' : tab === 'history' ? '⚔️ تاريخ' : tab === 'leaderboard' ? '🏆 ترتيب' : '⚙️ إعدادات'}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20, backgroundColor: Colors.background }}>

        {/* Profile Tab */}
        {activeTab === 'profile' ? (
          <View style={styles.section}>
            {/* Stats Cards */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}><Text style={[styles.statVal, { color: Colors.success }]}>{user?.wins || 0}</Text><Text style={styles.statLabel}>انتصارات</Text></View>
              <View style={styles.statCard}><Text style={[styles.statVal, { color: Colors.error }]}>{user?.losses || 0}</Text><Text style={styles.statLabel}>هزائم</Text></View>
              <View style={styles.statCard}><Text style={[styles.statVal, { color: Colors.primary }]}>{user?.level || 1}</Text><Text style={styles.statLabel}>المستوى</Text></View>
              <View style={styles.statCard}><Text style={[styles.statVal, { color: Colors.gold }]}>{winRate}%</Text><Text style={styles.statLabel}>نسبة الفوز</Text></View>
            </View>

            {/* Owned Fighters */}
            <Text style={styles.sectionTitle}>⚔️ مقاتلوك ({myFighters.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.fightersScroll}>
              {myFighters.map(f => (
                <View key={f.id} style={styles.fighterCard}>
                  <MaterialIcons name="sports-martial-arts" size={32} color={f.rarity === 'legendary' ? Colors.gold : f.rarity === 'epic' ? '#8B5CF6' : Colors.primary} />
                  <Text style={styles.fighterCardName}>{f.name}</Text>
                  <Text style={styles.fighterCardGov}>{f.governorate}</Text>
                  {user?.selected_fighter === f.id ? <Text style={styles.activeFighterTag}>نشط ✓</Text> : null}
                </View>
              ))}
            </ScrollView>

            {/* Info */}
            <Text style={styles.sectionTitle}>📋 معلوماتي</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}><MaterialIcons name="email" size={18} color={Colors.textMuted} /><Text style={styles.infoText}>{user?.email}</Text></View>
              {user?.phone ? <View style={styles.infoRow}><MaterialIcons name="phone" size={18} color={Colors.textMuted} /><Text style={styles.infoText}>{user.phone}</Text></View> : null}
              {user?.governorate ? <View style={styles.infoRow}><MaterialIcons name="location-on" size={18} color={Colors.textMuted} /><Text style={styles.infoText}>{user.governorate}{user.district ? ` - ${user.district}` : ''}</Text></View> : null}
              <View style={styles.infoRow}><MaterialIcons name="calendar-today" size={18} color={Colors.textMuted} /><Text style={styles.infoText}>انضم: {user?.created_at ? new Date(user.created_at).toLocaleDateString('ar') : '-'}</Text></View>
            </View>
          </View>
        ) : null}

        {/* Battle History */}
        {activeTab === 'history' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚔️ سجل المعارك ({battleHistory.length})</Text>
            {battleHistory.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialIcons name="sports-martial-arts" size={60} color={Colors.textMuted} />
                <Text style={styles.emptyText}>لا توجد معارك بعد</Text>
              </View>
            ) : (
              battleHistory.map(b => (
                <View key={b.id} style={[styles.historyCard, { borderColor: b.result === 'win' ? Colors.success + '55' : b.result === 'lose' ? Colors.error + '55' : Colors.warning + '55' }]}>
                  <Text style={[styles.historyResult, { color: b.result === 'win' ? Colors.success : b.result === 'lose' ? Colors.error : Colors.warning }]}>
                    {b.result === 'win' ? '🏆 فوز' : b.result === 'lose' ? '💀 خسارة' : '🤝 تعادل'}
                  </Text>
                  <Text style={styles.historyOpponent}>ضد: {b.opponent_name}</Text>
                  {b.governorate ? <Text style={styles.historyGov}>📍 {b.governorate}</Text> : null}
                  <View style={styles.historyStats}>
                    <Text style={styles.historyStat}>🪙 +{b.coins_earned}</Text>
                    <Text style={styles.historyStat}>⭐ +{b.xp_earned}</Text>
                    <Text style={styles.historyStat}>⏱️ {b.duration}ث</Text>
                  </View>
                  <Text style={styles.historyDate}>{new Date(b.created_at).toLocaleDateString('ar')}</Text>
                </View>
              ))
            )}
          </View>
        ) : null}

        {/* Leaderboard */}
        {activeTab === 'leaderboard' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏆 أفضل المحاربين</Text>
            {leaderboard.map((p, idx) => (
              <View key={p.id} style={[styles.leaderCard, p.id === user?.id && { borderColor: Colors.primary, backgroundColor: Colors.primary + '11' }]}>
                <Text style={[styles.leaderRank, { color: idx === 0 ? Colors.gold : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : Colors.textMuted }]}>
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.leaderName}>{p.display_name || p.email}</Text>
                  <Text style={styles.leaderInfo}>{p.governorate || ''} • مستوى {p.level}</Text>
                </View>
                <View style={styles.leaderStats}>
                  <Text style={styles.leaderWins}>🏆 {p.wins}</Text>
                  <Text style={[styles.leaderRankBadge, { color: RANK_COLORS[p.rank] }]}>{p.rank}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Settings */}
        {activeTab === 'settings' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚙️ الإعدادات</Text>

            <View style={styles.settingsCard}>
              <Pressable style={styles.settingRow} onPress={() => setShowBgPicker(true)}>
                <Text style={styles.settingLabel}>🖼️ خلفية الملف الشخصي</Text>
                <MaterialIcons name="chevron-right" size={22} color={Colors.textMuted} />
              </Pressable>
              <View style={styles.settingDivider} />
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>📧 البريد الإلكتروني</Text>
                <Text style={styles.settingVal}>{user?.email}</Text>
              </View>
              <View style={styles.settingDivider} />
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>📱 رقم الجوال</Text>
                <Text style={styles.settingVal}>{user?.phone || 'غير محدد'}</Text>
              </View>
              <View style={styles.settingDivider} />
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>📍 المحافظة</Text>
                <Text style={styles.settingVal}>{user?.governorate || 'غير محدد'}</Text>
              </View>
            </View>

            <View style={[styles.settingsCard, { marginTop: Spacing.md }]}>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>📞 تيليجرام الإدارة</Text>
                <Text style={styles.settingVal}>{APP_CONFIG.TELEGRAM}</Text>
              </View>
              <View style={styles.settingDivider} />
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>📷 إنستجرام</Text>
                <Text style={styles.settingVal}>{APP_CONFIG.INSTAGRAM}</Text>
              </View>
            </View>

            <Pressable style={styles.logoutBtn} onPress={handleLogout}>
              <MaterialIcons name="logout" size={20} color={Colors.error} />
              <Text style={styles.logoutText}>تسجيل الخروج</Text>
            </Pressable>

            <Text style={styles.versionText}>محارب اليمن v{APP_CONFIG.version}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Background Picker Modal */}
      <Modal visible={showBgPicker} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🖼️ اختر خلفية ملفك</Text>
              <Pressable onPress={() => setShowBgPicker(false)} hitSlop={12}>
                <MaterialIcons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView>
              {PROFILE_BACKGROUNDS.map(bg => (
                <Pressable
                  key={bg.id}
                  style={[styles.bgOption, user?.profile_background === bg.id && styles.bgOptionActive]}
                  onPress={() => handleChangeBg(bg.id)}
                >
                  <Image source={bg.image} style={styles.bgOptionImg} contentFit="cover" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bgOptionLabel}>{bg.label}</Text>
                    <Text style={styles.bgOptionPrice}>
                      {bg.price === 0 ? 'مجاني' : `${bg.price} ${bg.currency === 'gems' ? '💎' : '🪙'}`}
                    </Text>
                  </View>
                  {user?.profile_background === bg.id ? (
                    <MaterialIcons name="check-circle" size={24} color={Colors.success} />
                  ) : <MaterialIcons name="radio-button-unchecked" size={24} color={Colors.textMuted} />}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  profileHeader: { height: 300, position: 'relative' },
  profileBg: { position: 'absolute', inset: 0, width: '100%', height: '100%' },
  profileBgOverlay: { position: 'absolute', inset: 0 },
  profileHeaderContent: { flex: 1, justifyContent: 'flex-end', padding: Spacing.lg, alignItems: 'center' },
  changeBgBtn: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.5)', padding: 8, borderRadius: Radius.full },
  changeBgText: { fontSize: FontSize.xs, color: Colors.textPrimary },
  avatarContainer: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.surfaceCard, justifyContent: 'center', alignItems: 'center', borderWidth: 3, marginBottom: Spacing.sm },
  adminCrown: { position: 'absolute', top: -8, right: -8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  profileName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  editNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  editNameInput: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 6, color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, borderWidth: 1, borderColor: Colors.primary, minWidth: 160, textAlign: 'center' },
  profileRank: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, marginBottom: 4 },
  profileGov: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: 2 },
  profilePhone: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: Spacing.sm },
  xpContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', marginBottom: Spacing.sm },
  xpBar: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: Colors.gold, borderRadius: 3 },
  xpText: { fontSize: FontSize.xs, color: Colors.gold },
  balancesRow: { flexDirection: 'row', gap: 12 },
  balanceItem: { alignItems: 'center', gap: 2 },
  balanceIcon: { fontSize: 16 },
  balanceVal: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  tabScroll: { backgroundColor: Colors.surfaceCard, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tabContainer: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.textPrimary, fontWeight: FontWeight.semiBold },
  section: { padding: Spacing.lg },
  statsGrid: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  statCard: { flex: 1, backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  statVal: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  fightersScroll: { marginBottom: Spacing.lg },
  fighterCard: { width: 90, backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.sm, marginRight: Spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  fighterCardName: { fontSize: 10, fontWeight: FontWeight.bold, color: Colors.textPrimary, textAlign: 'center', marginTop: 4 },
  fighterCardGov: { fontSize: 9, color: Colors.textMuted, textAlign: 'center' },
  activeFighterTag: { fontSize: 9, color: Colors.success, fontWeight: FontWeight.bold, marginTop: 2 },
  infoCard: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right' },
  emptyState: { alignItems: 'center', padding: Spacing.xl },
  emptyText: { fontSize: FontSize.md, color: Colors.textMuted, marginTop: Spacing.md },
  historyCard: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1 },
  historyResult: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
  historyOpponent: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  historyGov: { fontSize: FontSize.xs, color: Colors.textMuted },
  historyStats: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  historyStat: { fontSize: FontSize.xs, color: Colors.textSecondary },
  historyDate: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  leaderCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  leaderRank: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, width: 36, textAlign: 'center' },
  leaderName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  leaderInfo: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  leaderStats: { alignItems: 'flex-end', gap: 4 },
  leaderWins: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  leaderRankBadge: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  settingsCard: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md },
  settingLabel: { fontSize: FontSize.md, color: Colors.textPrimary },
  settingVal: { fontSize: FontSize.sm, color: Colors.textSecondary },
  settingDivider: { height: 1, backgroundColor: Colors.border },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.md, marginTop: Spacing.xl, backgroundColor: Colors.error + '11', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.error + '44' },
  logoutText: { color: Colors.error, fontSize: FontSize.md, fontWeight: FontWeight.semiBold },
  versionText: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.xs, marginTop: Spacing.md },
  // Modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surfaceCard, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.lg, maxHeight: '70%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  modalTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  bgOption: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.sm, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  bgOptionActive: { borderColor: Colors.primary },
  bgOptionImg: { width: 60, height: 45, borderRadius: Radius.sm },
  bgOptionLabel: { fontSize: FontSize.md, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  bgOptionPrice: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});

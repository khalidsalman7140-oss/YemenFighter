import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { profileService, tournamentService, UserProfile } from '@/services/supabaseService';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { APP_CONFIG } from '@/constants/config';
import { getSupabaseClient } from '@/template';

const supabase = getSupabaseClient();

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'tournaments' | 'contact'>('stats');
  const [showAddTournament, setShowAddTournament] = useState(false);
  const [tournamentName, setTournamentName] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [addCoins, setAddCoins] = useState('');
  const [addGems, setAddGems] = useState('');
  const [searchQ, setSearchQ] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      router.replace('/(tabs)');
      return;
    }
    loadUsers();
  }, [isAdmin]);

  const loadUsers = async () => {
    const all = await profileService.getAllUsers();
    setUsers(all);
  };

  if (!isAdmin) return null;

  const totalWins = users.reduce((s, u) => s + (u.wins || 0), 0);
  const totalLosses = users.reduce((s, u) => s + (u.losses || 0), 0);
  const totalCoins = users.reduce((s, u) => s + (u.coins || 0), 0);
  const onlineUsers = users.filter(u => u.is_online).length;

  const stats = [
    { label: 'إجمالي اللاعبين', val: users.length, icon: 'people', color: Colors.primary },
    { label: 'متصلون الآن', val: onlineUsers, icon: 'wifi', color: Colors.success },
    { label: 'إجمالي المعارك', val: totalWins + totalLosses, icon: 'sports-martial-arts', color: Colors.gold },
    { label: 'إجمالي الانتصارات', val: totalWins, icon: 'emoji-events', color: Colors.success },
    { label: 'إجمالي العملات', val: totalCoins, icon: 'monetization-on', color: Colors.warning },
    { label: 'المحافظات النشطة', val: new Set(users.map(u => u.governorate).filter(Boolean)).size, icon: 'map', color: Colors.info },
  ];

  const filteredUsers = searchQ
    ? users.filter(u => (u.display_name || '').includes(searchQ) || (u.email || '').includes(searchQ) || (u.phone || '').includes(searchQ))
    : users;

  const handleAddBalance = async () => {
    if (!selectedUser) return;
    const coins = parseInt(addCoins) || 0;
    const gems = parseInt(addGems) || 0;
    await profileService.updateProfile(selectedUser.id, {
      coins: (selectedUser.coins || 0) + coins,
      gems: (selectedUser.gems || 0) + gems,
    });
    setShowUserModal(false);
    setAddCoins('');
    setAddGems('');
    loadUsers();
  };

  const handleAddTournament = async () => {
    if (!tournamentName.trim()) return;
    await supabase.from('tournaments').insert({
      name: tournamentName.trim(),
      start_date: new Date(Date.now() + 86400000).toISOString(),
      end_date: new Date(Date.now() + 7 * 86400000).toISOString(),
      prize_coins: 5000,
      prize_gems: 50,
      status: 'upcoming',
      max_players: 32,
      current_players: 0,
    });
    setTournamentName('');
    setShowAddTournament(false);
  };

  const handleBanUser = async (userId: string, banned: boolean) => {
    // Mark as banned by setting level to 0
    await profileService.updateProfile(userId, { level: banned ? -1 : 1 });
    loadUsers();
  };

  // Gov distribution
  const govMap: Record<string, number> = {};
  users.forEach(u => { if (u.governorate) govMap[u.governorate] = (govMap[u.governorate] || 0) + 1; });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#100022', '#0a0a0a']} style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.headerTitle}>🔐 لوحة الإدارة</Text>
            <Text style={styles.headerSub}>👑 {APP_CONFIG.ADMIN_NAME}</Text>
          </View>
          <MaterialIcons name="admin-panel-settings" size={24} color={Colors.admin} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
          {(['stats', 'users', 'tournaments', 'contact'] as const).map(tab => (
            <Pressable key={tab} style={[styles.tab, activeTab === tab && styles.tabActive]} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'stats' ? '📊 إحصائيات' : tab === 'users' ? '👥 المستخدمون' : tab === 'tournaments' ? '🏆 بطولات' : '📞 تواصل'}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* STATS */}
        {activeTab === 'stats' ? (
          <View style={styles.section}>
            <View style={styles.statsGrid}>
              {stats.map(s => (
                <View key={s.label} style={[styles.statCard, { borderColor: s.color + '44' }]}>
                  <MaterialIcons name={s.icon as any} size={28} color={s.color} />
                  <Text style={[styles.statVal, { color: s.color }]}>{s.val.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>📍 توزيع اللاعبين بالمحافظات</Text>
            {Object.entries(govMap).sort((a, b) => b[1] - a[1]).map(([gov, count]) => (
              <View key={gov} style={styles.govRow}>
                <Text style={styles.govName}>{gov}</Text>
                <View style={styles.govBarBg}>
                  <LinearGradient
                    colors={['#CC0000', '#FF4444']}
                    style={[styles.govBarFill, { width: `${Math.max(4, (count / users.length) * 100)}%` }]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  />
                </View>
                <Text style={styles.govCount}>{count}</Text>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>🤖 حالة الوكيل الذكي</Text>
            <View style={styles.aiStatus}>
              <View style={styles.aiDot} />
              <Text style={styles.aiText}>الوكيل نشط • يحلل بيانات {users.length} لاعب ويطور اللعبة</Text>
            </View>
          </View>
        ) : null}

        {/* USERS */}
        {activeTab === 'users' ? (
          <View style={styles.section}>
            <View style={styles.searchRow}>
              <MaterialIcons name="search" size={20} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={searchQ}
                onChangeText={setSearchQ}
                placeholder="ابحث بالاسم أو البريد أو الجوال..."
                placeholderTextColor={Colors.textMuted}
                textAlign="right"
              />
            </View>

            <Text style={styles.sectionTitle}>👥 جميع اللاعبين ({filteredUsers.length})</Text>
            {filteredUsers.map(u => (
              <Pressable key={u.id} style={styles.userCard} onPress={() => { setSelectedUser(u); setShowUserModal(true); }}>
                <View style={[styles.userAvatar, { borderColor: u.is_online ? Colors.success : Colors.border }]}>
                  <MaterialIcons name="person" size={24} color={u.is_admin ? Colors.admin : Colors.primary} />
                  {u.is_online ? <View style={styles.onlineDot} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.userNameRow}>
                    <Text style={styles.userName}>{u.display_name || u.email}</Text>
                    {u.is_admin ? <View style={styles.adminTag}><Text style={styles.adminTagText}>مالك</Text></View> : null}
                  </View>
                  <Text style={styles.userEmail}>{u.email}</Text>
                  {u.phone ? <Text style={styles.userMeta}>📱 {u.phone}</Text> : null}
                  {u.governorate ? <Text style={styles.userMeta}>📍 {u.governorate}{u.district ? ` - ${u.district}` : ''}</Text> : null}
                  <View style={styles.userStats}>
                    <Text style={styles.userStat}>🪙 {u.coins}</Text>
                    <Text style={styles.userStat}>💎 {u.gems}</Text>
                    <Text style={styles.userStat}>🏆 {u.wins}</Text>
                    <Text style={styles.userStat}>⭐ LV{u.level}</Text>
                  </View>
                  <Text style={styles.userDate}>تسجيل: {u.created_at ? new Date(u.created_at).toLocaleDateString('ar') : '-'}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}

        {/* TOURNAMENTS */}
        {activeTab === 'tournaments' ? (
          <View style={styles.section}>
            <Pressable style={styles.addTournBtn} onPress={() => setShowAddTournament(true)}>
              <LinearGradient colors={['#CC0000', '#880000']} style={styles.addTournGrad}>
                <MaterialIcons name="add" size={22} color={Colors.textPrimary} />
                <Text style={styles.addTournText}>إنشاء بطولة جديدة</Text>
              </LinearGradient>
            </Pressable>
            <Text style={styles.sectionTitle}>البطولات النشطة والقادمة</Text>
            <Text style={styles.tournamentNote}>تحكم بالبطولات من لوحة التحكم هذه. اضغط على أي بطولة لتعديلها.</Text>
          </View>
        ) : null}

        {/* CONTACT */}
        {activeTab === 'contact' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📋 بيانات الإدارة</Text>
            {[
              { icon: 'person', label: 'المالك', val: APP_CONFIG.ADMIN_NAME, color: Colors.admin },
              { icon: 'email', label: 'البريد', val: APP_CONFIG.ADMIN_EMAIL, color: Colors.info },
              { icon: 'phone', label: 'الجوال', val: APP_CONFIG.ADMIN_PHONE, color: Colors.success },
              { icon: 'send', label: 'تيليجرام', val: APP_CONFIG.TELEGRAM, color: Colors.info },
              { icon: 'camera-alt', label: 'إنستجرام', val: APP_CONFIG.INSTAGRAM, color: '#E1306C' },
            ].map(item => (
              <View key={item.label} style={styles.contactCard}>
                <MaterialIcons name={item.icon as any} size={22} color={item.color} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>{item.label}</Text>
                  <Text style={[styles.contactVal, { color: item.color }]}>{item.val}</Text>
                </View>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>💳 حسابات الكريمي البنكية</Text>
            {[
              { label: 'ريال يمني (YER)', val: APP_CONFIG.KURAIMI_YER },
              { label: 'ريال سعودي (SAR)', val: APP_CONFIG.KURAIMI_SAR },
              { label: 'دولار أمريكي (USD)', val: APP_CONFIG.KURAIMI_USD },
            ].map(a => (
              <View key={a.label} style={styles.contactCard}>
                <MaterialIcons name="account-balance" size={22} color={Colors.gold} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>{a.label}</Text>
                  <Text style={styles.contactVal}>{a.val}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* User Detail Modal */}
      <Modal visible={showUserModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            {selectedUser ? (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>👤 {selectedUser.display_name || selectedUser.email}</Text>
                  <Pressable onPress={() => setShowUserModal(false)} hitSlop={12}>
                    <MaterialIcons name="close" size={24} color={Colors.textPrimary} />
                  </Pressable>
                </View>
                <ScrollView>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>📧 البريد:</Text><Text style={styles.userDetailVal}>{selectedUser.email}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>📱 الجوال:</Text><Text style={styles.userDetailVal}>{selectedUser.phone || '-'}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>📍 المحافظة:</Text><Text style={styles.userDetailVal}>{selectedUser.governorate || '-'}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>🏙️ المديرية:</Text><Text style={styles.userDetailVal}>{selectedUser.district || '-'}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>⭐ المستوى:</Text><Text style={styles.userDetailVal}>{selectedUser.level}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>🪙 العملات:</Text><Text style={styles.userDetailVal}>{selectedUser.coins}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>💎 الجواهر:</Text><Text style={styles.userDetailVal}>{selectedUser.gems}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>🏆 الانتصارات:</Text><Text style={styles.userDetailVal}>{selectedUser.wins}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>💀 الهزائم:</Text><Text style={styles.userDetailVal}>{selectedUser.losses}</Text></View>
                  <View style={styles.userDetailRow}><Text style={styles.userDetailLabel}>🕐 آخر ظهور:</Text><Text style={styles.userDetailVal}>{selectedUser.last_seen ? new Date(selectedUser.last_seen).toLocaleString('ar') : '-'}</Text></View>

                  <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>💰 إضافة رصيد</Text>
                  <View style={styles.addBalanceRow}>
                    <TextInput
                      style={styles.balanceInput}
                      value={addCoins}
                      onChangeText={setAddCoins}
                      placeholder="عملات"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="numeric"
                      textAlign="center"
                    />
                    <TextInput
                      style={styles.balanceInput}
                      value={addGems}
                      onChangeText={setAddGems}
                      placeholder="جواهر"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="numeric"
                      textAlign="center"
                    />
                  </View>
                  <Pressable style={styles.addBalanceBtn} onPress={handleAddBalance}>
                    <LinearGradient colors={['#CC0000', '#880000']} style={styles.addBalanceBtnGrad}>
                      <Text style={styles.addBalanceBtnText}>إضافة الرصيد</Text>
                    </LinearGradient>
                  </Pressable>
                </ScrollView>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Add Tournament Modal */}
      <Modal visible={showAddTournament} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🏆 بطولة جديدة</Text>
              <Pressable onPress={() => setShowAddTournament(false)} hitSlop={12}><MaterialIcons name="close" size={24} color={Colors.textPrimary} /></Pressable>
            </View>
            <TextInput
              style={styles.tournInput}
              value={tournamentName}
              onChangeText={setTournamentName}
              placeholder="اسم البطولة..."
              placeholderTextColor={Colors.textMuted}
              textAlign="right"
            />
            <Pressable style={styles.addTournBtn} onPress={handleAddTournament}>
              <LinearGradient colors={['#CC0000', '#880000']} style={styles.addTournGrad}>
                <Text style={styles.addTournText}>إنشاء البطولة</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  headerSub: { fontSize: FontSize.xs, color: Colors.admin },
  tabScroll: { marginBottom: Spacing.sm },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.surfaceCard, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.admin, borderColor: Colors.admin },
  tabText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.textPrimary },
  section: { padding: Spacing.lg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  statCard: { width: '48%', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center', borderWidth: 1 },
  statVal: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginTop: Spacing.xs },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  govRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.sm },
  govName: { width: 80, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right' },
  govBarBg: { flex: 1, height: 8, backgroundColor: Colors.surfaceCard, borderRadius: 4, overflow: 'hidden' },
  govBarFill: { height: '100%', borderRadius: 4 },
  govCount: { width: 28, fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.bold, textAlign: 'right' },
  aiStatus: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#001a00', padding: Spacing.md, borderRadius: Radius.md, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.success + '44' },
  aiDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success },
  aiText: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1, textAlign: 'right' },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.sm },
  userCard: { flexDirection: 'row', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 2, position: 'relative' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success, borderWidth: 2, borderColor: Colors.surfaceCard },
  userNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  userName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  adminTag: { backgroundColor: Colors.admin, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  adminTagText: { fontSize: FontSize.xs, color: Colors.textPrimary, fontWeight: FontWeight.bold },
  userEmail: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  userMeta: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 1 },
  userStats: { flexDirection: 'row', gap: Spacing.sm, marginTop: 4, flexWrap: 'wrap' },
  userStat: { fontSize: FontSize.xs, color: Colors.textSecondary },
  userDate: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  contactCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  contactLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  contactVal: { fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: FontWeight.semiBold, marginTop: 2 },
  addTournBtn: { borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.md },
  addTournGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: 14 },
  addTournText: { color: Colors.textPrimary, fontWeight: FontWeight.bold, fontSize: FontSize.md },
  tournamentNote: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  // Modals
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surfaceCard, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.lg, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  modalTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  userDetailRow: { flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.sm, backgroundColor: Colors.surface, borderRadius: Radius.sm, marginBottom: Spacing.xs },
  userDetailLabel: { fontSize: FontSize.sm, color: Colors.textMuted },
  userDetailVal: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  addBalanceRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  balanceInput: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, color: Colors.textPrimary, fontSize: FontSize.md, borderWidth: 1, borderColor: Colors.border },
  addBalanceBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  addBalanceBtnGrad: { paddingVertical: 14, alignItems: 'center' },
  addBalanceBtnText: { color: Colors.textPrimary, fontWeight: FontWeight.bold, fontSize: FontSize.md },
  tournInput: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, color: Colors.textPrimary, fontSize: FontSize.md, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md, textAlign: 'right' },
});

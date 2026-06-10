import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ScrollView, Modal, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useGame } from '@/hooks/useGame';
import { useAlert } from '@/template';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { FIGHTERS, WEAPONS, UPGRADE_PACKAGES, APP_CONFIG } from '@/constants/config';

const { width } = Dimensions.get('window');

const RARITY_COLORS: Record<string, string> = {
  legendary: '#FFD700', epic: '#8B5CF6', rare: '#3B82F6', common: '#888',
};
const RARITY_LABELS: Record<string, string> = {
  legendary: 'أسطوري', epic: 'ملحمي', rare: 'نادر', common: 'عادي',
};

export default function StoreScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { inventory, ownedFighters, loadInventory, purchaseWeapon, purchaseFighter, selectFighter, selectWeapon } = useGame();
  const { showAlert } = useAlert();
  const [activeTab, setActiveTab] = useState<'fighters' | 'weapons' | 'upgrades'>('fighters');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [filterRarity, setFilterRarity] = useState<string>('all');

  useEffect(() => { loadInventory(); }, []);

  const handleBuyFighter = async (fighter: typeof FIGHTERS[0]) => {
    const result = await purchaseFighter(fighter.id, fighter.price, fighter.currency as 'coins' | 'gems');
    if (result.success) {
      showAlert('تهانينا! 🏆', `تم شراء المقاتل ${fighter.name} بنجاح! يمكنك اختياره الآن للمعارك.`);
    } else {
      showAlert('تنبيه', result.error || 'فشل الشراء');
    }
  };

  const handleBuyWeapon = async (weapon: typeof WEAPONS[0]) => {
    const result = await purchaseWeapon(weapon.id, weapon.price, weapon.currency as 'coins' | 'gems');
    if (result.success) {
      showAlert('تهانينا! ⚔️', `تم شراء ${weapon.name} بنجاح!`);
    } else {
      showAlert('تنبيه', result.error || 'فشل الشراء');
    }
  };

  const handleSelectFighter = async (fighterId: string) => {
    await selectFighter(fighterId);
    showAlert('تم ✓', 'تم تفعيل المقاتل في معاركك القادمة');
  };

  const handleSelectWeapon = async (weaponId: string) => {
    await selectWeapon(weaponId);
    showAlert('تم ✓', 'تم تفعيل السلاح في معاركك القادمة');
  };

  const handlePackageBuy = (pkg: typeof UPGRADE_PACKAGES[0]) => {
    setSelectedPackage(pkg);
    setShowPayment(true);
  };

  const rarities = ['all', 'legendary', 'epic', 'rare', 'common'];
  const filteredFighters = filterRarity === 'all' ? FIGHTERS : FIGHTERS.filter(f => f.rarity === filterRarity);
  const filteredWeapons = filterRarity === 'all' ? WEAPONS : WEAPONS.filter(w => w.rarity === filterRarity);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1a1000', '#0a0a0a']} style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>🏪 المتجر</Text>
          <View style={styles.balanceRow}>
            <View style={styles.balance}>
              <Text style={styles.balanceIcon}>🪙</Text>
              <Text style={styles.balanceVal}>{user?.coins || 0}</Text>
            </View>
            <View style={styles.balance}>
              <Text style={styles.balanceIcon}>💎</Text>
              <Text style={styles.balanceVal}>{user?.gems || 0}</Text>
            </View>
          </View>
        </View>

        {/* Main Tabs */}
        <View style={styles.tabRow}>
          {(['fighters', 'weapons', 'upgrades'] as const).map(tab => (
            <Pressable key={tab} style={[styles.tab, activeTab === tab && styles.tabActive]} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'fighters' ? '⚔️ مقاتلون' : tab === 'weapons' ? '🗡️ أسلحة' : '🚀 شحن'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Rarity Filter */}
        {activeTab !== 'upgrades' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rarityScroll}>
            {rarities.map(r => (
              <Pressable key={r} style={[styles.rarityChip, filterRarity === r && { borderColor: r === 'all' ? Colors.primary : RARITY_COLORS[r], backgroundColor: (r === 'all' ? Colors.primary : RARITY_COLORS[r]) + '33' }]} onPress={() => setFilterRarity(r)}>
                <Text style={[styles.rarityChipText, filterRarity === r && { color: r === 'all' ? Colors.primary : RARITY_COLORS[r] }]}>
                  {r === 'all' ? 'الكل' : RARITY_LABELS[r]}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </LinearGradient>

      {/* FIGHTERS */}
      {activeTab === 'fighters' ? (
        <FlatList
          data={filteredFighters}
          keyExtractor={f => f.id}
          numColumns={2}
          renderItem={({ item: f }) => {
            const owned = ownedFighters.includes(f.id);
            const isSelected = user?.selected_fighter === f.id;
            return (
              <View style={[styles.fighterCard, { borderColor: RARITY_COLORS[f.rarity] + '55' }]}>
                <LinearGradient colors={[RARITY_COLORS[f.rarity] + '22', Colors.surfaceCard]} style={styles.fighterCardGrad}>
                  <View style={styles.fighterIconRow}>
                    <MaterialIcons name="sports-martial-arts" size={44} color={RARITY_COLORS[f.rarity]} />
                    {isSelected ? <View style={styles.selectedBadge}><Text style={styles.selectedBadgeText}>نشط</Text></View> : null}
                  </View>
                  <Text style={[styles.fighterName, { color: RARITY_COLORS[f.rarity] }]}>{f.name}</Text>
                  <Text style={styles.fighterGov}>{f.governorate}</Text>
                  <Text style={styles.fighterSpecialty}>{f.specialty}</Text>
                  <View style={styles.statsRow}>
                    <Text style={styles.statSmall}>⚔️{f.attack}</Text>
                    <Text style={styles.statSmall}>🛡️{f.defense}</Text>
                    <Text style={styles.statSmall}>💨{f.speed}</Text>
                  </View>
                  <Text style={[styles.rarityLabel, { color: RARITY_COLORS[f.rarity] }]}>{RARITY_LABELS[f.rarity]}</Text>
                  {owned ? (
                    <Pressable style={[styles.buyBtn, isSelected && styles.selectedBtn]} onPress={() => !isSelected && handleSelectFighter(f.id)}>
                      <Text style={styles.buyBtnText}>{isSelected ? '✅ منشط' : '▶ اختر'}</Text>
                    </Pressable>
                  ) : (
                    <Pressable style={styles.buyBtn} onPress={() => handleBuyFighter(f)}>
                      <LinearGradient colors={f.currency === 'gems' ? ['#8B5CF6', '#6D28D9'] : ['#CC0000', '#880000']} style={styles.buyBtnGrad}>
                        <Text style={styles.buyBtnText}>{f.price} {f.currency === 'gems' ? '💎' : '🪙'}</Text>
                      </LinearGradient>
                    </Pressable>
                  )}
                </LinearGradient>
              </View>
            );
          }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ gap: Spacing.sm }}
        />
      ) : null}

      {/* WEAPONS */}
      {activeTab === 'weapons' ? (
        <FlatList
          data={filteredWeapons}
          keyExtractor={w => w.id}
          numColumns={2}
          renderItem={({ item: w }) => {
            const owned = inventory.includes(w.id);
            const isSelected = user?.selected_weapon === w.id;
            return (
              <View style={[styles.fighterCard, { borderColor: RARITY_COLORS[w.rarity] + '55' }]}>
                <LinearGradient colors={[RARITY_COLORS[w.rarity] + '22', Colors.surfaceCard]} style={styles.fighterCardGrad}>
                  <View style={styles.fighterIconRow}>
                    <MaterialIcons name={(w as any).icon || 'sports-kabaddi'} size={40} color={RARITY_COLORS[w.rarity]} />
                    {isSelected ? <View style={styles.selectedBadge}><Text style={styles.selectedBadgeText}>نشط</Text></View> : null}
                  </View>
                  <Text style={[styles.fighterName, { color: RARITY_COLORS[w.rarity] }]}>{w.name}</Text>
                  <Text style={styles.fighterSpecialty} numberOfLines={2}>{w.description}</Text>
                  <Text style={styles.statSmall}>
                    {w.type === 'armor' ? `🛡️ +${(w as any).defense} دفاع` : `⚔️ +${w.attack} هجوم`}
                  </Text>
                  <Text style={[styles.rarityLabel, { color: RARITY_COLORS[w.rarity] }]}>{RARITY_LABELS[w.rarity]}</Text>
                  {owned ? (
                    <Pressable style={[styles.buyBtn, isSelected && styles.selectedBtn]} onPress={() => !isSelected && handleSelectWeapon(w.id)}>
                      <Text style={styles.buyBtnText}>{isSelected ? '✅ منشط' : '▶ اختر'}</Text>
                    </Pressable>
                  ) : (
                    <Pressable style={styles.buyBtn} onPress={() => handleBuyWeapon(w)}>
                      <LinearGradient colors={w.currency === 'gems' ? ['#8B5CF6', '#6D28D9'] : ['#CC0000', '#880000']} style={styles.buyBtnGrad}>
                        <Text style={styles.buyBtnText}>{w.price} {w.currency === 'gems' ? '💎' : '🪙'}</Text>
                      </LinearGradient>
                    </Pressable>
                  )}
                </LinearGradient>
              </View>
            );
          }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ gap: Spacing.sm }}
        />
      ) : null}

      {/* UPGRADES */}
      {activeTab === 'upgrades' ? (
        <ScrollView contentContainerStyle={styles.upgradeList} showsVerticalScrollIndicator={false}>
          <View style={styles.kuraymiBox}>
            <Text style={styles.kuraymiTitle}>💳 الدفع عبر البنك الكريمي</Text>
            <Text style={styles.kuraymiSub}>حوّل المبلغ وأرسل إيصال الدفع للإدارة</Text>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>حساب ريال يمني (YER):</Text>
              <Text style={styles.accountNum}>{APP_CONFIG.KURAIMI_YER}</Text>
            </View>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>حساب ريال سعودي (SAR):</Text>
              <Text style={styles.accountNum}>{APP_CONFIG.KURAIMI_SAR}</Text>
            </View>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>حساب دولار (USD):</Text>
              <Text style={styles.accountNum}>{APP_CONFIG.KURAIMI_USD}</Text>
            </View>
            <Pressable style={styles.contactAdmin} onPress={() => showAlert('تواصل', `تيليجرام: ${APP_CONFIG.TELEGRAM}\nإنستجرام: ${APP_CONFIG.INSTAGRAM}`)}>
              <MaterialIcons name="send" size={16} color={Colors.gold} />
              <Text style={styles.contactAdminText}>تواصل مع الإدارة بعد الدفع</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>اختر الحزمة المناسبة</Text>
          {UPGRADE_PACKAGES.map(pkg => (
            <Pressable key={pkg.id} style={({ pressed }) => [styles.pkgCard, pressed && { opacity: 0.8 }]} onPress={() => handlePackageBuy(pkg)}>
              <LinearGradient colors={['#1a1200', '#0d0d0d']} style={styles.pkgGrad}>
                <Text style={styles.pkgIcon}>{pkg.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.pkgLabel}>{pkg.label}</Text>
                  {pkg.badge ? <View style={styles.pkgBadgeBox}><Text style={styles.pkgBadgeText}>{pkg.badge}</Text></View> : null}
                </View>
                <View style={styles.priceBox}>
                  <Text style={styles.priceYer}>{pkg.price_yer} ر.ي</Text>
                  <Text style={styles.priceSar}>{pkg.price_sar} ر.س</Text>
                </View>
              </LinearGradient>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {/* Payment Modal */}
      <Modal visible={showPayment} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>💳 تفاصيل الدفع</Text>
              <Pressable onPress={() => setShowPayment(false)} hitSlop={12}>
                <MaterialIcons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            {selectedPackage ? (
              <ScrollView>
                <Text style={styles.pkgSummary}>{selectedPackage.icon} {selectedPackage.label}</Text>
                <View style={styles.paymentOptions}>
                  <Text style={styles.paymentOptionTitle}>المبالغ المطلوبة:</Text>
                  <Text style={styles.paymentOptionRow}>🇾🇪 ريال يمني: {selectedPackage.price_yer} ر.ي</Text>
                  <Text style={styles.paymentOptionRow}>🇸🇦 ريال سعودي: {selectedPackage.price_sar} ر.س</Text>
                  <Text style={styles.paymentOptionRow}>🇺🇸 دولار: ${selectedPackage.price_usd}</Text>
                </View>
                <Text style={styles.paymentSteps}>📋 خطوات الدفع:</Text>
                <Text style={styles.paymentStep}>1️⃣ حوّل المبلغ عبر بنك الكريمي</Text>
                <Text style={styles.paymentStep}>2️⃣ احتفظ بإيصال التحويل</Text>
                <Text style={styles.paymentStep}>3️⃣ أرسل الإيصال مع اسمك للإدارة</Text>
                <Text style={styles.paymentStep}>4️⃣ سيتم إضافة رصيدك خلال 24 ساعة</Text>
                <View style={styles.bankAccounts}>
                  <Text style={styles.bankTitle}>🏦 أرقام حسابات الكريمي:</Text>
                  <Text style={styles.bankAccount}>YER: {APP_CONFIG.KURAIMI_YER}</Text>
                  <Text style={styles.bankAccount}>SAR: {APP_CONFIG.KURAIMI_SAR}</Text>
                  <Text style={styles.bankAccount}>USD: {APP_CONFIG.KURAIMI_USD}</Text>
                </View>
                <Pressable style={styles.contactBtn} onPress={() => { setShowPayment(false); showAlert('تواصل مع الإدارة', `تيليجرام: ${APP_CONFIG.TELEGRAM}\nإنستجرام: ${APP_CONFIG.INSTAGRAM}\nجوال: ${APP_CONFIG.ADMIN_PHONE}`); }}>
                  <LinearGradient colors={['#CC0000', '#880000']} style={styles.contactBtnGrad}>
                    <MaterialIcons name="send" size={18} color={Colors.textPrimary} />
                    <Text style={styles.contactBtnText}>تواصل مع الإدارة الآن</Text>
                  </LinearGradient>
                </Pressable>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  balanceRow: { flexDirection: 'row', gap: 8 },
  balance: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full, gap: 4, borderWidth: 1, borderColor: Colors.border },
  balanceIcon: { fontSize: 14 },
  balanceVal: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  tabRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  tab: { flex: 1, paddingVertical: 9, borderRadius: Radius.md, backgroundColor: Colors.surfaceCard, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.textPrimary, fontWeight: FontWeight.semiBold },
  rarityScroll: { marginBottom: Spacing.sm },
  rarityChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.surfaceCard, borderWidth: 1, borderColor: Colors.border, marginRight: 8 },
  rarityChipText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  list: { padding: Spacing.md, gap: Spacing.sm },
  fighterCard: { flex: 1, borderWidth: 1, borderRadius: Radius.lg, overflow: 'hidden', maxWidth: (width - Spacing.md * 2 - Spacing.sm) / 2 },
  fighterCardGrad: { padding: Spacing.sm, alignItems: 'center' },
  fighterIconRow: { position: 'relative', alignItems: 'center', marginBottom: Spacing.xs, width: '100%' },
  selectedBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: Colors.success, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  selectedBadgeText: { fontSize: 9, color: Colors.textPrimary, fontWeight: FontWeight.bold },
  fighterName: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, textAlign: 'center', marginBottom: 2 },
  fighterGov: { fontSize: 10, color: Colors.textMuted, marginBottom: 2 },
  fighterSpecialty: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xs, lineHeight: 14 },
  statsRow: { flexDirection: 'row', gap: 6, marginBottom: Spacing.xs, flexWrap: 'wrap', justifyContent: 'center' },
  statSmall: { fontSize: 10, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  rarityLabel: { fontSize: 10, fontWeight: FontWeight.bold, marginBottom: Spacing.xs },
  buyBtn: { borderRadius: Radius.md, overflow: 'hidden', width: '100%' },
  selectedBtn: { backgroundColor: Colors.success + '22', borderRadius: Radius.md, paddingVertical: 6, alignItems: 'center', borderWidth: 1, borderColor: Colors.success },
  buyBtnGrad: { paddingVertical: 7, alignItems: 'center' },
  buyBtnText: { fontSize: FontSize.xs, color: Colors.textPrimary, fontWeight: FontWeight.bold },
  // Upgrades
  upgradeList: { padding: Spacing.lg },
  kuraymiBox: { backgroundColor: '#1a1500', borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.gold + '44', marginBottom: Spacing.xl },
  kuraymiTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.gold, marginBottom: Spacing.sm, textAlign: 'center' },
  kuraymiSub: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.md },
  accountRow: { flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.sm, backgroundColor: Colors.surface, borderRadius: Radius.sm, marginBottom: Spacing.xs },
  accountLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  accountNum: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  contactAdmin: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, justifyContent: 'center', marginTop: Spacing.md, padding: Spacing.sm, backgroundColor: Colors.gold + '11', borderRadius: Radius.md },
  contactAdminText: { color: Colors.gold, fontSize: FontSize.sm, fontWeight: FontWeight.semiBold },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md, textAlign: 'center' },
  pkgCard: { borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  pkgGrad: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
  pkgIcon: { fontSize: 36 },
  pkgLabel: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  pkgBadgeBox: { backgroundColor: Colors.gold, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, marginTop: 4 },
  pkgBadgeText: { fontSize: 10, color: '#000', fontWeight: FontWeight.bold },
  priceBox: { alignItems: 'flex-end' },
  priceYer: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primary },
  priceSar: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  // Payment Modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surfaceCard, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.lg, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  modalTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  pkgSummary: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.gold, textAlign: 'center', marginBottom: Spacing.lg },
  paymentOptions: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md },
  paymentOptionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  paymentOptionRow: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.xs },
  paymentSteps: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  paymentStep: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs, lineHeight: 22 },
  bankAccounts: { backgroundColor: '#1a1000', borderRadius: Radius.md, padding: Spacing.md, marginVertical: Spacing.md },
  bankTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.gold, marginBottom: Spacing.sm },
  bankAccount: { fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: FontWeight.medium, marginBottom: 4 },
  contactBtn: { borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.md },
  contactBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: 14 },
  contactBtnText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
});

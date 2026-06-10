import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';

const { width } = Dimensions.get('window');

const TABS = ['بث مباشر', 'مشاهدات', 'تعليم اللعبة', 'اللعبات'];

const LIVE_STREAMS = [
  { id: '1', title: 'بطولة صنعاء الكبرى', streamer: 'محمد المحارب', viewers: 1234, governorate: 'صنعاء', isLive: true },
  { id: '2', title: 'تحدي مقاتلي عدن', streamer: 'أحمد الفارس', viewers: 856, governorate: 'عدن', isLive: true },
  { id: '3', title: 'دوري المحافظات 2025', streamer: 'علي التعزي', viewers: 2100, governorate: 'تعز', isLive: true },
];

const VIDEOS = [
  { id: '1', title: 'أفضل 10 معارك في تاريخ اللعبة', views: '45K', duration: '12:34', category: 'مشاهدات' },
  { id: '2', title: 'تعليم الحركات الأساسية للمبتدئين', views: '89K', duration: '18:20', category: 'تعليم' },
  { id: '3', title: 'كيف تختار محارب قوي؟', views: '32K', duration: '8:15', category: 'تعليم' },
  { id: '4', title: 'معركة الأساطير - حضرموت vs صنعاء', views: '120K', duration: '25:40', category: 'مشاهدات' },
  { id: '5', title: 'استراتيجيات القتال المتقدمة', views: '67K', duration: '22:10', category: 'تعليم' },
  { id: '6', title: 'شرح كامل لنظام الترقية والمستويات', views: '54K', duration: '15:50', category: 'تعليم' },
];

const GAME_TYPES = [
  { id: '1', name: 'قتال فردي', icon: 'person', desc: 'قاتل خصم واحد في معركة مباشرة', players: '1 vs 1' },
  { id: '2', name: 'بطولة المحافظات', icon: 'emoji-events', desc: 'تنافس على لقب أفضل محافظة', players: 'جماعي' },
  { id: '3', name: 'تحدي السرعة', icon: 'flash-on', desc: 'أسرع لاعب يفوز في 30 ثانية', players: '1 vs 1' },
  { id: '4', name: 'حرب الفرق', icon: 'groups', desc: 'تعاون مع فريقك وانتصر', players: '4 vs 4' },
  { id: '5', name: 'البقاء للأقوى', icon: 'shield', desc: 'آخر محارب يبقى يفوز', players: 'جماعي' },
  { id: '6', name: 'وضع القصة', icon: 'menu-book', desc: 'احكي قصة بطلك عبر اليمن', players: 'فردي' },
];

const TUTORIAL_LESSONS = [
  { id: '1', title: 'الحركات الأساسية', icon: 'directions-walk', level: 'مبتدئ', duration: '5 دقائق' },
  { id: '2', title: 'أنواع الهجمات', icon: 'sports-kabaddi', level: 'مبتدئ', duration: '8 دقائق' },
  { id: '3', title: 'مهارات الدفاع', icon: 'security', level: 'متوسط', duration: '10 دقائق' },
  { id: '4', title: 'الضربات المميزة', icon: 'electric-bolt', level: 'متوسط', duration: '12 دقائق' },
  { id: '5', title: 'استراتيجيات متقدمة', icon: 'psychology', level: 'متقدم', duration: '20 دقائق' },
  { id: '6', title: 'أسرار الأبطال', icon: 'star', level: 'خبير', duration: '25 دقائق' },
];

export default function WatchScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState(0);

  const LEVEL_COLORS: Record<string, string> = {
    'مبتدئ': Colors.success, 'متوسط': Colors.warning, 'متقدم': Colors.primary, 'خبير': Colors.gold,
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#001a00', '#0a0a0a']} style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.headerTitle}>🎬 المشاهدة والتعلم</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
          {TABS.map((tab, idx) => (
            <Pressable key={idx} style={[styles.tab, activeTab === idx && styles.tabActive]} onPress={() => setActiveTab(idx)}>
              <Text style={[styles.tabText, activeTab === idx && styles.tabTextActive]}>{tab}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        {activeTab === 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔴 البث المباشر</Text>
            {LIVE_STREAMS.map(s => (
              <Pressable key={s.id} style={styles.streamCard}>
                <Image source={require('@/assets/images/arena_sanaa.jpg')} style={styles.streamThumb} contentFit="cover" />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.streamOverlay}>
                  <View style={styles.liveTag}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveTagText}>مباشر</Text>
                  </View>
                </LinearGradient>
                <View style={styles.streamInfo}>
                  <Text style={styles.streamTitle}>{s.title}</Text>
                  <Text style={styles.streamStreamer}>{s.streamer} • {s.governorate}</Text>
                  <Text style={styles.streamViewers}>👁️ {s.viewers.toLocaleString()} مشاهد</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {activeTab === 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📺 الفيديوهات</Text>
            {VIDEOS.filter(v => v.category === 'مشاهدات').map(v => (
              <Pressable key={v.id} style={styles.videoCard}>
                <Image source={require('@/assets/images/arena_aden.jpg')} style={styles.videoThumb} contentFit="cover" />
                <View style={styles.videoDuration}>
                  <Text style={styles.videoDurationText}>{v.duration}</Text>
                </View>
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle}>{v.title}</Text>
                  <Text style={styles.videoViews}>{v.views} مشاهدة</Text>
                </View>
                <MaterialIcons name="play-circle-outline" size={36} color={Colors.primary} />
              </Pressable>
            ))}
          </View>
        )}

        {activeTab === 2 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📚 تعلم اللعبة</Text>
            <View style={styles.aiLearning}>
              <MaterialIcons name="psychology" size={24} color={Colors.gold} />
              <Text style={styles.aiLearningText}>وكيل الذكاء الاصطناعي يتابع تقدمك ويقترح لك الدروس المناسبة</Text>
            </View>
            {TUTORIAL_LESSONS.map(lesson => (
              <Pressable key={lesson.id} style={styles.lessonCard}>
                <View style={[styles.lessonIcon, { backgroundColor: LEVEL_COLORS[lesson.level] + '22' }]}>
                  <MaterialIcons name={lesson.icon as any} size={28} color={LEVEL_COLORS[lesson.level]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lessonTitle}>{lesson.title}</Text>
                  <View style={styles.lessonMeta}>
                    <Text style={[styles.lessonLevel, { color: LEVEL_COLORS[lesson.level] }]}>{lesson.level}</Text>
                    <Text style={styles.lessonDuration}>• {lesson.duration}</Text>
                  </View>
                </View>
                <MaterialIcons name="play-circle-outline" size={32} color={Colors.primary} />
              </Pressable>
            ))}
          </View>
        )}

        {activeTab === 3 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎮 أنواع اللعبات</Text>
            {GAME_TYPES.map(g => (
              <Pressable key={g.id} style={styles.gameTypeCard}>
                <View style={styles.gameTypeIcon}>
                  <MaterialIcons name={g.icon as any} size={32} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.gameTypeName}>{g.name}</Text>
                  <Text style={styles.gameTypeDesc}>{g.desc}</Text>
                  <Text style={styles.gameTypePlayers}>👥 {g.players}</Text>
                </View>
                <Pressable style={styles.playBtn}>
                  <LinearGradient colors={['#CC0000', '#880000']} style={styles.playBtnGrad}>
                    <Text style={styles.playBtnText}>العب</Text>
                  </LinearGradient>
                </Pressable>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  tabScroll: { marginBottom: Spacing.sm },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full, backgroundColor: Colors.surfaceCard, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.textPrimary, fontWeight: FontWeight.semiBold },
  section: { padding: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  streamCard: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  streamThumb: { width: '100%', height: 140 },
  streamOverlay: { position: 'absolute', top: 0, left: 0, right: 0, height: 140, justifyContent: 'flex-start', padding: Spacing.sm },
  liveTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.error, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, gap: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.textPrimary },
  liveTagText: { fontSize: FontSize.xs, color: Colors.textPrimary, fontWeight: FontWeight.bold },
  streamInfo: { padding: Spacing.md },
  streamTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  streamStreamer: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  streamViewers: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  videoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
  videoThumb: { width: 80, height: 70 },
  videoDuration: { position: 'absolute', bottom: 4, left: 4, backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 4, paddingHorizontal: 4, paddingVertical: 2 },
  videoDurationText: { fontSize: FontSize.xs, color: Colors.textPrimary },
  videoInfo: { flex: 1 },
  videoTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  videoViews: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  aiLearning: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: '#1a1000', padding: Spacing.md, borderRadius: Radius.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: '#332200' },
  aiLearningText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, textAlign: 'right' },
  lessonCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  lessonIcon: { width: 52, height: 52, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center' },
  lessonTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  lessonMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  lessonLevel: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  lessonDuration: { fontSize: FontSize.xs, color: Colors.textMuted, marginLeft: 4 },
  gameTypeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  gameTypeIcon: { width: 56, height: 56, borderRadius: Radius.md, backgroundColor: Colors.primary + '22', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.primary + '44' },
  gameTypeName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  gameTypeDesc: { fontSize: FontSize.xs, color: Colors.textSecondary, lineHeight: 18, marginTop: 2 },
  gameTypePlayers: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  playBtn: { borderRadius: Radius.md, overflow: 'hidden' },
  playBtnGrad: { paddingHorizontal: 16, paddingVertical: 8 },
  playBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
});

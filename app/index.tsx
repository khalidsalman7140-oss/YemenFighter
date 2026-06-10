import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Pressable, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/hooks/useAuth';
import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      ]),
      Animated.timing(titleAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(btnAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>محارب اليمن ⚔️</Text>
        <Text style={styles.loadingSubText}>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.heroContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <Image
          source={require('@/assets/images/hero_banner.jpg')}
          style={styles.heroImage}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)', '#0a0a0a']}
          style={styles.gradient}
        />
      </Animated.View>

      {/* Yemen Flag Stripe */}
      <View style={styles.flagStripe}>
        <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
        <View style={[styles.stripe, { backgroundColor: '#FFFFFF' }]} />
        <View style={[styles.stripe, { backgroundColor: '#000000' }]} />
      </View>

      <Animated.View style={[styles.content, { opacity: titleAnim, paddingBottom: insets.bottom + 40 }]}>
        <Text style={styles.subtitle}>🇾🇪 لعبة القتال اليمنية الأولى</Text>
        <Text style={styles.title}>محارب{'\n'}اليمن</Text>
        <Text style={styles.tagline}>22 محافظة • 40 مقاتل • بطولات حقيقية</Text>
        <Text style={styles.tagline2}>اختر محافظتك • قاتل بشرف • ارتقِ إلى الأسطورية</Text>

        <Animated.View style={{ opacity: btnAnim, width: '100%', alignItems: 'center' }}>
          <Pressable
            style={({ pressed }) => [styles.loginBtn, pressed && styles.btnPressed]}
            onPress={() => router.push('/login')}
          >
            <LinearGradient colors={['#CC0000', '#990000']} style={styles.btnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={styles.loginBtnText}>دخول المحاربين ⚔️</Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.registerBtn, pressed && styles.btnPressed]}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.registerBtnText}>تسجيل مقاتل جديد 🛡️</Text>
          </Pressable>
        </Animated.View>

        <Text style={styles.version}>الإصدار 2.0 • اليمن 🇾🇪</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1, backgroundColor: '#0a0a0a', justifyContent: 'center', alignItems: 'center',
  },
  loadingText: { color: Colors.primary, fontSize: 28, fontWeight: FontWeight.bold },
  loadingSubText: { color: Colors.textMuted, fontSize: 14, marginTop: 8 },
  container: { flex: 1, backgroundColor: Colors.background },
  heroContainer: { position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.7 },
  heroImage: { width: '100%', height: '100%' },
  gradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '70%' },
  flagStripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 6, flexDirection: 'row' },
  stripe: { flex: 1 },
  content: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center', paddingHorizontal: Spacing.xl },
  subtitle: { fontSize: FontSize.sm, color: Colors.gold, fontWeight: FontWeight.semiBold, marginBottom: Spacing.sm, letterSpacing: 1 },
  title: { fontSize: 52, fontWeight: FontWeight.extraBold, color: Colors.textPrimary, textAlign: 'center', lineHeight: 60, marginBottom: Spacing.md, textShadowColor: Colors.primary, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 20 },
  tagline: { fontSize: FontSize.sm, color: Colors.gold, textAlign: 'center', marginBottom: 4 },
  tagline2: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xl },
  loginBtn: { width: '100%', marginBottom: Spacing.md, borderRadius: 14, overflow: 'hidden' },
  btnGradient: { paddingVertical: 16, alignItems: 'center' },
  loginBtnText: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, letterSpacing: 1 },
  registerBtn: { width: '100%', borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginBottom: Spacing.lg },
  registerBtnText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: FontWeight.semiBold },
  btnPressed: { opacity: 0.8 },
  version: { color: Colors.textMuted, fontSize: FontSize.xs },
});

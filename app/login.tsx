import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useAlert } from '@/template';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { APP_CONFIG } from '@/constants/config';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { showAlert } = useAlert();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [showAdminField, setShowAdminField] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      shake();
      showAlert('تنبيه', 'يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }
    setIsLoading(true);
    const result = await login(email.trim(), password.trim(), adminCode || undefined);
    setIsLoading(false);
    if (result.success) {
      router.replace('/(tabs)');
    } else {
      shake();
      showAlert('خطأ', result.error || 'فشل تسجيل الدخول');
    }
  };

  const checkAdminEmail = (text: string) => {
    setEmail(text);
    const isAdmin = text.toLowerCase() === APP_CONFIG.ADMIN_EMAIL.toLowerCase() || text === APP_CONFIG.ADMIN_PHONE;
    setShowAdminField(isAdmin);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <LinearGradient colors={['#0a0a0a', '#140000', '#0a0a0a']} style={styles.container}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.flagBar}>
            <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
            <View style={[styles.stripe, { backgroundColor: '#FFFFFF' }]} />
            <View style={[styles.stripe, { backgroundColor: '#1a1a1a' }]} />
          </View>

          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <MaterialIcons name="arrow-back" size={24} color={Colors.textPrimary} />
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.logo}>⚔️</Text>
            <Text style={styles.title}>دخول المحاربين</Text>
            <Text style={styles.subtitle}>سجّل دخولك واستمر في القتال</Text>
          </View>

          <Animated.View style={[styles.form, { transform: [{ translateX: shakeAnim }] }]}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>البريد الإلكتروني أو رقم الجوال</Text>
              <View style={styles.inputRow}>
                <MaterialIcons name="email" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={checkAdminEmail}
                  placeholder="example@email.com أو 7XXXXXXXX"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  textAlign="right"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>كلمة المرور</Text>
              <View style={styles.inputRow}>
                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                  <MaterialIcons name={showPassword ? 'visibility-off' : 'visibility'} size={20} color={Colors.textMuted} style={styles.inputIcon} />
                </Pressable>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="أدخل كلمة المرور"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPassword}
                  textAlign="right"
                />
              </View>
            </View>

            {showAdminField ? (
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: Colors.admin }]}>🔐 رمز الإدارة السري</Text>
                <View style={[styles.inputRow, { borderColor: Colors.admin }]}>
                  <MaterialIcons name="admin-panel-settings" size={20} color={Colors.admin} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={adminCode}
                    onChangeText={setAdminCode}
                    placeholder="أدخل الرمز السري"
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry
                    textAlign="right"
                  />
                </View>
                <Text style={styles.adminHint}>🔒 لوحة الإدارة متاحة لخالد سلمان فقط</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [styles.loginBtn, pressed && styles.btnPressed, isLoading && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <LinearGradient colors={['#CC0000', '#990000']} style={styles.btnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={styles.loginBtnText}>{isLoading ? 'جاري الدخول...' : 'دخول ⚔️'}</Text>
              </LinearGradient>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>أو</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable style={styles.registerLink} onPress={() => router.push('/register')}>
              <Text style={styles.registerLinkText}>مقاتل جديد؟ <Text style={{ color: Colors.primary }}>سجّل الآن</Text></Text>
            </Pressable>
          </Animated.View>

          <Text style={styles.footer}>🇾🇪 محارب اليمن • أقوى لعبة قتال يمنية</Text>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.xl },
  flagBar: { flexDirection: 'row', height: 4, marginBottom: Spacing.md, borderRadius: 2, overflow: 'hidden' },
  stripe: { flex: 1 },
  backBtn: { marginBottom: Spacing.md, alignSelf: 'flex-start' },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logo: { fontSize: 60, marginBottom: Spacing.sm },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary },
  form: { backgroundColor: Colors.surfaceCard, borderRadius: Radius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  inputGroup: { marginBottom: Spacing.md },
  label: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs, textAlign: 'right', fontWeight: FontWeight.medium },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.md },
  inputIcon: { marginRight: Spacing.sm },
  input: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, paddingVertical: 14, textAlign: 'right' },
  adminHint: { fontSize: FontSize.xs, color: Colors.admin, textAlign: 'right', marginTop: 4 },
  loginBtn: { borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.sm },
  btnGradient: { paddingVertical: 16, alignItems: 'center' },
  loginBtnText: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  btnPressed: { opacity: 0.8 },
  btnDisabled: { opacity: 0.6 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: Colors.textMuted, marginHorizontal: Spacing.sm, fontSize: FontSize.sm },
  registerLink: { alignItems: 'center' },
  registerLinkText: { color: Colors.textSecondary, fontSize: FontSize.md },
  footer: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.xs, marginTop: Spacing.xl },
});

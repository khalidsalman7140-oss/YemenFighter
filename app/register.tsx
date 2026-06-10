import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useAlert } from '@/template';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { APP_CONFIG, YEMENI_GOVERNORATES } from '@/constants/config';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const { showAlert } = useAlert();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [district, setDistrict] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showOTP, setShowOTP] = useState(false);

  const selectedGov = YEMENI_GOVERNORATES.find(g => g.id === governorate);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showAlert('تنبيه', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    if (password !== confirmPassword) {
      showAlert('تنبيه', 'كلمة المرور وتأكيدها غير متطابقتين');
      return;
    }
    if (password.length < 6) {
      showAlert('تنبيه', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    setIsLoading(true);
    const result = await register({
      email: email.trim(),
      displayName: name.trim(),
      phone: phone.trim() || undefined,
      password,
      governorate,
      district,
    });
    setIsLoading(false);
    if (result.success) {
      showAlert('مرحباً ' + name + ' 🎉', 'تم تسجيلك بنجاح في محارب اليمن! تحقق من بريدك إن طلب التطبيق ذلك.', [
        { text: 'ابدأ القتال!', onPress: () => router.replace('/(tabs)') }
      ]);
    } else {
      showAlert('خطأ', result.error || 'فشل التسجيل');
    }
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
            <Text style={styles.logo}>🛡️</Text>
            <Text style={styles.title}>انضم إلى المحاربين</Text>
            <Text style={styles.subtitle}>سجّل بياناتك الكاملة وابدأ رحلتك</Text>
          </View>

          <View style={styles.form}>
            {/* Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>الاسم الكامل *</Text>
              <View style={styles.inputRow}>
                <MaterialIcons name="person" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input} value={name} onChangeText={setName}
                  placeholder="اسمك الحربي" placeholderTextColor={Colors.textMuted} textAlign="right"
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>البريد الإلكتروني *</Text>
              <View style={styles.inputRow}>
                <MaterialIcons name="email" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input} value={email} onChangeText={setEmail}
                  placeholder="example@email.com" placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address" autoCapitalize="none" textAlign="right"
                />
              </View>
            </View>

            {/* Phone */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>رقم الجوال (للتواصل مع الأعضاء)</Text>
              <View style={styles.inputRow}>
                <MaterialIcons name="phone" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input} value={phone} onChangeText={setPhone}
                  placeholder="7XXXXXXXX" placeholderTextColor={Colors.textMuted}
                  keyboardType="phone-pad" textAlign="right"
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>كلمة المرور *</Text>
              <View style={styles.inputRow}>
                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                  <MaterialIcons name={showPassword ? 'visibility-off' : 'visibility'} size={20} color={Colors.textMuted} style={styles.inputIcon} />
                </Pressable>
                <TextInput
                  style={styles.input} value={password} onChangeText={setPassword}
                  placeholder="6 أحرف على الأقل" placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showPassword} textAlign="right"
                />
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>تأكيد كلمة المرور *</Text>
              <View style={[styles.inputRow, confirmPassword && password !== confirmPassword ? { borderColor: Colors.error } : {}]}>
                <MaterialIcons name="lock" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword}
                  placeholder="أعد كتابة كلمة المرور" placeholderTextColor={Colors.textMuted}
                  secureTextEntry textAlign="right"
                />
              </View>
            </View>

            {/* Governorate */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>المحافظة (اختياري)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.govScroll}>
                {YEMENI_GOVERNORATES.map(gov => (
                  <Pressable
                    key={gov.id}
                    style={[styles.govChip, governorate === gov.id && styles.govChipActive]}
                    onPress={() => { setGovernorate(gov.id); setDistrict(''); }}
                  >
                    <Text style={[styles.govChipText, governorate === gov.id && styles.govChipTextActive]}>{gov.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* District */}
            {selectedGov && selectedGov.districts.length > 0 ? (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>المديرية (اختياري)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.govScroll}>
                  {selectedGov.districts.map(d => (
                    <Pressable
                      key={d}
                      style={[styles.govChip, styles.govChipSmall, district === d && styles.govChipActive]}
                      onPress={() => setDistrict(d)}
                    >
                      <Text style={[styles.govChipText, styles.govChipTextSmall, district === d && styles.govChipTextActive]}>{d}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [styles.registerBtn, pressed && styles.btnPressed, isLoading && styles.btnDisabled]}
              onPress={handleRegister}
              disabled={isLoading}
            >
              <LinearGradient colors={['#CC0000', '#990000']} style={styles.btnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={styles.registerBtnText}>{isLoading ? 'جاري التسجيل...' : 'تسجيل وابدأ القتال ⚔️'}</Text>
              </LinearGradient>
            </Pressable>

            <Pressable style={styles.loginLink} onPress={() => router.push('/login')}>
              <Text style={styles.loginLinkText}>لديك حساب؟ <Text style={{ color: Colors.primary }}>سجّل دخول</Text></Text>
            </Pressable>
          </View>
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
  govScroll: { marginTop: Spacing.xs },
  govChip: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: Colors.surface, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm },
  govChipSmall: { paddingHorizontal: 10, paddingVertical: 6 },
  govChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  govChipText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  govChipTextSmall: { fontSize: FontSize.xs },
  govChipTextActive: { color: Colors.textPrimary },
  registerBtn: { borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.sm },
  btnGradient: { paddingVertical: 16, alignItems: 'center' },
  registerBtnText: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  btnPressed: { opacity: 0.8 },
  btnDisabled: { opacity: 0.6 },
  loginLink: { alignItems: 'center', marginTop: Spacing.md },
  loginLinkText: { color: Colors.textSecondary, fontSize: FontSize.md },
});

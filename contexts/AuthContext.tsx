import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getSupabaseClient } from '@/template';
import { profileService, UserProfile } from '@/services/supabaseService';
import { APP_CONFIG } from '@/constants/config';

const supabase = getSupabaseClient();

interface AuthContextType {
  user: UserProfile | null;
  supaUser: any;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, adminCode?: string) => Promise<{ success: boolean; error?: string }>;
  register: (params: { email: string; displayName: string; phone?: string; password: string; governorate?: string; district?: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<UserProfile>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [supaUser, setSupaUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = useCallback(async (supabaseUser: any) => {
    if (!supabaseUser) { setUser(null); setIsLoading(false); return; }
    setSupaUser(supabaseUser);
    const profile = await profileService.getProfile(supabaseUser.id);
    if (profile) {
      const email = supabaseUser.email?.toLowerCase() || '';
      const isAdminEmail = email === APP_CONFIG.ADMIN_EMAIL.toLowerCase() ||
        email === APP_CONFIG.ADMIN_EMAIL_ALT.toLowerCase();
      setUser({ ...profile, is_admin: profile.is_admin || isAdminEmail });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      loadProfile(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const login = async (email: string, password: string, adminCode?: string) => {
    const emailLower = email.toLowerCase();
    const isAdminAttempt = emailLower === APP_CONFIG.ADMIN_EMAIL.toLowerCase() ||
      emailLower === APP_CONFIG.ADMIN_EMAIL_ALT.toLowerCase() ||
      email === APP_CONFIG.ADMIN_PHONE;
    if (isAdminAttempt && adminCode) {
      const validCode = adminCode === APP_CONFIG.ADMIN_SECRET_CODE ||
        adminCode === APP_CONFIG.ADMIN_SECRET_CODE_ALT;
      if (!validCode) return { success: false, error: 'رمز الإدارة السري غير صحيح' };
    }
    // Support login by phone (use email field)
    let loginEmail = email;
    if (!email.includes('@')) {
      // phone login — search for user email
      const users = await profileService.searchUsers(email);
      if (users.length > 0 && users[0].email) loginEmail = users[0].email;
      else return { success: false, error: 'رقم الجوال غير مسجل' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });
    if (error) return { success: false, error: 'البريد أو كلمة المرور غير صحيحة' };
    await profileService.setOnline(data.user.id, true);
    return { success: true };
  };

  const register = async (params: { email: string; displayName: string; phone?: string; password: string; governorate?: string; district?: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: { data: { display_name: params.displayName } },
    });
    if (error) {
      if (error.message.includes('already')) return { success: false, error: 'البريد الإلكتروني مسجل مسبقاً' };
      return { success: false, error: error.message };
    }
    if (data.user) {
      await profileService.initProfile(data.user.id, params.email, params.displayName, params.phone);
      if (params.governorate || params.district) {
        await profileService.updateProfile(data.user.id, {
          governorate: params.governorate,
          district: params.district,
        });
      }
    }
    return { success: true };
  };

  const logout = async () => {
    if (user) await profileService.setOnline(user.id, false);
    await supabase.auth.signOut();
    setUser(null);
    setSupaUser(null);
  };

  const updateUser = async (updates: Partial<UserProfile>) => {
    if (!supaUser) return;
    await profileService.updateProfile(supaUser.id, updates);
    if (user) setUser({ ...user, ...updates });
  };

  const refreshUser = async () => {
    if (supaUser) await loadProfile(supaUser);
  };

  const isAdmin = user?.is_admin ||
    supaUser?.email?.toLowerCase() === APP_CONFIG.ADMIN_EMAIL.toLowerCase() ||
    supaUser?.email?.toLowerCase() === APP_CONFIG.ADMIN_EMAIL_ALT.toLowerCase() || false;

  return (
    <AuthContext.Provider value={{
      user, supaUser, isLoading,
      isAuthenticated: !!user,
      isAdmin,
      login, register, logout, updateUser, refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

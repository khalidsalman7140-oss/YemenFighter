import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CONFIG } from '@/constants/config';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  location?: string;
  avatar?: string;
  level: number;
  xp: number;
  coins: number;
  gems: number;
  wins: number;
  losses: number;
  rank: string;
  governorate?: string;
  registeredAt: string;
  lastSeen: string;
  isAdmin: boolean;
  deviceInfo?: string;
  latitude?: number;
  longitude?: number;
}

const USERS_KEY = 'yemen_fighters_users';
const CURRENT_USER_KEY = 'yemen_fighters_current_user';

export const authService = {
  async getUsers(): Promise<User[]> {
    const data = await AsyncStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveUsers(users: User[]): Promise<void> {
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  async register(params: {
    email: string;
    name: string;
    phone?: string;
    password: string;
    governorate?: string;
  }): Promise<{ success: boolean; user?: User; error?: string }> {
    const users = await this.getUsers();
    const exists = users.find(u => u.email.toLowerCase() === params.email.toLowerCase());
    if (exists) return { success: false, error: 'البريد الإلكتروني مسجل مسبقاً' };

    const isAdmin = 
      params.email.toLowerCase() === APP_CONFIG.ADMIN_EMAIL.toLowerCase() ||
      params.phone === APP_CONFIG.ADMIN_PHONE;

    const newUser: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: params.email,
      name: params.name,
      phone: params.phone,
      level: 1,
      xp: 0,
      coins: APP_CONFIG.INITIAL_COINS,
      gems: APP_CONFIG.INITIAL_GEMS,
      wins: 0,
      losses: 0,
      rank: 'مبتدئ',
      governorate: params.governorate,
      registeredAt: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      isAdmin,
    };

    users.push(newUser);
    await this.saveUsers(users);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return { success: true, user: newUser };
  },

  async login(params: {
    email: string;
    password: string;
    adminCode?: string;
  }): Promise<{ success: boolean; user?: User; isAdmin?: boolean; error?: string }> {
    const users = await this.getUsers();
    const user = users.find(u => u.email.toLowerCase() === params.email.toLowerCase());
    if (!user) return { success: false, error: 'البريد الإلكتروني غير مسجل' };

    const isAdminLogin =
      (params.email.toLowerCase() === APP_CONFIG.ADMIN_EMAIL.toLowerCase() ||
        params.password === APP_CONFIG.ADMIN_PHONE) &&
      (params.adminCode === APP_CONFIG.ADMIN_SECRET_CODE || params.email.toLowerCase() === APP_CONFIG.ADMIN_EMAIL.toLowerCase());

    const updatedUser = { ...user, lastSeen: new Date().toISOString(), isAdmin: user.isAdmin || isAdminLogin };

    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    await this.saveUsers(updatedUsers);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));

    return { success: true, user: updatedUser, isAdmin: updatedUser.isAdmin };
  },

  async getCurrentUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  async updateUser(updates: Partial<User>): Promise<void> {
    const current = await this.getCurrentUser();
    if (!current) return;
    const updated = { ...current, ...updates };
    const users = await this.getUsers();
    const updatedUsers = users.map(u => u.id === updated.id ? updated : u);
    await this.saveUsers(updatedUsers);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated));
  },

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  },

  async getAllUsers(): Promise<User[]> {
    return this.getUsers();
  },
};

// Yemen Fighting Game - Theme Constants
// Colors inspired by Yemen flag: Red, White, Black

export const Colors = {
  // Primary Yemen flag colors
  primary: '#CC0000',        // Yemen red
  primaryDark: '#990000',
  primaryLight: '#FF3333',
  
  // Background
  background: '#0a0a0a',
  surface: '#141414',
  surfaceElevated: '#1e1e1e',
  surfaceCard: '#242424',
  
  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#AAAAAA',
  textMuted: '#666666',
  textAccent: '#FFD700',      // Gold accent
  
  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Special
  gold: '#FFD700',
  goldLight: '#FFF3B0',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
  
  // Borders
  border: '#2a2a2a',
  borderActive: '#CC0000',
  
  // Admin
  admin: '#8B5CF6',
  adminDark: '#6D28D9',
  
  // Overlay
  overlay: 'rgba(0,0,0,0.7)',
  overlayLight: 'rgba(0,0,0,0.4)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  hero: 40,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
  extraBold: '800' as const,
};

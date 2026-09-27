import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  primary: '#2563eb',
  primaryDark: '#1d4ed8',
  primaryLight: '#3b82f6',
  primarySoft: '#eff6ff',
  primaryTint: '#dbeafe',
  text: '#0f172a',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  border: '#e2e8f0',
  hairline: '#e5e7eb',
  background: '#f5f7fb',
  surface: '#ffffff',
  success: '#16a34a',
  successSoft: '#dcfce7',
  warning: '#d97706',
  warningSoft: '#fef3c7',
  danger: '#dc2626',
  dangerSoft: '#fee2e2',
  white: '#ffffff',
} as const;

export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 } as const;

export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const typography = {
  display: { fontSize: 64, fontWeight: '800', letterSpacing: -1, color: colors.text },
  largeTitle: { fontSize: 32, fontWeight: '700', letterSpacing: 0.3, color: colors.text },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: 0.2, color: colors.text },
  headline: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2, color: colors.text },
  body: { fontSize: 16, fontWeight: '400', letterSpacing: -0.2, color: colors.text },
  callout: { fontSize: 15, fontWeight: '400', letterSpacing: -0.1, color: colors.textSecondary },
  caption: { fontSize: 13, fontWeight: '400', color: colors.textSecondary },
  overline: { fontSize: 12, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase', color: colors.textSecondary },
} as const satisfies Record<string, TextStyle>;

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  ios: { shadowColor: '#0f172a', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  android: { elevation: 2 },
  default: { shadowColor: '#0f172a', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
});

export const theme = { colors, spacing, radii, typography, shadow } as const;

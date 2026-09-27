import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from './Icon';
import { colors, radii, spacing } from './theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, { bg: string; fg: string }> = {
  primary: { bg: colors.primary, fg: colors.white },
  secondary: { bg: colors.primarySoft, fg: colors.primary },
  ghost: { bg: 'transparent', fg: colors.primary },
  destructive: { bg: colors.danger, fg: colors.white },
};

const SIZES: Record<ButtonSize, { height: number; px: number; font: number }> = {
  sm: { height: 34, px: spacing.sm, font: 14 },
  md: { height: 44, px: spacing.md, font: 16 },
  lg: { height: 52, px: spacing.lg, font: 17 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  accessibilityLabel?: string;
}) {
  const { bg, fg } = VARIANTS[variant];
  const s = SIZES[size];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: s.height,
        paddingHorizontal: s.px,
        borderRadius: radii.md,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        {loading ? (
          <ActivityIndicator testID="button-loading" size="small" color={fg} />
        ) : icon ? (
          <Icon name={icon} size={s.font + 2} color={fg} />
        ) : null}
        <Text style={{ color: fg, fontSize: s.font, fontWeight: '600' }}>{title}</Text>
      </View>
    </Pressable>
  );
}

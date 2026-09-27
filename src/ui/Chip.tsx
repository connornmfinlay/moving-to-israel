import { Pressable, Text } from 'react-native';
import { colors, radii, spacing } from './theme';

export function Chip({
  label,
  selected = false,
  disabled = false,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={disabled ? { selected, disabled } : { selected }}
      disabled={disabled || undefined}
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.sm,
        paddingVertical: 6,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primary : colors.surface,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Text style={{ color: selected ? colors.white : colors.text, fontSize: 14, fontWeight: selected ? '600' : '500' }}>{label}</Text>
    </Pressable>
  );
}

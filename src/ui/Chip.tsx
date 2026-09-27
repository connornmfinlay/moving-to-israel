import { Pressable, Text } from 'react-native';
import { colors, radii, spacing } from './theme';

export function Chip({ label, selected = false, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.sm,
        paddingVertical: 6,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primary : colors.surface,
      }}
    >
      <Text style={{ color: selected ? colors.white : colors.text, fontSize: 14, fontWeight: selected ? '600' : '500' }}>{label}</Text>
    </Pressable>
  );
}

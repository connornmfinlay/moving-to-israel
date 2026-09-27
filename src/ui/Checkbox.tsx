import { Pressable } from 'react-native';
import { Icon } from './Icon';
import { colors, radii } from './theme';

export function Checkbox({
  checked,
  onToggle,
  accessibilityLabel,
  size = 24,
}: {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
  size?: number;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked }}
      onPress={onToggle}
      hitSlop={8}
      style={{
        width: size,
        height: size,
        borderRadius: radii.pill,
        borderWidth: 2,
        borderColor: checked ? colors.primary : colors.textMuted,
        backgroundColor: checked ? colors.primary : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? <Icon name="checkmark" size={size * 0.65} color={colors.white} /> : null}
    </Pressable>
  );
}

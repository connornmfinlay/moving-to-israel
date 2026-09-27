import { Pressable, Text } from 'react-native';
import { Icon, colors, radii, spacing, typography } from '../ui';

/** Route to the assistant with `question` prefilled. */
export function askHref(question: string) {
  return { pathname: '/forgetting', params: { q: question } } as const;
}

/** A small pill link that opens the assistant with a prefilled question. */
export function AskChip({ label, question, onAsk }: { label: string; question: string; onAsk: (question: string) => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => onAsk(question)}
      style={({ pressed }) => ({
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xxs,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        borderRadius: radii.pill,
        backgroundColor: colors.primarySoft,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Icon name="sparkles" size={16} color={colors.primary} />
      <Text style={{ ...typography.callout, color: colors.primary, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

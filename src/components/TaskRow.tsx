import { Pressable, Text, View } from 'react-native';
import { daysUntil } from '../logic/dates';
import { Icon, type IconName, colors, radii, spacing, typography } from '../ui';

export type TaskRowTask = { id: number; title: string; deadline: string | null; category?: string };

type Props = { task: TaskRowTask; onPress: (id: number) => void; now?: Date; showCategory?: boolean };

const CATEGORY_ICONS: Record<string, IconName> = {
  immigration: 'document-text-outline',
  housing: 'home-outline',
  money: 'wallet-outline',
  healthcare: 'medkit-outline',
  work: 'briefcase-outline',
  packing: 'cube-outline',
  travel: 'airplane-outline',
  'home-admin': 'clipboard-outline',
  'after-arrival': 'flag-outline',
};

/** Ionicon for a task category, with a generic fallback. */
export function categoryIcon(category: string | undefined): IconName {
  return (category && CATEGORY_ICONS[category]) || 'checkbox-outline';
}

/** Human due label for a deadline, e.g. "Due in 3d" or "2d overdue". */
export function dueLabel(deadline: string | null, now: Date): string {
  const days = daysUntil(deadline, now);
  if (days === null) return 'No deadline';
  if (days < 0) return `${-days}d overdue`;
  if (days === 0) return 'Due today';
  return `Due in ${days}d`;
}

/** A tappable task summary: optional category icon, title and due label (overdue in the danger colour). */
export function TaskRow({ task, onPress, now = new Date(), showCategory = false }: Props) {
  const text = dueLabel(task.deadline, now);
  const overdue = (daysUntil(task.deadline, now) ?? 0) < 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${text}`}
      onPress={() => onPress(task.id)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {showCategory ? (
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radii.pill,
            backgroundColor: overdue ? colors.dangerSoft : colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={categoryIcon(task.category)} size={18} color={overdue ? colors.danger : colors.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={typography.body}>{task.title}</Text>
        <Text style={{ ...typography.caption, color: overdue ? colors.danger : colors.textSecondary }}>{text}</Text>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

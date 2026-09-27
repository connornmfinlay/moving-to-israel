import { Text, View } from 'react-native';
import { Card, Checkbox, colors, Icon, radii, Screen, SectionHeader, spacing, typography } from '../ui';

export type AdventureItem = { id: number; title: string; done: boolean };

type Props = {
  adventures: readonly AdventureItem[];
  onToggle: (id: number) => void;
};

/** "X/N adventures completed" caption shared by the adventures screen and dashboard. */
export function adventureCount(adventures: readonly AdventureItem[]): string {
  const done = adventures.filter((adventure) => adventure.done).length;
  return `${done}/${adventures.length} adventures completed`;
}

function ProgressCard({ adventures }: { adventures: readonly AdventureItem[] }) {
  const done = adventures.filter((adventure) => adventure.done).length;
  const ratio = adventures.length ? done / adventures.length : 0;
  return (
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{
            width: spacing.xxxl,
            height: spacing.xxxl,
            borderRadius: radii.pill,
            backgroundColor: colors.successSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="compass-outline" size={22} color={colors.success} />
        </View>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text accessibilityRole="header" style={typography.headline}>
            {adventureCount(adventures)}
          </Text>
          <Text style={typography.caption}>Little adventures to make Israel feel like home</Text>
        </View>
      </View>
      <View style={{ height: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.border, overflow: 'hidden' }}>
        <View style={{ width: `${ratio * 100}%`, height: '100%', borderRadius: radii.pill, backgroundColor: colors.success }} />
      </View>
    </Card>
  );
}

/** First 100 Days adventures checklist with a completed-count header. */
export function Adventures({ adventures, onToggle }: Props) {
  return (
    <Screen>
      <ProgressCard adventures={adventures} />
      <SectionHeader title="Checklist" />
      <Card style={{ paddingVertical: spacing.xs }}>
        {adventures.map((adventure, index) => (
          <View
            key={adventure.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              paddingVertical: spacing.sm,
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: colors.hairline,
            }}
          >
            <Checkbox checked={adventure.done} onToggle={() => onToggle(adventure.id)} accessibilityLabel={adventure.title} />
            <Text
              onPress={() => onToggle(adventure.id)}
              style={[typography.body, { flex: 1 }, adventure.done && { color: colors.textMuted, textDecorationLine: 'line-through' }]}
            >
              {adventure.title}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

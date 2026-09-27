import { Pressable, ScrollView, Text, View } from 'react-native';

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

/** First 100 Days adventures checklist with a completed-count header. */
export function Adventures({ adventures, onToggle }: Props) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
      <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>
        {adventureCount(adventures)}
      </Text>
      {adventures.map((adventure) => (
        <Pressable
          key={adventure.id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: adventure.done }}
          accessibilityLabel={adventure.title}
          onPress={() => onToggle(adventure.id)}
          style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 8 }}
        >
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              borderWidth: 2,
              borderColor: adventure.done ? '#16a34a' : '#9ca3af',
              backgroundColor: adventure.done ? '#16a34a' : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {adventure.done ? <Text style={{ color: 'white', fontWeight: '700' }}>{'✓'}</Text> : null}
          </View>
          <Text style={{ flex: 1, color: adventure.done ? '#6b7280' : '#111827', textDecorationLine: adventure.done ? 'line-through' : 'none' }}>
            {adventure.title}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

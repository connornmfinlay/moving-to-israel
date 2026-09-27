import { Pressable, ScrollView, Text } from 'react-native';

export type MoreRoute = '/budget' | '/settings' | '/map' | '/timeline' | '/journal' | '/hebrew' | '/adventures';

// Secondary screens. Append an entry here to add a screen to the hub.
export const MORE_ITEMS: { label: string; route: MoreRoute; description: string }[] = [
  { label: 'Budget', route: '/budget', description: 'Moving costs and your budget target' },
  { label: 'Settings', route: '/settings', description: 'Edit your profile and move date' },
  { label: 'Map', route: '/map', description: 'Places you want to remember in Israel' },
  { label: 'Timeline', route: '/timeline', description: 'Your move, phase by phase' },
  { label: 'Journal', route: '/journal', description: 'Moments from your move, as a story' },
  { label: 'Hebrew', route: '/hebrew', description: 'Everyday phrases for each stage of the move' },
  { label: 'First 100 Days', route: '/adventures', description: 'Adventures for your first 100 days in Israel' },
];

export function MoreHub({ onNavigate }: { onNavigate: (route: MoreRoute) => void }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {MORE_ITEMS.map(({ label, route, description }) => (
        <Pressable
          key={route}
          accessibilityRole="link"
          accessibilityLabel={label}
          onPress={() => onNavigate(route)}
          style={{ padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: 'white' }}
        >
          <Text style={{ fontSize: 16, fontWeight: '600' }}>{label}</Text>
          <Text style={{ color: '#6b7280', marginTop: 4 }}>{description}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

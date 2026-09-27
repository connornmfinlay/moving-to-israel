import { Pressable, Text, View } from 'react-native';
import { MORE_ITEMS } from './MoreHub';

export type NavRoute = '/' | '/tasks' | '/life' | '/forgetting' | '/more';

export const NAV_ITEMS: { label: string; route: NavRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'Tasks', route: '/tasks' },
  { label: 'Bucket list', route: '/life' },
  { label: 'Assistant', route: '/forgetting' },
  { label: 'More', route: '/more' },
];

function matches(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function isActive(pathname: string, route: NavRoute): boolean {
  if (route === '/') return pathname === '/';
  if (route === '/more') return [route, ...MORE_ITEMS.map((item) => item.route)].some((r) => matches(pathname, r));
  return matches(pathname, route);
}

export function NavBar({ pathname, onNavigate }: { pathname: string; onNavigate: (route: NavRoute) => void }) {
  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e5e7eb', backgroundColor: 'white', paddingBottom: 16 }}
    >
      {NAV_ITEMS.map(({ label, route }) => {
        const active = isActive(pathname, route);
        return (
          <Pressable
            key={route}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: active }}
            onPress={() => onNavigate(route)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: 12 }}
          >
            <Text style={{ color: active ? '#2563eb' : '#6b7280', fontWeight: active ? '600' : '400' }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

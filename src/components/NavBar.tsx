import { useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../ui/Icon';
import { colors } from '../ui/theme';
import { MORE_ITEMS } from './MoreHub';

/** Height of the bar above the bottom safe-area inset. */
export const NAV_BAR_HEIGHT = 56;

export type NavRoute = '/' | '/tasks' | '/life' | '/forgetting' | '/more';

export const NAV_ITEMS: { label: string; route: NavRoute; icon: IconName; activeIcon: IconName }[] = [
  { label: 'Home', route: '/', icon: 'home-outline', activeIcon: 'home' },
  { label: 'Tasks', route: '/tasks', icon: 'checkbox-outline', activeIcon: 'checkbox' },
  { label: 'Bucket list', route: '/life', icon: 'star-outline', activeIcon: 'star' },
  { label: 'Assistant', route: '/forgetting', icon: 'sparkles-outline', activeIcon: 'sparkles' },
  { label: 'More', route: '/more', icon: 'ellipsis-horizontal-circle-outline', activeIcon: 'ellipsis-horizontal-circle' },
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
  const bottom = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.hairline,
        backgroundColor: colors.surface,
        paddingBottom: Math.max(bottom, 8),
      }}
    >
      {NAV_ITEMS.map(({ label, route, icon, activeIcon }) => {
        const active = isActive(pathname, route);
        const tint = active ? colors.primary : colors.textMuted;
        return (
          <Pressable
            key={route}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: active }}
            onPress={() => onNavigate(route)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: NAV_BAR_HEIGHT, gap: 2 }}
          >
            <Icon name={active ? activeIcon : icon} size={24} color={tint} />
            <Text style={{ color: tint, fontSize: 11, fontWeight: active ? '600' : '500' }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

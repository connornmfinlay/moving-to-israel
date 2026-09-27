import { Fragment } from 'react';
import { View } from 'react-native';
import { Card, colors, type IconName, LIST_ROW_ICON_SIZE, ListRow, Screen, SectionHeader, spacing } from '../ui';

export type MoreRoute = '/budget' | '/settings' | '/map' | '/timeline' | '/journal' | '/hebrew' | '/adventures';

type MoreGroup = 'Plan the move' | 'Life in Israel' | 'App';

type MoreItem = {
  label: string;
  route: MoreRoute;
  description: string;
  group: MoreGroup;
  icon: IconName;
  tint: { fg: string; bg: string };
};

const TINTS = {
  blue: { fg: colors.primary, bg: colors.primarySoft },
  navy: { fg: colors.primaryDark, bg: colors.primaryTint },
  green: { fg: colors.success, bg: colors.successSoft },
  solidGreen: { fg: colors.white, bg: colors.success },
  amber: { fg: colors.warning, bg: colors.warningSoft },
  red: { fg: colors.danger, bg: colors.dangerSoft },
  grey: { fg: colors.textSecondary, bg: colors.border },
} as const;

const GROUPS: MoreGroup[] = ['Plan the move', 'Life in Israel', 'App'];

// Secondary screens. Append an entry here to add a screen to the hub.
export const MORE_ITEMS: MoreItem[] = [
  { label: 'Budget', route: '/budget', description: 'Moving costs and your budget target', group: 'Plan the move', icon: 'wallet-outline', tint: TINTS.green },
  { label: 'Settings', route: '/settings', description: 'Edit your profile and move date', group: 'App', icon: 'settings-outline', tint: TINTS.grey },
  { label: 'Map', route: '/map', description: 'Places you want to remember in Israel', group: 'Life in Israel', icon: 'map-outline', tint: TINTS.red },
  { label: 'Timeline', route: '/timeline', description: 'Your move, phase by phase', group: 'Plan the move', icon: 'git-commit-outline', tint: TINTS.blue },
  { label: 'Journal', route: '/journal', description: 'Moments from your move, as a story', group: 'Plan the move', icon: 'book-outline', tint: TINTS.amber },
  { label: 'Hebrew', route: '/hebrew', description: 'Everyday phrases for each stage of the move', group: 'Life in Israel', icon: 'chatbubbles-outline', tint: TINTS.navy },
  { label: 'First 100 Days', route: '/adventures', description: 'Adventures for your first 100 days in Israel', group: 'Life in Israel', icon: 'compass-outline', tint: TINTS.solidGreen },
];

export function MoreHub({ onNavigate }: { onNavigate: (route: MoreRoute) => void }) {
  return (
    <Screen>
      {GROUPS.map((group) => {
        const items = MORE_ITEMS.filter((item) => item.group === group);
        if (items.length === 0) return null;
        return (
          <View key={group} style={{ gap: spacing.xs }}>
            <SectionHeader title={group} />
            <Card style={{ paddingVertical: 0 }}>
              {items.map(({ label, route, description, icon, tint }, index) => (
                <Fragment key={route}>
                  {index > 0 ? <View style={{ height: 1, backgroundColor: colors.hairline, marginLeft: LIST_ROW_ICON_SIZE + spacing.sm }} /> : null}
                  <ListRow
                    title={label}
                    subtitle={description}
                    icon={icon}
                    iconColor={tint.fg}
                    iconBackground={tint.bg}
                    accessibilityRole="link"
                    accessibilityLabel={label}
                    onPress={() => onNavigate(route)}
                  />
                </Fragment>
              ))}
            </Card>
          </View>
        );
      })}
    </Screen>
  );
}

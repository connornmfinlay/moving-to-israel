import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from './Icon';
import { colors, radii, spacing, typography } from './theme';

export function ListRow({
  title,
  subtitle,
  icon,
  iconColor = colors.primary,
  iconBackground = colors.primarySoft,
  trailing,
  accessory,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconColor?: string;
  iconBackground?: string;
  trailing?: string;
  accessory?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const content = (
    <>
      {icon ? (
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radii.pill,
            backgroundColor: iconBackground,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={18} color={iconColor} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={typography.body}>{title}</Text>
        {subtitle ? <Text style={typography.caption}>{subtitle}</Text> : null}
      </View>
      {trailing ? <Text style={typography.callout}>{trailing}</Text> : null}
      {accessory}
      {onPress ? <Icon name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </>
  );
  const style = { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm } as const;
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && { opacity: 0.6 }]}
    >
      {content}
    </Pressable>
  );
}

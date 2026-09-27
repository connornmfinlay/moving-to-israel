import { Text, View } from 'react-native';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { colors, radii, spacing, typography } from './theme';

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: radii.pill,
          backgroundColor: colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={{ ...typography.headline, textAlign: 'center' }}>{title}</Text>
      {message ? <Text style={{ ...typography.callout, textAlign: 'center' }}>{message}</Text> : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} variant="secondary" size="sm" /> : null}
    </View>
  );
}

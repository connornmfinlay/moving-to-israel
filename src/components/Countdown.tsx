import { Text, View } from 'react-native';
import { Icon, colors, radii, shadow, spacing, typography } from '../ui';

type Props = { days: number | null; city?: string | null };

function label(days: number | null): { big: string; small: string } {
  if (days === null) return { big: '--', small: 'Set your moving date' };
  if (days > 1) return { big: String(days), small: 'days until your move' };
  if (days === 1) return { big: '1', small: 'day until your move' };
  if (days === 0) return { big: 'Today', small: 'is moving day!' };
  const ago = -days;
  return { big: String(ago), small: `${ago === 1 ? 'day' : 'days'} since your move` };
}

/** Hero card on the primary colour: a big days-until-move number, caption and destination city. */
export function Countdown({ days, city }: Props) {
  const { big, small } = label(days);
  const destination = city?.trim();
  return (
    <View
      style={{
        alignSelf: 'stretch',
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderRadius: radii.xl,
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.lg,
        gap: spacing.xxs,
        ...shadow,
      }}
    >
      <Text style={{ ...typography.display, color: colors.white }}>{big}</Text>
      <Text style={{ ...typography.headline, color: colors.primaryTint }}>{small}</Text>
      {destination ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, marginTop: spacing.xs }}>
          <Icon name="location" size={16} color={colors.primaryTint} />
          <Text style={{ ...typography.callout, color: colors.white }}>{destination}</Text>
        </View>
      ) : null}
    </View>
  );
}

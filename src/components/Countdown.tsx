import { Text, View } from 'react-native';

type Props = { days: number | null };

function label(days: number | null): { big: string; small: string } {
  if (days === null) return { big: '--', small: 'Set your moving date' };
  if (days > 1) return { big: String(days), small: 'days until your move' };
  if (days === 1) return { big: '1', small: 'day until your move' };
  if (days === 0) return { big: 'Today', small: 'is moving day!' };
  const ago = -days;
  return { big: String(ago), small: `${ago === 1 ? 'day' : 'days'} since your move` };
}

/** Big days-until-move number with a caption. */
export function Countdown({ days }: Props) {
  const { big, small } = label(days);
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 64, fontWeight: '800' }}>{big}</Text>
      <Text style={{ fontSize: 18, color: '#374151' }}>{small}</Text>
    </View>
  );
}

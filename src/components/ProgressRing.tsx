import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '../ui';

type Props = { percent: number; size?: number; strokeWidth?: number };

/** Ring geometry for a percentage: clamped whole percent and the arc's dash offset. */
export function ringGeometry(percent: number, size: number, strokeWidth: number) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(percent) ? Math.round(percent) : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  return { clamped, radius, circumference, dashOffset: circumference * (1 - clamped / 100) };
}

/** Circular progress ring showing a whole-number percentage in the middle. */
export function ProgressRing({ percent, size = 160, strokeWidth = 14 }: Props) {
  const { clamped, radius, circumference, dashOffset } = ringGeometry(percent, size, strokeWidth);
  const center = size / 2;
  const stroke = clamped === 100 ? colors.success : colors.primary;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`${clamped}% ready`}
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={center} cy={center} r={radius} stroke={colors.primaryTint} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <Text style={typography.title}>{clamped}%</Text>
      <Text style={typography.caption}>ready</Text>
    </View>
  );
}

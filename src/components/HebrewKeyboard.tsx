import { Pressable, Text, View } from 'react-native';
import { HEBREW_KEYBOARD_ROWS, HEBREW_LETTER_NAMES, type KeyDef } from '../hebrew/keyboard';
import { colors, Icon, radii, spacing, typography } from '../ui';

const KEY_GAP = 4;

function Key({
  def,
  highlighted,
  showLatin,
  onPress,
}: {
  def: KeyDef;
  highlighted: boolean;
  showLatin: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={HEBREW_LETTER_NAMES[def.char] ?? def.char}
      accessibilityState={{ selected: highlighted }}
      testID={`hebrew-key-${def.char}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radii.sm,
        borderWidth: 1,
        borderColor: highlighted ? colors.primary : colors.border,
        backgroundColor: highlighted ? colors.primaryTint : pressed ? colors.primarySoft : colors.surface,
      })}
    >
      <Text style={{ ...typography.headline, color: highlighted ? colors.primaryDark : colors.text }}>{def.char}</Text>
      {showLatin ? <Text style={{ fontSize: 10, color: colors.textMuted }}>{def.latin.toUpperCase()}</Text> : null}
    </Pressable>
  );
}

/** On-screen Hebrew keyboard in the standard Israeli layout (right-to-left letters, QWERTY positions). */
export function HebrewKeyboard({
  onKey,
  onBackspace,
  highlight,
  showLatin = false,
}: {
  onKey: (letter: string) => void;
  onBackspace: () => void;
  highlight?: string;
  showLatin?: boolean;
}) {
  return (
    <View style={{ gap: KEY_GAP, padding: spacing.xs, backgroundColor: colors.background, borderRadius: radii.md }}>
      {HEBREW_KEYBOARD_ROWS.map((keys, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: KEY_GAP, paddingHorizontal: i * spacing.xs }}>
          {keys.map((def) => (
            <Key
              key={def.char}
              def={def}
              highlighted={def.char === highlight}
              showLatin={showLatin}
              onPress={() => onKey(def.char)}
            />
          ))}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: KEY_GAP }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Space"
          accessibilityState={{ selected: highlight === ' ' }}
          onPress={() => onKey(' ')}
          style={{
            flex: 4,
            minHeight: 44,
            borderRadius: radii.sm,
            borderWidth: 1,
            borderColor: highlight === ' ' ? colors.primary : colors.border,
            backgroundColor: highlight === ' ' ? colors.primaryTint : colors.surface,
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Backspace"
          onPress={onBackspace}
          style={{
            flex: 1,
            minHeight: 44,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: radii.sm,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <Icon name="backspace-outline" size={20} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

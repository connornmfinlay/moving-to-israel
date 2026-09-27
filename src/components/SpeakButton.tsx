import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { hasHebrewVoice, speakHebrew } from '../hebrew/speech';
import { Icon, colors, radii, spacing, typography } from '../ui';

const NO_VOICE_HINT = 'No Hebrew voice on this device';

/** Speaker button that reads Hebrew text aloud; dims with a hint when the device has no Hebrew voice. */
export function SpeakButton({ text }: { text: string }) {
  // Optimistic until the voice lookup resolves, so the button doesn't flash disabled.
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    let active = true;
    void hasHebrewVoice().then((ok) => {
      if (active) setAvailable(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Play pronunciation"
        accessibilityHint={available ? undefined : NO_VOICE_HINT}
        accessibilityState={{ disabled: !available }}
        // Not `disabled`: a disabled Pressable releases the touch to any parent card. Swallow it instead.
        onPress={() => {
          if (available) speakHebrew(text);
        }}
        hitSlop={8}
        style={({ pressed }) => ({
          width: 36,
          height: 36,
          borderRadius: radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: available ? colors.primarySoft : colors.background,
          opacity: pressed ? 0.7 : available ? 1 : 0.6,
        })}
      >
        <Icon name="volume-high-outline" size={20} color={available ? colors.primary : colors.textMuted} />
      </Pressable>
      {available ? null : <Text style={{ ...typography.caption, color: colors.textMuted }}>{NO_VOICE_HINT}</Text>}
    </View>
  );
}

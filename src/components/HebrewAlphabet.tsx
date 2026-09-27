import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ALPHABET, NIKUD, type HebrewLetter } from '../hebrew/alphabet';
import { Button, Card, SectionHeader, Screen, colors, radii, spacing, typography } from '../ui';

const rtl = { writingDirection: 'rtl', textAlign: 'right' } as const;

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={typography.overline}>{label}</Text>
      <Text style={typography.body}>{value}</Text>
    </View>
  );
}

function LetterDetail({ letter, onClose }: { letter: HebrewLetter; onClose: () => void }) {
  return (
    <Card>
      <View accessibilityLabel={`${letter.name} details`} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Text style={{ ...typography.display, color: colors.primary }}>{letter.letter}</Text>
          <View style={{ flex: 1, gap: spacing.xxs }}>
            <Text style={typography.title}>{letter.name}</Text>
            <Text style={{ ...typography.callout, ...rtl, textAlign: 'left' }}>{letter.nameHebrew}</Text>
          </View>
        </View>
        <DetailRow label="Sound" value={`${letter.sound} (${letter.transliteration})`} />
        {letter.finalForm ? <DetailRow label="Final form" value={letter.finalForm} /> : null}
        {letter.note ? <DetailRow label="Note" value={letter.note} /> : null}
        <View style={{ gap: 2 }}>
          <Text style={typography.overline}>Example</Text>
          <Text style={{ ...typography.title, ...rtl }}>{letter.exampleWord.hebrew}</Text>
          <Text style={{ ...typography.callout, fontStyle: 'italic', color: colors.text }}>
            {letter.exampleWord.transliteration}
          </Text>
          <Text style={typography.callout}>{letter.exampleWord.english}</Text>
        </View>
        {letter.similarTo?.length ? (
          <DetailRow label="Easily confused with" value={letter.similarTo.join('  ')} />
        ) : null}
        <Button title="Close" variant="ghost" onPress={onClose} />
      </View>
    </Card>
  );
}

function LetterTile({ letter, selected, onPress }: { letter: HebrewLetter; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Letter ${letter.name}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        width: '22%',
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ fontSize: 32, fontWeight: '600', color: colors.text }}>{letter.letter}</Text>
      <Text style={typography.caption}>{letter.name}</Text>
    </Pressable>
  );
}

export function HebrewAlphabet() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = ALPHABET.find((l) => l.id === selectedId) ?? null;

  return (
    <Screen subtitle="Tap a letter to see how it sounds, its final form and an example word.">
      {selected ? <LetterDetail letter={selected} onClose={() => setSelectedId(null)} /> : null}
      <SectionHeader title="Letters" />
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: spacing.xs, justifyContent: 'space-between' }}>
        {ALPHABET.map((letter) => (
          <LetterTile
            key={letter.id}
            letter={letter}
            selected={letter.id === selectedId}
            onPress={() => setSelectedId(letter.id === selectedId ? null : letter.id)}
          />
        ))}
      </View>
      <SectionHeader title="Nikud (vowels)" />
      <Card>
        <View style={{ gap: spacing.sm }}>
          {NIKUD.map((mark) => (
            <View
              key={mark.id}
              accessibilityLabel={`Nikud ${mark.name}`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
            >
              <Text style={{ fontSize: 32, width: 48, textAlign: 'center', color: colors.primary }}>{mark.sign}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={typography.headline}>
                  {mark.name} <Text style={typography.callout}>{mark.nameHebrew}</Text>
                </Text>
                <Text style={typography.callout}>{mark.sound}</Text>
                <Text style={typography.caption}>
                  {mark.exampleSyllable.hebrew} = {mark.exampleSyllable.transliteration}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}

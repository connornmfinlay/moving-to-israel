import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { HEBREW_TOPICS, PHRASES, type HebrewTopic, type Phrase } from '../hebrew/phrases';
import { SpeakButton } from './SpeakButton';
import { Badge, Card, Checkbox, Icon, Screen, colors, radii, spacing, typography } from '../ui';

type Props = {
  /** Topics worth practising now; shown first and marked "Now". */
  currentTopics: readonly HebrewTopic[];
  learnedIds: ReadonlySet<string>;
  onToggleLearned: (phraseId: string, learned: boolean) => void;
};

export function topicLabel(topic: HebrewTopic): string {
  const words = topic.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function PhraseText({ phrase }: { phrase: Phrase }) {
  return (
    <View style={{ gap: spacing.xxs }}>
      <Text style={{ ...typography.title, writingDirection: 'rtl', textAlign: 'right' }}>{phrase.hebrew}</Text>
      <Text style={{ ...typography.callout, fontStyle: 'italic', color: colors.text }}>{phrase.transliteration}</Text>
      <Text style={typography.callout}>{phrase.english}</Text>
    </View>
  );
}

function TopicTab({ label, active, now, onPress }: { label: string; active: boolean; now: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${label}${now ? ' · Now' : ''}`}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xxs,
        paddingVertical: 6,
        paddingHorizontal: spacing.sm,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
        backgroundColor: active ? colors.primary : colors.surface,
      }}
    >
      <Text style={{ ...typography.callout, color: active ? colors.white : colors.text, fontWeight: active ? '600' : '500' }}>
        {label}
      </Text>
      {now ? <Badge label="Now" tone={active ? 'neutral' : 'primary'} /> : null}
    </Pressable>
  );
}

/** Hebrew phrasebook: topic tabs (current topics first), phrase cards and learned progress. */
export function Hebrew({ currentTopics, learnedIds, onToggleLearned }: Props) {
  const now = new Set(currentTopics);
  const topics = [...currentTopics, ...HEBREW_TOPICS.filter((topic) => !now.has(topic))];
  const [selected, setSelected] = useState<HebrewTopic>(topics[0]);

  return (
    <Screen>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: radii.pill,
            backgroundColor: colors.successSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="school-outline" size={22} color={colors.success} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={typography.headline}>
            {`${learnedIds.size} ${learnedIds.size === 1 ? 'word' : 'words'} learned`}
          </Text>
          <Text style={typography.caption}>Tap a phrase to mark it learned.</Text>
        </View>
      </Card>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
        {topics.map((topic) => (
          <TopicTab
            key={topic}
            label={topicLabel(topic)}
            active={topic === selected}
            now={now.has(topic)}
            onPress={() => setSelected(topic)}
          />
        ))}
      </ScrollView>
      {PHRASES[selected].map((phrase) => {
        const learned = learnedIds.has(phrase.id);
        return (
          <Card
            key={phrase.id}
            style={[
              { gap: spacing.sm, borderWidth: 1, borderColor: 'transparent' },
              learned && { backgroundColor: colors.successSoft, borderColor: colors.success },
            ]}
          >
            {/* The speaker sits outside this Pressable so screen readers can reach it separately. */}
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: learned }}
              accessibilityLabel={`${phrase.english}, ${learned ? 'learned' : 'not learned'}`}
              onPress={() => onToggleLearned(phrase.id, !learned)}
              style={({ pressed }) => [{ gap: spacing.sm }, pressed && { opacity: 0.85 }]}
            >
              <PhraseText phrase={phrase} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                {/* Visual only: the Pressable above is the accessible checkbox. */}
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Checkbox
                    checked={learned}
                    onToggle={() => onToggleLearned(phrase.id, !learned)}
                    accessibilityLabel={phrase.english}
                  />
                </View>
                <Text style={{ ...typography.callout, color: learned ? colors.success : colors.primary, fontWeight: '600' }}>
                  {learned ? 'Learned' : 'Mark learned'}
                </Text>
              </View>
            </Pressable>
            <View style={{ alignSelf: 'flex-end' }}>
              <SpeakButton text={phrase.hebrew} />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

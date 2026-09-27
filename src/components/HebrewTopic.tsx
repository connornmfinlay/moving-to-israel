import { Text, View } from 'react-native';
import { HEBREW_TOPIC_INFO, PHRASES, type HebrewTopic as Topic, type Phrase } from '../hebrew/phrases';
import { learnedCount, type ProgressRow } from '../logic/hebrewPractice';
import { isLearned } from '../logic/srs';
import { SpeakButton } from './SpeakButton';
import { Badge, Button, Card, Screen, colors, spacing, typography } from '../ui';

type Props = {
  topic: Topic;
  progress: readonly ProgressRow[];
  onPractise: () => void;
};

const rtl = { writingDirection: 'rtl', textAlign: 'right' } as const;

function FormLine({ label, hebrew, transliteration }: { label: string; hebrew: string; transliteration: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Badge label={label} tone="neutral" />
      <Text style={{ ...typography.callout, fontStyle: 'italic', color: colors.text, flex: 1 }}>{transliteration}</Text>
      <Text style={{ ...typography.headline, ...rtl }}>{hebrew}</Text>
    </View>
  );
}

export function PhraseCard({ phrase, learned }: { phrase: Phrase; learned: boolean }) {
  return (
    <Card style={{ gap: spacing.xs }}>
      <Text style={{ ...typography.title, fontSize: 26, ...rtl }}>{phrase.hebrew}</Text>
      <Text style={{ ...typography.callout, fontStyle: 'italic', color: colors.text }}>{phrase.transliteration}</Text>
      <Text style={typography.callout}>{phrase.english}</Text>
      {phrase.forms ? (
        <View style={{ gap: spacing.xxs }}>
          <FormLine label="m" {...phrase.forms.m} />
          <FormLine label="f" {...phrase.forms.f} />
        </View>
      ) : null}
      {phrase.notes ? <Text style={typography.caption}>{phrase.notes}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {learned ? <Badge label="Learned" tone="success" /> : <View />}
        <SpeakButton text={phrase.hebrew} />
      </View>
    </Card>
  );
}

/** One Hebrew topic: every item with pronunciation, plus a button to practise the topic. */
export function HebrewTopic({ topic, progress, onPractise }: Props) {
  const info = HEBREW_TOPIC_INFO[topic];
  const items = PHRASES[topic];
  const learnedIds = new Set(progress.filter((row) => isLearned(row)).map((row) => row.itemId));
  const learned = learnedCount(progress, items.map((item) => item.id));

  return (
    <Screen>
      <Card style={{ gap: spacing.xs }}>
        <Text accessibilityRole="header" style={typography.headline}>{info.label}</Text>
        <Text style={typography.caption}>{`${info.description} · ${learned}/${items.length} learned`}</Text>
        <Button title="Practise this topic" icon="play" onPress={onPractise} />
      </Card>
      {items.map((phrase) => (
        <PhraseCard key={phrase.id} phrase={phrase} learned={learnedIds.has(phrase.id)} />
      ))}
    </Screen>
  );
}

import { Text, View } from 'react-native';
import { HEBREW_TOPIC_INFO, HEBREW_TOPICS, PHRASES, type HebrewTopic } from '../hebrew/phrases';
import { learnedCount, type ProgressRow } from '../logic/hebrewPractice';
import { Badge, Button, Card, Icon, Screen, SectionHeader, colors, radii, spacing, typography, type IconName } from '../ui';

export type HebrewHubMode = 'flashcards' | 'choice' | 'typing' | 'alphabet' | 'cursive';

export type HebrewHubTarget =
  | { kind: 'review' }
  | { kind: 'mode'; mode: HebrewHubMode }
  | { kind: 'topic'; topic: HebrewTopic };

type Props = {
  /** Topics worth practising now; shown first and marked "Now". */
  currentTopics: readonly HebrewTopic[];
  progress: readonly ProgressRow[];
  dueCount: number;
  streak: number;
  onOpen: (target: HebrewHubTarget) => void;
};

const MODES: { mode: HebrewHubMode; label: string; hint: string; icon: IconName }[] = [
  { mode: 'flashcards', label: 'Flashcards', hint: 'Recall and grade yourself', icon: 'albums-outline' },
  { mode: 'choice', label: 'Multiple choice', hint: 'Pick the right meaning', icon: 'list-outline' },
  { mode: 'typing', label: 'Typing', hint: 'Lessons, practice and timed tests', icon: 'keypad-outline' },
  { mode: 'alphabet', label: 'Alphabet', hint: 'Letters and sounds', icon: 'text-outline' },
  { mode: 'cursive', label: 'Cursive', hint: 'Read Israeli handwriting', icon: 'pencil-outline' },
];

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }} accessible accessibilityLabel={`${value} ${label}`}>
      <Text style={typography.title}>{value}</Text>
      <Text style={typography.caption}>{label}</Text>
    </View>
  );
}

function ProgressBar({ fraction }: { fraction: number }) {
  return (
    <View style={{ height: 6, borderRadius: radii.pill, backgroundColor: colors.border, overflow: 'hidden' }}>
      <View
        style={{
          width: `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%`,
          height: '100%',
          backgroundColor: fraction >= 1 ? colors.success : colors.primary,
        }}
      />
    </View>
  );
}

/** Hebrew learning hub: today's stats, practice modes and topics with progress. */
export function HebrewHub({ currentTopics, progress, dueCount, streak, onOpen }: Props) {
  const now = new Set(currentTopics);
  const topics = [...currentTopics, ...HEBREW_TOPICS.filter((topic) => !now.has(topic))];

  return (
    <Screen>
      <Card style={{ gap: spacing.md }}>
        <Text accessibilityRole="header" style={typography.headline}>Your Hebrew</Text>
        <View style={{ flexDirection: 'row' }}>
          <Stat value={streak} label={streak === 1 ? 'day streak' : 'days streak'} />
          <Stat value={learnedCount(progress)} label="learned" />
          <Stat value={dueCount} label="due today" />
        </View>
        <Button title="Start today's review" icon="play" onPress={() => onOpen({ kind: 'review' })} />
      </Card>

      <SectionHeader title="Practice" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {MODES.map(({ mode, label, hint, icon }) => (
          <Card
            key={mode}
            accessibilityLabel={label}
            onPress={() => onOpen({ kind: 'mode', mode })}
            style={{ flexBasis: '47%', flexGrow: 1, gap: spacing.xxs }}
          >
            <Icon name={icon} size={22} color={colors.primary} />
            <Text style={typography.headline}>{label}</Text>
            <Text style={typography.caption}>{hint}</Text>
          </Card>
        ))}
      </View>

      <SectionHeader title="Topics" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {topics.map((topic) => {
          const info = HEBREW_TOPIC_INFO[topic];
          const ids = PHRASES[topic].map((phrase) => phrase.id);
          const learned = learnedCount(progress, ids);
          return (
            <Card
              key={topic}
              accessibilityLabel={`${info.label}${now.has(topic) ? ' · Now' : ''}, ${learned} of ${ids.length} learned`}
              onPress={() => onOpen({ kind: 'topic', topic })}
              style={{ flexBasis: '47%', flexGrow: 1, gap: spacing.xs }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Icon name={info.icon} size={22} color={colors.primary} />
                {now.has(topic) ? <Badge label="Now" tone="primary" /> : null}
              </View>
              <Text style={typography.headline}>{info.label}</Text>
              <Text style={typography.caption}>{`${info.level === 'beginner' ? 'Beginner' : 'Intermediate'} · ${learned}/${ids.length}`}</Text>
              <ProgressBar fraction={ids.length ? learned / ids.length : 0} />
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

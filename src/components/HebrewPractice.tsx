import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { choiceOptions, findItem, gradeForChoice, type PracticeMode } from '../logic/hebrewPractice';
import type { Grade } from '../logic/srs';
import { SpeakButton } from './SpeakButton';
import { Button, Card, Chip, EmptyState, Screen, colors, radii, spacing, typography } from '../ui';

type Props = {
  mode: PracticeMode;
  itemIds: readonly string[];
  /** Streak after the answers so far; shown in the end-of-session summary. */
  streak: number;
  onAnswer: (itemId: string, grade: Grade) => void;
  onFinish: () => void;
  random?: () => number;
};

type Direction = 'he-en' | 'en-he';

const GRADES: { grade: Grade; label: string; variant: 'destructive' | 'secondary' | 'primary' }[] = [
  { grade: 'again', label: 'Again', variant: 'destructive' },
  { grade: 'hard', label: 'Hard', variant: 'secondary' },
  { grade: 'good', label: 'Good', variant: 'primary' },
  { grade: 'easy', label: 'Easy', variant: 'secondary' },
];

const rtl = { writingDirection: 'rtl', textAlign: 'center' } as const;

function HebrewPrompt({ hebrew, transliteration }: { hebrew: string; transliteration?: string }) {
  return (
    <View style={{ alignItems: 'center', gap: spacing.xs }}>
      <Text style={{ ...typography.largeTitle, ...rtl }}>{hebrew}</Text>
      {transliteration ? <Text style={{ ...typography.callout, fontStyle: 'italic' }}>{transliteration}</Text> : null}
      <SpeakButton text={hebrew} />
    </View>
  );
}

function Flashcard({ itemId, direction, onGrade }: { itemId: string; direction: Direction; onGrade: (grade: Grade) => void }) {
  const [revealed, setRevealed] = useState(false);
  const phrase = findItem(itemId)!.phrase;
  const hebrewFirst = direction === 'he-en';
  return (
    <View style={{ gap: spacing.md }}>
      <Card style={{ gap: spacing.md, alignItems: 'center', paddingVertical: spacing.xl }}>
        {hebrewFirst ? <HebrewPrompt hebrew={phrase.hebrew} /> : <Text style={typography.title}>{phrase.english}</Text>}
        {revealed ? (
          <View style={{ alignItems: 'center', gap: spacing.xs, borderTopWidth: 1, borderColor: colors.border, paddingTop: spacing.md, alignSelf: 'stretch' }}>
            {hebrewFirst ? (
              <>
                <Text style={{ ...typography.callout, fontStyle: 'italic' }}>{phrase.transliteration}</Text>
                <Text style={typography.title}>{phrase.english}</Text>
              </>
            ) : (
              <HebrewPrompt hebrew={phrase.hebrew} transliteration={phrase.transliteration} />
            )}
            {phrase.notes ? <Text style={typography.caption}>{phrase.notes}</Text> : null}
          </View>
        ) : null}
      </Card>
      {revealed ? (
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          {GRADES.map(({ grade, label, variant }) => (
            <View key={grade} style={{ flex: 1 }}>
              <Button title={label} variant={variant} size="sm" onPress={() => onGrade(grade)} />
            </View>
          ))}
        </View>
      ) : (
        <Button title="Show answer" onPress={() => setRevealed(true)} />
      )}
    </View>
  );
}

function Choice({ itemId, random, onAnswered, onNext }: {
  itemId: string;
  random?: () => number;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
}) {
  const phrase = findItem(itemId)!.phrase;
  const options = useMemo(() => choiceOptions(itemId, random), [itemId, random]);
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === phrase.english;

  const pick = (option: string) => {
    if (picked) return;
    setPicked(option);
    onAnswered(option === phrase.english);
  };

  return (
    <View style={{ gap: spacing.md }}>
      <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <HebrewPrompt hebrew={phrase.hebrew} />
      </Card>
      {options.map((option) => {
        const isAnswer = option === phrase.english;
        const tone = picked && isAnswer ? 'right' : picked === option ? 'wrong' : null;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={option}
            accessibilityState={{ disabled: picked !== null, selected: picked === option }}
            onPress={() => pick(option)}
            style={{
              padding: spacing.md,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: tone === 'right' ? colors.success : tone === 'wrong' ? colors.danger : colors.border,
              backgroundColor: tone === 'right' ? colors.successSoft : tone === 'wrong' ? colors.dangerSoft : colors.surface,
            }}
          >
            <Text style={typography.body}>{option}</Text>
          </Pressable>
        );
      })}
      {picked ? (
        <>
          <Text accessibilityLiveRegion="polite" style={{ ...typography.headline, color: correct ? colors.success : colors.danger }}>
            {correct ? 'Correct!' : `Not quite: ${phrase.transliteration} means "${phrase.english}"`}
          </Text>
          <Button title="Next" onPress={onNext} />
        </>
      ) : null}
    </View>
  );
}

/** A practice session over the given items, then a summary. Each answer is reported via onAnswer. */
export function HebrewPractice({ mode, itemIds, streak, onAnswer, onFinish, random }: Props) {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [direction, setDirection] = useState<Direction>('he-en');

  if (itemIds.length === 0) {
    return (
      <Screen>
        <EmptyState icon="checkmark-done-outline" title="All caught up" message="Nothing is due right now." actionLabel="Back" onAction={onFinish} />
      </Screen>
    );
  }

  if (index >= itemIds.length) {
    const percent = Math.round((correctCount / itemIds.length) * 100);
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
          <Text accessibilityRole="header" style={typography.headline}>Session complete</Text>
          <Text style={typography.display}>{`${percent}%`}</Text>
          <Text style={typography.callout}>{`${correctCount} of ${itemIds.length} correct`}</Text>
          <Text style={typography.callout}>{`Streak: ${streak} ${streak === 1 ? 'day' : 'days'}`}</Text>
        </Card>
        <Button title="Done" onPress={onFinish} />
      </Screen>
    );
  }

  const itemId = itemIds[index];
  const record = (grade: Grade) => {
    onAnswer(itemId, grade);
    if (grade !== 'again') setCorrectCount((n) => n + 1);
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={typography.caption}>{`${index + 1} of ${itemIds.length}`}</Text>
        {mode === 'flashcards' ? (
          <Chip
            label={direction === 'he-en' ? 'Hebrew → English' : 'English → Hebrew'}
            accessibilityLabel="Switch direction"
            onPress={() => setDirection((d) => (d === 'he-en' ? 'en-he' : 'he-en'))}
          />
        ) : null}
      </View>
      {mode === 'flashcards' ? (
        <Flashcard
          key={`${itemId}-${direction}`}
          itemId={itemId}
          direction={direction}
          onGrade={(grade) => {
            record(grade);
            setIndex((i) => i + 1);
          }}
        />
      ) : (
        <Choice
          key={itemId}
          itemId={itemId}
          random={random}
          onAnswered={(correct) => record(gradeForChoice(correct))}
          onNext={() => setIndex((i) => i + 1)}
        />
      )}
    </Screen>
  );
}

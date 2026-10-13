import { useState } from 'react';
import { Pressable, Text, View, type TextStyle } from 'react-native';
import {
  buildCursiveQuiz,
  CURSIVE_FONT,
  CURSIVE_FORMS,
  cursiveForm,
  cursiveLookalikes,
  withoutNikud,
  type CursiveForm,
  type CursiveQuestion,
} from '../hebrew/cursive';
import { Button, Card, Chip, Screen, colors, radii, spacing, typography } from '../ui';

type Mode = 'learn' | 'quiz';

/** Hebrew text in the handwriting font. The font has one weight, so no bold here. */
function Cursive({ children, size, color = colors.text, style }: {
  children: string;
  size: number;
  color?: string;
  style?: TextStyle;
}) {
  return (
    <Text style={{ fontFamily: CURSIVE_FONT, fontSize: size, color, writingDirection: 'rtl', ...style }}>
      {children}
    </Text>
  );
}

function Print({ children, size, color = colors.text }: { children: string; size: number; color?: string }) {
  return <Text style={{ fontSize: size, fontWeight: '600', color, writingDirection: 'rtl' }}>{children}</Text>;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={typography.overline}>{label}</Text>
      <Text style={typography.body}>{value}</Text>
    </View>
  );
}

/** Print and cursive side by side, each captioned. */
function Pair({ text, size }: { text: string; size: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.lg }}>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Print size={size}>{text}</Print>
        <Text style={typography.caption}>Print</Text>
      </View>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Cursive size={size} color={colors.primary}>{text}</Cursive>
        <Text style={typography.caption}>Cursive</Text>
      </View>
    </View>
  );
}

function FormDetail({ form, onClose }: { form: CursiveForm; onClose: () => void }) {
  const lookalikes = cursiveLookalikes(form.char);
  const word = withoutNikud(form.exampleWord.hebrew);
  return (
    <Card>
      <View accessibilityLabel={`Cursive ${form.name} details`} style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Pair text={form.char} size={56} />
          <Text style={{ ...typography.title, flex: 1 }}>{form.name}</Text>
        </View>
        <DetailRow label="Sound" value={form.sound} />
        <DetailRow label="How to recognise it" value={form.tip} />
        {lookalikes.length ? (
          <View style={{ gap: 2 }}>
            <Text style={typography.overline}>Looks like</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
              {lookalikes.map((char) => (
                <View
                  key={char}
                  accessible
                  accessibilityLabel={`Look-alike ${cursiveForm(char)?.name}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}
                >
                  <Cursive size={32}>{char}</Cursive>
                  <Text style={typography.callout}>{cursiveForm(char)?.name}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
        <View accessible accessibilityLabel={`Example word ${form.exampleWord.transliteration}`} style={{ gap: 2 }}>
          <Text style={typography.overline}>Example</Text>
          <Pair text={word} size={28} />
          <Text style={typography.callout}>
            {form.exampleWord.transliteration} · {form.exampleWord.english}
          </Text>
        </View>
        <Button title="Close" variant="ghost" onPress={onClose} />
      </View>
    </Card>
  );
}

function FormTile({ form, selected, onPress }: { form: CursiveForm; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Cursive ${form.name}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        width: '22%',
        paddingVertical: spacing.xs,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Print size={24} color={colors.textMuted}>{form.char}</Print>
        <Cursive size={28}>{form.char}</Cursive>
      </View>
      <Text style={typography.caption} numberOfLines={1}>{form.name}</Text>
    </Pressable>
  );
}

function Learn() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = CURSIVE_FORMS.find((form) => form.id === selectedId) ?? null;
  return (
    <>
      <Text style={typography.callout}>
        Each tile shows print, then cursive. Tap a letter for tips on recognising it in handwriting.
      </Text>
      {selected ? <FormDetail form={selected} onClose={() => setSelectedId(null)} /> : null}
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: spacing.xs, justifyContent: 'space-between' }}>
        {CURSIVE_FORMS.map((form) => (
          <FormTile
            key={form.id}
            form={form}
            selected={form.id === selectedId}
            onPress={() => setSelectedId(form.id === selectedId ? null : form.id)}
          />
        ))}
      </View>
    </>
  );
}

function Question({ question, onAnswered, onNext, last }: {
  question: CursiveQuestion;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
  last: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === question.answer;
  const isWord = question.kind === 'word';
  const describe = (name: string) => (isWord ? `word ${name}` : name);

  return (
    <>
      <Card style={{ alignItems: 'center', gap: spacing.sm }}>
        <Text style={typography.overline}>{isWord ? 'Which word is this?' : 'Which letter is this?'}</Text>
        {/* The label stays neutral so a screen reader does not give the answer away. */}
        <View accessible accessibilityLabel={isWord ? 'Cursive word to identify' : 'Cursive letter to identify'}>
          <Cursive size={isWord ? 56 : 88} color={colors.primary}>{question.answer}</Cursive>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {question.options.map((option) => {
          const isAnswer = option.text === question.answer;
          const tone = picked === null ? null : isAnswer ? 'right' : option.text === picked ? 'wrong' : null;
          return (
            <Pressable
              key={option.text}
              accessibilityRole="button"
              accessibilityLabel={`Print ${describe(option.name)}`}
              accessibilityState={{ disabled: picked !== null, selected: option.text === picked }}
              disabled={picked !== null}
              onPress={() => {
                setPicked(option.text);
                onAnswered(isAnswer);
              }}
              style={{
                flexBasis: '47%',
                flexGrow: 1,
                minHeight: 64,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: radii.md,
                borderWidth: 1,
                borderColor: tone === 'right' ? colors.success : tone === 'wrong' ? colors.danger : colors.border,
                backgroundColor:
                  tone === 'right' ? colors.successSoft : tone === 'wrong' ? colors.dangerSoft : colors.surface,
              }}
            >
              <Print size={isWord ? 24 : 32}>{option.text}</Print>
            </Pressable>
          );
        })}
      </View>
      {picked !== null ? (
        <Card style={{ gap: spacing.sm }}>
          <Text
            accessibilityLabel={`${correct ? 'Correct' : 'Not quite'}: cursive ${describe(question.answerName)}`}
            style={{ ...typography.headline, color: correct ? colors.success : colors.danger }}
          >
            {correct ? 'Correct' : 'Not quite'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Pair text={question.answer} size={isWord ? 28 : 40} />
            <Text style={{ ...typography.callout, flex: 1 }}>
              {question.english ? `${question.answerName} · ${question.english}` : question.answerName}
            </Text>
          </View>
          <Button title={last ? 'See result' : 'Next'} onPress={onNext} />
        </Card>
      ) : null}
    </>
  );
}

function Quiz({ random }: { random?: () => number }) {
  const [questions, setQuestions] = useState(() => buildCursiveQuiz(random));
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [score, setScore] = useState(0);
  const total = questions.length;

  if (index >= total) {
    return (
      <Card style={{ alignItems: 'center', gap: spacing.sm }}>
        <Text accessibilityRole="header" style={typography.title}>{`You got ${score} of ${total}`}</Text>
        <Text style={{ ...typography.callout, textAlign: 'center' }}>
          {score === total ? 'Perfect. You can read handwriting.' : 'Check the Learn tab for the letters you missed.'}
        </Text>
        <Button
          title="Try again"
          icon="refresh"
          onPress={() => {
            setQuestions(buildCursiveQuiz(random));
            setIndex(0);
            setAnswered(0);
            setScore(0);
          }}
        />
      </Card>
    );
  }

  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={typography.caption}>{`Question ${index + 1} of ${total}`}</Text>
        <Text style={typography.caption}>{`Score ${score}/${answered}`}</Text>
      </View>
      <Question
        key={index}
        question={questions[index]}
        last={index === total - 1}
        onAnswered={(correct) => {
          setAnswered((n) => n + 1);
          if (correct) setScore((n) => n + 1);
        }}
        onNext={() => setIndex((n) => n + 1)}
      />
    </>
  );
}

/** Learn to read Hebrew cursive: a print/cursive reference grid and a recognition quiz. */
export function HebrewCursive({ random }: {
  /** Injectable for deterministic quizzes in tests. */
  random?: () => number;
}) {
  const [mode, setMode] = useState<Mode>('learn');
  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        <Chip label="Learn" selected={mode === 'learn'} onPress={() => setMode('learn')} />
        <Chip label="Quiz" selected={mode === 'quiz'} onPress={() => setMode('quiz')} />
      </View>
      {mode === 'learn' ? <Learn /> : <Quiz random={random} />}
    </Screen>
  );
}

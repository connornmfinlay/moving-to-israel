import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { keyForLetter } from '../hebrew/keyboard';
import { HEBREW_TOPICS, PHRASES, type Phrase } from '../hebrew/phrases';
import { checkAnswer, finalFormHint, type AnswerCheck, type DiffChar } from '../logic/hebrewText';
import { dueItems, type Grade, type SrsState } from '../logic/srs';
import {
  EMPTY_STATS,
  HINTED_DRILLS,
  KEYBOARD_LESSONS,
  addStats,
  cpm,
  diffAccuracy,
  diffStats,
  isLessonUnlocked,
  lessonPassed,
  mostMissed,
  passedLessons,
  statsAccuracy,
  wpm,
  accuracy as ratio,
  type KeyboardLesson,
  type TypingStats,
} from '../logic/typing';
import { Badge, Button, Card, Chip, SectionHeader, Screen, colors, radii, spacing, typography } from '../ui';
import { HebrewKeyboard } from './HebrewKeyboard';
import { SpeakButton } from './SpeakButton';

export type TypingMode = 'lessons' | 'copy' | 'translate';
export type InputMode = 'onscreen' | 'system';

export type ProgressRow = SrsState & { itemId: string };

export interface TypingActivity {
  typingChars: number;
  typingMs: number;
  typingErrors: number;
  reviews?: number;
  correct?: number;
}

type Props = {
  progress: readonly ProgressRow[];
  today: string;
  /** Applies an SRS grade to a phrase answered in translate mode. */
  onGrade: (itemId: string, grade: Grade) => void;
  /** Stores a finished keyboard lesson (`kb-lesson-N`); lessons are never due for review. */
  onLessonResult: (lessonId: string, passed: boolean) => void;
  onActivity: (delta: TypingActivity) => void;
  /** Clock in ms, injectable for tests. */
  now?: () => number;
};

const rtl = { writingDirection: 'rtl', textAlign: 'right' } as const;
const ALL_PHRASES: Phrase[] = HEBREW_TOPICS.flatMap((topic) => PHRASES[topic]);
const PHRASE_BY_ID = new Map(ALL_PHRASES.map((p) => [p.id, p]));
const IOS_TIP = 'Tip: add Hebrew in iOS Settings > General > Keyboard > Keyboards, then tap the globe key to switch.';
const pct = (x: number) => `${Math.round(x * 100)}%`;

const DIFF_COLOURS: Record<DiffChar['status'], string> = {
  ok: colors.success,
  wrong: colors.danger,
  missing: colors.textMuted,
  extra: colors.warning,
};

function DiffText({ diff }: { diff: readonly DiffChar[] }) {
  return (
    <Text accessibilityLabel="Typing feedback" style={{ ...typography.title, ...rtl }}>
      {diff.map((d, i) => (
        <Text key={i} testID={`diff-${d.status}`} style={{ color: DIFF_COLOURS[d.status] }}>
          {d.char}
        </Text>
      ))}
    </Text>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={typography.overline}>{label}</Text>
      <Text accessibilityLabel={`${label} ${value}`} style={typography.headline}>{value}</Text>
    </View>
  );
}

/** Text entry through either the on-screen Hebrew keyboard or the system keyboard. */
function BufferInput({
  input,
  value,
  onChange,
  highlight,
}: {
  input: InputMode;
  value: string;
  onChange: (value: string) => void;
  highlight?: string;
}) {
  if (input === 'system') {
    return (
      <TextInput
        accessibilityLabel="Type in Hebrew"
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        autoCapitalize="none"
        style={{
          ...typography.title,
          ...rtl,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radii.md,
          padding: spacing.sm,
          backgroundColor: colors.surface,
        }}
      />
    );
  }
  return (
    <View style={{ gap: spacing.xs }}>
      <Text accessibilityLabel="Typed text" style={{ ...typography.title, ...rtl, minHeight: 30 }}>{value}</Text>
      <HebrewKeyboard
        highlight={highlight}
        onKey={(letter) => onChange(value + letter)}
        onBackspace={() => onChange([...value].slice(0, -1).join(''))}
      />
    </View>
  );
}

// ---------- Keyboard lessons ----------

interface DrillState {
  drill: number;
  pos: number;
  correct: number;
  attempts: number;
  missedHere: boolean;
  missed: Record<string, number>;
  startedAt: number | null;
}

const START: DrillState = { drill: 0, pos: 0, correct: 0, attempts: 0, missedHere: false, missed: {}, startedAt: null };

function step(state: DrillState, lesson: KeyboardLesson, key: string, at: number): DrillState {
  const target = [...lesson.drills[state.drill]];
  const expected = target[state.pos];
  const next = { ...state, attempts: state.attempts + 1, startedAt: state.startedAt ?? at };
  if (key !== expected) {
    return { ...next, missedHere: true, missed: { ...state.missed, [expected]: (state.missed[expected] ?? 0) + 1 } };
  }
  const pos = state.pos + 1;
  if (pos < target.length) return { ...next, correct: state.correct + 1, pos, missedHere: false };
  return { ...next, correct: state.correct + 1, drill: state.drill + 1, pos: 0, missedHere: false };
}

export interface LessonResult {
  lessonId: string;
  correct: number;
  attempts: number;
  passed: boolean;
  stats: TypingStats;
}

function LessonDrill({
  lesson,
  input,
  now,
  onFinish,
}: {
  lesson: KeyboardLesson;
  input: InputMode;
  now: () => number;
  onFinish: (result: LessonResult) => void;
}) {
  const [state, setState] = useState<DrillState>(START);
  const target = lesson.drills[state.drill] ?? '';
  const chars = [...target];
  const expected = chars[state.pos];
  const showHint = state.drill < HINTED_DRILLS || state.missedHere;

  const press = (keys: string) => {
    let next = state;
    for (const key of keys) {
      next = step(next, lesson, key, now());
      if (next.drill >= lesson.drills.length) break;
    }
    setState(next);
    if (next.drill >= lesson.drills.length) {
      const ms = now() - (next.startedAt ?? now());
      onFinish({
        lessonId: lesson.id,
        correct: next.correct,
        attempts: next.attempts,
        passed: lessonPassed(next.correct, next.attempts),
        stats: { chars: next.attempts, ms, errors: next.attempts - next.correct, missed: next.missed },
      });
    }
  };

  const typed = chars.slice(0, state.pos).join('');
  const key = expected ? keyForLetter(expected) : null;

  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <Text style={typography.overline}>
          {lesson.title} · drill {Math.min(state.drill + 1, lesson.drills.length)} of {lesson.drills.length}
        </Text>
        <Text accessibilityLabel={`Type ${target}`} style={{ ...typography.display, fontSize: 48, ...rtl, textAlign: 'center' }}>
          {chars.map((c, i) => (
            <Text
              key={i}
              style={{
                color: i < state.pos ? colors.success : i === state.pos ? colors.primary : colors.text,
                textDecorationLine: i === state.pos ? 'underline' : 'none',
              }}
            >
              {c}
            </Text>
          ))}
        </Text>
        {state.missedHere ? <Text style={{ ...typography.callout, color: colors.danger }}>Not quite, try again.</Text> : null}
        {showHint && expected && key ? (
          <Text style={typography.caption}>{`Hint: ${expected} is on the ${key.toUpperCase()} key`}</Text>
        ) : null}
        <Text style={typography.caption}>{`Accuracy ${pct(ratio(state.correct, state.attempts))}`}</Text>
        {input === 'system' ? (
          <BufferInput
            input="system"
            value={typed}
            onChange={(value) => {
              if (value.startsWith(typed) && value.length > typed.length) press(value.slice(typed.length));
            }}
          />
        ) : (
          <HebrewKeyboard highlight={showHint ? expected : undefined} showLatin onKey={press} onBackspace={() => {}} />
        )}
      </View>
    </Card>
  );
}

function Lessons({
  progress,
  input,
  now,
  onResult,
}: {
  progress: readonly ProgressRow[];
  input: InputMode;
  now: () => number;
  onResult: (result: LessonResult) => void;
}) {
  const passed = passedLessons(progress);
  const [active, setActive] = useState<number | null>(null);
  const [result, setResult] = useState<LessonResult | null>(null);
  const [run, setRun] = useState(0);

  const start = (index: number) => {
    setResult(null);
    setActive(index);
    setRun((r) => r + 1);
  };

  if (result && active !== null) {
    const nextIndex = active + 1;
    const hasNext = nextIndex < KEYBOARD_LESSONS.length;
    return (
      <Card>
        <View style={{ gap: spacing.sm }}>
          <Text style={typography.title}>{result.passed ? 'Lesson passed' : 'Keep practising'}</Text>
          <View style={{ flexDirection: 'row' }}>
            <Stat label="Accuracy" value={pct(ratio(result.correct, result.attempts))} />
            <Stat label="WPM" value={String(wpm(result.stats.chars, result.stats.ms))} />
          </View>
          <Text style={typography.callout}>
            {result.passed
              ? hasNext ? `Unlocked: ${KEYBOARD_LESSONS[nextIndex].title}` : 'All lessons complete.'
              : 'Reach 90% accuracy to unlock the next lesson.'}
          </Text>
          {result.passed && hasNext ? <Button title="Next lesson" onPress={() => start(nextIndex)} /> : null}
          <Button title="Retry" variant="secondary" onPress={() => start(active)} />
          <Button title="All lessons" variant="ghost" onPress={() => { setResult(null); setActive(null); }} />
        </View>
      </Card>
    );
  }

  if (active !== null) {
    return (
      <View style={{ gap: spacing.sm }}>
        <LessonDrill
          key={run}
          lesson={KEYBOARD_LESSONS[active]}
          input={input}
          now={now}
          onFinish={(r) => {
            setResult(r);
            onResult(r);
          }}
        />
        <Button title="All lessons" variant="ghost" onPress={() => setActive(null)} />
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.xs }}>
      {KEYBOARD_LESSONS.map((lesson, i) => {
        const unlocked = isLessonUnlocked(i, passed);
        const label = `Lesson ${i + 1}: ${lesson.title}${unlocked ? '' : ', locked'}`;
        return (
          <Card key={lesson.id} accessibilityLabel={label} onPress={unlocked ? () => start(i) : undefined}>
            <View
              accessible={!unlocked}
              accessibilityLabel={unlocked ? undefined : label}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, opacity: unlocked ? 1 : 0.5 }}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={typography.headline}>{`${i + 1}. ${lesson.title}`}</Text>
                <Text style={{ ...typography.callout, ...rtl, textAlign: 'left' }}>{[...lesson.letters].join(' ')}</Text>
              </View>
              {passed.has(lesson.id) ? <Badge label="Passed" tone="success" /> : unlocked ? null : <Badge label="Locked" />}
            </View>
          </Card>
        );
      })}
    </View>
  );
}

// ---------- Copy typing ----------

function CopyTyping({ input, now, onDone }: { input: InputMode; now: () => number; onDone: (stats: TypingStats) => void }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<{ check: AnswerCheck; stats: TypingStats } | null>(null);
  const phrase = ALL_PHRASES[index % ALL_PHRASES.length];
  const live = checkAnswer(phrase.hebrew, typed);

  const change = (value: string) => {
    if (result) return;
    if (startedAt === null) setStartedAt(now());
    setTyped(value);
  };
  const submit = () => {
    const ms = startedAt === null ? 0 : now() - startedAt;
    const stats = diffStats(live.diff, [...typed].length, ms);
    setResult({ check: live, stats });
    onDone(stats);
  };
  const next = () => {
    setIndex((i) => i + 1);
    setTyped('');
    setStartedAt(null);
    setResult(null);
  };
  const nextExpected = [...phrase.hebrew][[...typed].length];

  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <Text style={typography.overline}>Copy this</Text>
        <Text style={{ ...typography.title, ...rtl }}>{phrase.hebrew}</Text>
        <Text style={typography.callout}>{phrase.english}</Text>
        <DiffText diff={live.diff} />
        {result ? (
          <>
            <View style={{ flexDirection: 'row' }}>
              <Stat label="Accuracy" value={pct(diffAccuracy(result.check.diff))} />
              <Stat label="CPM" value={String(cpm(result.stats.chars, result.stats.ms))} />
              <Stat label="WPM" value={String(wpm(result.stats.chars, result.stats.ms))} />
            </View>
            <Button title="Next phrase" onPress={next} />
          </>
        ) : (
          <>
            <BufferInput input={input} value={typed} onChange={change} highlight={nextExpected} />
            <Button title="Check" onPress={submit} disabled={typed.trim() === ''} />
          </>
        )}
      </View>
    </Card>
  );
}

// ---------- Translate typing ----------

const GRADE_FOR = (check: AnswerCheck): Grade => (check.correct ? 'good' : check.almost ? 'hard' : 'again');

function TranslateTyping({
  progress,
  today,
  input,
  now,
  onAnswered,
}: {
  progress: readonly ProgressRow[];
  today: string;
  input: InputMode;
  now: () => number;
  onAnswered: (phraseId: string, grade: Grade, check: AnswerCheck, stats: TypingStats) => void;
}) {
  // Queue fixed for the session so grading an item does not reshuffle what's on screen.
  const [queue] = useState(() => {
    const ids = dueItems(ALL_PHRASES.map((p) => p.id), progress, today, { newPerDay: 10, maxReviews: 50 });
    return (ids.length ? ids : ALL_PHRASES.map((p) => p.id)).map((id) => PHRASE_BY_ID.get(id)!).filter(Boolean);
  });
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [check, setCheck] = useState<AnswerCheck | null>(null);
  const phrase = queue[index % queue.length];

  const change = (value: string) => {
    if (check) return;
    if (startedAt === null) setStartedAt(now());
    setTyped(value);
  };
  const submit = () => {
    const result = checkAnswer(phrase.hebrew, typed);
    const ms = startedAt === null ? 0 : now() - startedAt;
    setCheck(result);
    onAnswered(phrase.id, GRADE_FOR(result), result, diffStats(result.diff, [...typed].length, ms));
  };
  const next = () => {
    setIndex((i) => i + 1);
    setTyped('');
    setShowHint(false);
    setStartedAt(null);
    setCheck(null);
  };
  const finalHint = check && !check.correct ? finalFormHint(typed) : null;

  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <Text style={typography.overline}>Type this in Hebrew</Text>
        <Text style={typography.title}>{phrase.english}</Text>
        {showHint ? (
          <Text style={{ ...typography.callout, fontStyle: 'italic' }}>{phrase.transliteration}</Text>
        ) : null}
        <Chip label={showHint ? 'Hide transliteration' : 'Show transliteration'} selected={showHint} onPress={() => setShowHint((s) => !s)} />
        {check ? (
          <>
            <Text style={{ ...typography.headline, color: check.correct ? colors.success : check.almost ? colors.warning : colors.danger }}>
              {check.correct ? 'Correct!' : check.almost ? 'So close!' : 'Not quite'}
            </Text>
            <DiffText diff={check.diff} />
            {finalHint ? (
              <Text style={typography.callout}>
                {`At the end of a word, ${finalHint.letter} is written ${finalHint.finalForm}.`}
              </Text>
            ) : null}
            {!check.correct ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Text style={{ ...typography.title, ...rtl, flex: 1 }}>{phrase.hebrew}</Text>
                <SpeakButton text={phrase.hebrew} />
              </View>
            ) : null}
            <Button title="Next" onPress={next} />
          </>
        ) : (
          <>
            <BufferInput input={input} value={typed} onChange={change} />
            <Button title="Check" onPress={submit} disabled={typed.trim() === ''} />
          </>
        )}
      </View>
    </Card>
  );
}

// ---------- Screen ----------

const MODES: { mode: TypingMode; label: string }[] = [
  { mode: 'lessons', label: 'Keyboard lessons' },
  { mode: 'copy', label: 'Copy typing' },
  { mode: 'translate', label: 'Translate' },
];

/** Hebrew typing trainer: keyboard lessons, copy typing and translate typing, with a session summary. */
export function HebrewTyping({ progress, today, onGrade, onLessonResult, onActivity, now = Date.now }: Props) {
  const [mode, setMode] = useState<TypingMode>('lessons');
  const [input, setInput] = useState<InputMode>('onscreen');
  const [session, setSession] = useState<TypingStats>(EMPTY_STATS);

  const record = (stats: TypingStats, extra: Partial<TypingActivity> = {}) => {
    setSession((s) => addStats(s, stats));
    onActivity({ typingChars: stats.chars, typingMs: stats.ms, typingErrors: stats.errors, ...extra });
  };
  const missed = useMemo(() => mostMissed(session.missed), [session.missed]);

  return (
    <Screen subtitle="Learn the Hebrew keyboard and practise typing words.">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {MODES.map((m) => (
          <Chip key={m.mode} label={m.label} selected={mode === m.mode} onPress={() => setMode(m.mode)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        <Chip label="On-screen keyboard" selected={input === 'onscreen'} onPress={() => setInput('onscreen')} />
        <Chip label="System keyboard" selected={input === 'system'} onPress={() => setInput('system')} />
      </View>
      {input === 'system' ? <Text style={typography.caption}>{IOS_TIP}</Text> : null}

      {mode === 'lessons' ? (
        <Lessons
          progress={progress}
          input={input}
          now={now}
          onResult={(r) => {
            record(r.stats);
            onLessonResult(r.lessonId, r.passed);
          }}
        />
      ) : null}
      {mode === 'copy' ? <CopyTyping input={input} now={now} onDone={(stats) => record(stats)} /> : null}
      {mode === 'translate' ? (
        <TranslateTyping
          progress={progress}
          today={today}
          input={input}
          now={now}
          onAnswered={(id, grade, check, stats) => {
            record(stats, { reviews: 1, correct: check.correct ? 1 : 0 });
            onGrade(id, grade);
          }}
        />
      ) : null}

      {session.chars > 0 ? (
        <>
          <SectionHeader title="This session" />
          <Card>
            <View style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: 'row' }}>
                <Stat label="Session WPM" value={String(wpm(session.chars, session.ms))} />
                <Stat label="Session accuracy" value={pct(statsAccuracy(session))} />
              </View>
              <Text accessibilityLabel="Most missed letters" style={typography.callout}>
                {missed.length ? `Most missed: ${missed.join(' ')}` : 'No missed letters yet.'}
              </Text>
            </View>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

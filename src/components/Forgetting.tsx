import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { type AiAnswer, type AiClient, AiError, type AiErrorKind, type FunIdea, type Reschedule, type Suggestion } from '../ai/client';
import { type Snapshot, snapshotRefs } from '../ai/snapshot';

export const PRESETS = [
  { label: '6 weeks out', question: 'I am about 6 weeks from my move. What am I forgetting?' },
  { label: 'This weekend', question: 'What should I get done this weekend for my move?' },
  { label: "What's left before I fly?", question: "What's left before I fly?" },
  { label: 'Money', question: 'Show me everything involving money' },
  { label: 'Push non-essentials', question: 'Move non-essential tasks until after next weekend' },
  { label: 'Three fun things', question: 'Give me three fun things to plan' },
] as const;

const ERROR_TEXT: Record<AiErrorKind, string> = {
  config: 'The assistant is not set up on this device.',
  offline: "You're offline. Check your connection and try again.",
  unauthorized: 'This device is not authorised to use the assistant.',
  rate_limited: 'Too many requests. Wait a minute and try again.',
  refused: "The assistant couldn't answer that. Try a different prompt.",
  server: 'Something went wrong. Try again.',
};

type Decision = 'accepted' | 'rejected' | undefined;
type Shown = { id: number; title: string };
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; askId: number; answer: AiAnswer; shown: Shown[] };

type Props = {
  client: AiClient;
  loadSnapshot: () => Promise<Snapshot>;
  onSave: (accepted: Suggestion[]) => Promise<void>;
  onApplyReschedules?: (accepted: Reschedule[]) => Promise<void>;
  onSaveFun?: (accepted: FunIdea[]) => Promise<void>;
  onOpenTask?: (taskId: number) => void;
  /** Prefills the question and asks it once on mount. */
  initialQuestion?: string;
};

const card = { gap: 4, padding: 8, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 } as const;
const plural = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`);

type ReviewProps<T> = {
  heading: string;
  items: T[];
  label: (item: T) => string;
  render: (item: T) => ReactNode;
  testID: string;
  applyLabel: (count: number) => string;
  doneText: (count: number) => string;
  errorText: string;
  onApply: (accepted: T[]) => Promise<void>;
};

/** Items the user accepts or rejects one by one; nothing is applied until they press the button. */
function Review<T>({ heading, items, label, render, testID, applyLabel, doneText, errorText, onApply }: ReviewProps<T>) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const savingRef = useRef(false);

  const decide = (index: number, decision: Decision) =>
    setDecisions((prev) => {
      const next = [...prev];
      next[index] = next[index] === decision ? undefined : decision;
      return next;
    });

  const accepted = items.filter((_, i) => decisions[i] === 'accepted');

  const apply = async () => {
    // The ref blocks a second tap before the disabled state re-renders.
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      await onApply(accepted);
      setDone(accepted.length);
    } catch {
      // Keep the items and decisions so the user can retry.
      setError(errorText);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (items.length === 0) return null;
  if (done !== null) return <Text>{doneText(done)}</Text>;
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontWeight: '700' }}>{heading}</Text>
      {saving ? <ActivityIndicator accessibilityLabel="Saving" /> : null}
      {error ? <Text accessibilityRole="alert">{error}</Text> : null}
      {items.map((item, i) => (
        <View key={`${i}-${label(item)}`} testID={`${testID}-${i}`} style={card}>
          {render(item)}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Accept ${label(item)}`}
              accessibilityState={{ selected: decisions[i] === 'accepted' }}
              onPress={() => decide(i, 'accepted')}
            >
              <Text>{decisions[i] === 'accepted' ? 'Accepted' : 'Accept'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Reject ${label(item)}`}
              accessibilityState={{ selected: decisions[i] === 'rejected' }}
              onPress={() => decide(i, 'rejected')}
            >
              <Text>{decisions[i] === 'rejected' ? 'Rejected' : 'Reject'}</Text>
            </Pressable>
          </View>
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: accepted.length === 0 || saving }}
        disabled={accepted.length === 0 || saving}
        onPress={() => void apply()}
        style={{ padding: 12, borderRadius: 8, backgroundColor: '#2563eb' }}
      >
        <Text style={{ color: 'white' }}>{applyLabel(accepted.length)}</Text>
      </Pressable>
    </View>
  );
}

const noop = async () => {};

export function ForgettingView({
  client,
  loadSnapshot,
  onSave,
  onApplyReschedules = noop,
  onSaveFun = noop,
  onOpenTask,
  initialQuestion,
}: Props) {
  const [state, setState] = useState<State>(() =>
    initialQuestion?.trim() ? { status: 'loading' } : { status: 'idle' },
  );
  const [question, setQuestion] = useState(initialQuestion?.trim() ?? '');
  const askCount = useRef(0);

  // Only sets state after awaiting, so it can run from an effect; callers show loading first.
  const run = useCallback(
    async (q: string) => {
      const askId = ++askCount.current;
      try {
        const snapshot = await loadSnapshot();
        const answer = await client.ask(snapshot, q);
        if (askId !== askCount.current) return;
        const titles = new Map<number, string>();
        const refs = snapshotRefs(snapshot);
        for (const t of [...snapshot.openTasks, ...snapshot.doneTasks]) {
          const id = refs.get(t.ref);
          if (id !== undefined) titles.set(id, t.title);
        }
        const shown = (answer.shown ?? []).map((id) => ({ id, title: titles.get(id) ?? `Task ${id}` }));
        setState({ status: 'ready', askId, answer, shown });
      } catch (error) {
        if (askId !== askCount.current) return;
        setState({ status: 'error', message: ERROR_TEXT[error instanceof AiError ? error.kind : 'server'] });
      }
    },
    [client, loadSnapshot],
  );

  const ask = (q: string) => {
    setState({ status: 'loading' });
    void run(q);
  };

  // Runs once per mount; the screen remounts (keyed by q) when the param changes.
  useEffect(() => {
    const q = initialQuestion?.trim();
    if (q) void run(q);
  }, [initialQuestion, run]);

  const busy = state.status === 'loading';
  const trimmed = question.trim();

  const preset = (q: string) => {
    setQuestion(q);
    ask(q);
  };

  const answer = state.status === 'ready' ? state.answer : null;
  const suggestions = answer?.suggestions ?? [];
  const reschedules = answer?.reschedules ?? [];
  const fun = answer?.fun ?? [];
  const shown = state.status === 'ready' ? state.shown : [];
  const empty = suggestions.length + reschedules.length + fun.length + shown.length === 0;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text>Ask the assistant about your move. Only your task list and move timeline are sent.</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          accessibilityLabel="Question"
          placeholder="Ask anything about your move"
          value={question}
          onChangeText={setQuestion}
          onSubmitEditing={() => trimmed && !busy && ask(trimmed)}
          style={{ flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8 }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ask"
          accessibilityState={{ disabled: busy || !trimmed }}
          disabled={busy || !trimmed}
          onPress={() => ask(trimmed)}
          style={{ padding: 10, borderRadius: 8, backgroundColor: '#2563eb' }}
        >
          <Text style={{ color: 'white' }}>Ask</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PRESETS.map((p) => (
          <Pressable
            key={p.label}
            accessibilityRole="button"
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={() => preset(p.question)}
            style={{ padding: 10, borderRadius: 8, backgroundColor: '#e0e7ff' }}
          >
            <Text>{p.label}</Text>
          </Pressable>
        ))}
      </View>

      {busy ? <ActivityIndicator accessibilityLabel="Thinking" /> : null}
      {state.status === 'error' ? <Text accessibilityRole="alert">{state.message}</Text> : null}

      {state.status === 'ready' ? (
        <View key={state.askId} style={{ gap: 12 }}>
          {state.answer.answer ? <Text>{state.answer.answer}</Text> : null}
          {empty ? <Text>No new suggestions</Text> : null}
          {shown.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text style={{ fontWeight: '700' }}>Tasks</Text>
              {shown.map((t) => (
                <Pressable
                  key={t.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${t.title}`}
                  onPress={() => onOpenTask?.(t.id)}
                  style={card}
                >
                  <Text>{t.title}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <Review
            heading="Reschedule"
            items={reschedules}
            label={(r) => r.title}
            render={(r) => (
              <>
                <Text style={{ fontWeight: '600' }}>{r.title}</Text>
                <Text>{`${r.from ?? 'No deadline'} -> ${r.to}`}</Text>
              </>
            )}
            testID="reschedule"
            applyLabel={(n) => `Apply (${n})`}
            doneText={(n) => `Rescheduled ${plural(n, '1 task', 'tasks')}`}
            errorText="Couldn't reschedule tasks. Try again."
            onApply={onApplyReschedules}
          />
          <Review
            heading="Fun ideas"
            items={fun}
            label={(f) => f.title}
            render={(f) => (
              <>
                <Text style={{ fontWeight: '600' }}>{f.title}</Text>
                <Text>{f.category}</Text>
              </>
            )}
            testID="fun"
            applyLabel={(n) => `Add to bucket list (${n})`}
            doneText={(n) => `Added ${plural(n, '1 idea', 'ideas')}`}
            errorText="Couldn't save ideas. Try again."
            onApply={onSaveFun}
          />
          <Review
            heading="Suggested tasks"
            items={suggestions}
            label={(s) => s.title}
            render={(s) => (
              <>
                <Text style={{ fontWeight: '600' }}>{s.title}</Text>
                <Text>{s.category}{s.deadline ? ` · ${s.deadline}` : ''}</Text>
                {s.notes ? <Text>{s.notes}</Text> : null}
              </>
            )}
            testID="suggestion"
            applyLabel={(n) => `Save accepted (${n})`}
            doneText={(n) => `Saved ${plural(n, '1 task', 'tasks')}`}
            errorText="Couldn't save tasks. Try again."
            onApply={onSave}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}

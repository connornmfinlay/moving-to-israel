import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { type AiAnswer, type AiClient, AiError, type AiErrorKind, type FunIdea, type Reschedule, type Suggestion } from '../ai/client';
import { type Snapshot, snapshotRefs } from '../ai/snapshot';
import { Button, Card, Chip, EmptyState, Icon, type IconName, ListRow, Screen, SectionHeader, TextField, colors, spacing, typography } from '../ui';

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

const plural = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`);

function ItemText({ icon, title, detail, notes }: { icon: IconName; title: string; detail: string; notes?: string | null }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Icon name={icon} size={20} color={colors.primary} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={typography.headline}>{title}</Text>
        <Text style={typography.caption}>{detail}</Text>
        {notes ? <Text style={typography.callout}>{notes}</Text> : null}
      </View>
    </View>
  );
}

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
  if (done !== null) {
    return (
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.successSoft }}>
        <Icon name="checkmark-circle" size={20} color={colors.success} />
        <Text style={{ ...typography.body, color: colors.success }}>{doneText(done)}</Text>
      </Card>
    );
  }
  return (
    <View style={{ gap: spacing.xs }}>
      <SectionHeader title={heading} />
      {saving ? <ActivityIndicator accessibilityLabel="Saving" color={colors.primary} /> : null}
      {error ? (
        <Text accessibilityRole="alert" style={{ ...typography.callout, color: colors.danger }}>
          {error}
        </Text>
      ) : null}
      {items.map((item, i) => {
        const decision = decisions[i];
        return (
          <Card
            key={`${i}-${label(item)}`}
            style={[
              { gap: spacing.xxs },
              decision === 'accepted' && { borderWidth: 1, borderColor: colors.primary },
              decision === 'rejected' && { opacity: 0.6 },
            ]}
          >
            <View testID={`${testID}-${i}`} style={{ gap: spacing.xs }}>
              {render(item)}
              <View style={{ flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xxs }}>
                <Chip
                  label={decision === 'accepted' ? 'Accepted' : 'Accept'}
                  accessibilityLabel={`Accept ${label(item)}`}
                  selected={decision === 'accepted'}
                  onPress={() => decide(i, 'accepted')}
                />
                <Chip
                  label={decision === 'rejected' ? 'Rejected' : 'Reject'}
                  accessibilityLabel={`Reject ${label(item)}`}
                  selected={decision === 'rejected'}
                  onPress={() => decide(i, 'rejected')}
                />
              </View>
            </View>
          </Card>
        );
      })}
      <Button
        title={applyLabel(accepted.length)}
        icon="checkmark-done"
        disabled={accepted.length === 0 || saving}
        onPress={() => void apply()}
      />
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
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Icon name="lock-closed-outline" size={14} color={colors.textSecondary} />
        <Text style={{ ...typography.caption, flex: 1 }}>
          Ask the assistant about your move. Only your task list and move timeline are sent.
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs }}>
        <View style={{ flex: 1 }}>
          <TextField
            accessibilityLabel="Question"
            placeholder="Ask anything about your move"
            value={question}
            onChangeText={setQuestion}
            returnKeyType="send"
            onSubmitEditing={() => trimmed && !busy && ask(trimmed)}
          />
        </View>
        <Button title="Ask" icon="send" disabled={busy || !trimmed} onPress={() => ask(trimmed)} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.xs }}
        keyboardShouldPersistTaps="handled"
      >
        {PRESETS.map((p) => (
          <Chip key={p.label} label={p.label} disabled={busy} onPress={() => preset(p.question)} />
        ))}
      </ScrollView>

      {busy ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <ActivityIndicator accessibilityLabel="Thinking" color={colors.primary} />
          <Text style={typography.callout}>Thinking…</Text>
        </Card>
      ) : null}
      {state.status === 'error' ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.dangerSoft }}>
          <Icon name="alert-circle" size={20} color={colors.danger} />
          <Text accessibilityRole="alert" style={{ ...typography.body, color: colors.danger, flex: 1 }}>
            {state.message}
          </Text>
        </Card>
      ) : null}

      {state.status === 'ready' ? (
        <View key={state.askId} style={{ gap: spacing.md }}>
          {state.answer.answer ? (
            <Card style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                <Icon name="sparkles" size={16} color={colors.primary} />
                <Text style={{ ...typography.overline, color: colors.primary }}>Assistant</Text>
              </View>
              <Text style={typography.body}>{state.answer.answer}</Text>
            </Card>
          ) : null}
          {empty ? <EmptyState icon="checkmark-done-circle-outline" title="No new suggestions" /> : null}
          {shown.length > 0 ? (
            <View style={{ gap: spacing.xs }}>
              <SectionHeader title="Tasks" />
              <Card style={{ paddingVertical: spacing.xxs }}>
                {shown.map((t) => (
                  <ListRow
                    key={t.id}
                    title={t.title}
                    icon="checkbox-outline"
                    accessibilityLabel={`Open ${t.title}`}
                    onPress={() => onOpenTask?.(t.id)}
                  />
                ))}
              </Card>
            </View>
          ) : null}
          <Review
            heading="Reschedule"
            items={reschedules}
            label={(r) => r.title}
            render={(r) => (
              <ItemText icon="calendar-outline" title={r.title} detail={`${r.from ?? 'No deadline'} -> ${r.to}`} />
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
              <ItemText icon="happy-outline" title={f.title} detail={f.category} />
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
              <ItemText
                icon="add-circle-outline"
                title={s.title}
                detail={`${s.category}${s.deadline ? ` · ${s.deadline}` : ''}`}
                notes={s.notes}
              />
            )}
            testID="suggestion"
            applyLabel={(n) => `Save accepted (${n})`}
            doneText={(n) => `Saved ${plural(n, '1 task', 'tasks')}`}
            errorText="Couldn't save tasks. Try again."
            onApply={onSave}
          />
        </View>
      ) : null}
    </Screen>
  );
}

import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { type AiClient, AiError, type AiErrorKind, type Suggestion } from '../ai/client';
import type { Snapshot } from '../ai/snapshot';

export const PRESETS = [
  { label: '6 weeks out', question: 'I am about 6 weeks from my move. What am I forgetting?' },
  { label: 'This weekend', question: 'What should I get done this weekend for my move?' },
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
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; answer: string; suggestions: Suggestion[] }
  | { status: 'saved'; count: number };

type Props = {
  client: AiClient;
  loadSnapshot: () => Promise<Snapshot>;
  onSave: (accepted: Suggestion[]) => Promise<void>;
};

export function ForgettingView({ client, loadSnapshot, onSave }: Props) {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const savingRef = useRef(false);

  const ask = useCallback(
    async (question: string) => {
      setState({ status: 'loading' });
      setDecisions([]);
      setSaveError(null);
      try {
        const result = await client.ask(await loadSnapshot(), question);
        setState({ status: 'ready', ...result });
      } catch (error) {
        setState({ status: 'error', message: ERROR_TEXT[error instanceof AiError ? error.kind : 'server'] });
      }
    },
    [client, loadSnapshot],
  );

  const decide = (index: number, decision: Decision) =>
    setDecisions((prev) => {
      const next = [...prev];
      next[index] = next[index] === decision ? undefined : decision;
      return next;
    });

  const accepted = state.status === 'ready' ? state.suggestions.filter((_, i) => decisions[i] === 'accepted') : [];

  const save = async () => {
    // The ref blocks a second tap before the disabled state re-renders.
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(accepted);
      setState({ status: 'saved', count: accepted.length });
    } catch {
      // Keep the suggestions and decisions so the user can retry.
      setSaveError("Couldn't save tasks. Try again.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const busy = state.status === 'loading' || saving;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text>Ask the assistant what you might be missing. Only your task list and move timeline are sent.</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {PRESETS.map((p) => (
          <Pressable
            key={p.label}
            accessibilityRole="button"
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={() => ask(p.question)}
            style={{ padding: 10, borderRadius: 8, backgroundColor: '#e0e7ff' }}
          >
            <Text>{p.label}</Text>
          </Pressable>
        ))}
      </View>

      {busy ? <ActivityIndicator accessibilityLabel="Thinking" /> : null}
      {state.status === 'error' ? <Text accessibilityRole="alert">{state.message}</Text> : null}
      {saveError ? <Text accessibilityRole="alert">{saveError}</Text> : null}
      {state.status === 'saved' ? (
        <Text>{state.count === 1 ? 'Saved 1 task' : `Saved ${state.count} tasks`}</Text>
      ) : null}

      {state.status === 'ready' ? (
        <>
          {state.answer ? <Text>{state.answer}</Text> : null}
          {state.suggestions.length === 0 ? <Text>No new suggestions</Text> : null}
          {state.suggestions.map((s, i) => (
            <View key={`${i}-${s.title}`} testID={`suggestion-${i}`} style={{ gap: 4, padding: 8, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 }}>
              <Text style={{ fontWeight: '600' }}>{s.title}</Text>
              <Text>{s.category}{s.deadline ? ` · ${s.deadline}` : ''}</Text>
              {s.notes ? <Text>{s.notes}</Text> : null}
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Accept ${s.title}`}
                  accessibilityState={{ selected: decisions[i] === 'accepted' }}
                  onPress={() => decide(i, 'accepted')}
                >
                  <Text>{decisions[i] === 'accepted' ? 'Accepted' : 'Accept'}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Reject ${s.title}`}
                  accessibilityState={{ selected: decisions[i] === 'rejected' }}
                  onPress={() => decide(i, 'rejected')}
                >
                  <Text>{decisions[i] === 'rejected' ? 'Rejected' : 'Reject'}</Text>
                </Pressable>
              </View>
            </View>
          ))}
          {state.suggestions.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: accepted.length === 0 || saving }}
              disabled={accepted.length === 0 || saving}
              onPress={() => void save()}
              style={{ padding: 12, borderRadius: 8, backgroundColor: '#2563eb' }}
            >
              <Text style={{ color: 'white' }}>{`Save accepted (${accepted.length})`}</Text>
            </Pressable>
          ) : null}
        </>
      ) : null}
    </ScrollView>
  );
}

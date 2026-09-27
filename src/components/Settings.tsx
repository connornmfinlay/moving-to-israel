import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { isCalendarDate } from '../logic/dates';
import type { GeneratedTask } from '../plan/generate';
import { type Answers, visibleQuestions, withoutHidden } from '../onboarding/questions';
import { Button, Card, Chip, colors, Screen, SectionHeader, spacing, TextField, typography } from '../ui';

export type SettingsForm = Answers & { name: string };

type Props = {
  initial: SettingsForm;
  /** May resolve to newly relevant plan tasks, which are offered for confirmation. */
  onSave: (values: SettingsForm) => void | GeneratedTask[] | Promise<void | GeneratedTask[]>;
  /** Adds the tasks the user confirmed from the offer. */
  onAddTasks?: (tasks: GeneratedTask[]) => void | Promise<void>;
};

const textFields = [
  { key: 'name', label: 'Name' },
  { key: 'moveDate', label: 'Move date' },
  { key: 'movingFrom', label: 'Moving from' },
  { key: 'destinationCity', label: 'Destination city' },
] as const;

function trimmed(value: string | undefined): string | undefined {
  const result = value?.trim();
  return result ? result : undefined;
}

/** Edits the profile and onboarding answers. Rejects invalid move dates inline. */
export function Settings({ initial, onSave, onAddTasks }: Props) {
  const [form, setForm] = useState<SettingsForm>(initial);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [offer, setOffer] = useState<GeneratedTask[]>([]);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  function change(values: Partial<SettingsForm>) {
    setForm((current) => ({ ...current, ...values }));
    setError(null);
    setStatus(null);
  }

  async function save() {
    const moveDate = form.moveDate?.trim();
    if (!isCalendarDate(moveDate)) return setError('Enter a valid move date as YYYY-MM-DD.');
    setSaving(true);
    try {
      const offered = await onSave({
        ...withoutHidden(form),
        name: form.name.trim(),
        moveDate,
        movingFrom: trimmed(form.movingFrom),
        destinationCity: trimmed(form.destinationCity),
      });
      setStatus('Saved');
      setOffer(offered && onAddTasks ? offered : []);
      setExcluded(new Set());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  function toggle(templateId: string) {
    setExcluded((current) => {
      const next = new Set(current);
      if (next.has(templateId)) next.delete(templateId);
      else next.add(templateId);
      return next;
    });
  }

  async function addSelected() {
    const selected = offer.filter((t) => !excluded.has(t.templateId));
    setSaving(true);
    try {
      if (selected.length > 0) await onAddTasks?.(selected);
      setOffer([]);
      setStatus(selected.length > 0 ? `Added ${selected.length} task${selected.length === 1 ? '' : 's'}` : 'Saved');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add tasks.');
    } finally {
      setSaving(false);
    }
  }

  function renderTextField({ key, label }: (typeof textFields)[number]) {
    return (
      <TextField
        key={key}
        label={label}
        accessibilityLabel={label}
        value={form[key] ?? ''}
        onChangeText={(value) => change({ [key]: value })}
        placeholder={key === 'moveDate' ? 'YYYY-MM-DD' : undefined}
      />
    );
  }

  return (
    <Screen>
      <SectionHeader title="Profile" />
      <Card style={{ gap: spacing.md }}>{textFields.filter(({ key }) => key === 'name').map(renderTextField)}</Card>
      <SectionHeader title="Move" />
      <Card style={{ gap: spacing.md }}>{textFields.filter(({ key }) => key !== 'name').map(renderTextField)}</Card>
      <SectionHeader title="Circumstances" />
      <Card style={{ gap: spacing.lg }}>
        {visibleQuestions(form).map((question) =>
          question.kind === 'choice' ? (
            <View key={question.key} style={{ gap: spacing.xs }}>
              <Text style={typography.headline}>{question.prompt}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                {question.options.map((option) => (
                  <Chip
                    key={option.label}
                    label={option.label}
                    accessibilityLabel={`${question.prompt} ${option.label}`}
                    selected={form[question.key] === option.value}
                    onPress={() => change({ [question.key]: option.value })}
                  />
                ))}
              </View>
            </View>
          ) : null,
        )}
      </Card>
      {error ? <Text style={{ ...typography.callout, color: colors.danger }}>{error}</Text> : null}
      {status ? <Text style={{ ...typography.callout, color: colors.success }}>{status}</Text> : null}
      <Button title="Save" onPress={save} loading={saving} size="lg" />
      {offer.length > 0 ? (
        <Card style={{ gap: spacing.sm, borderWidth: 1, borderColor: colors.primaryTint }}>
          <Text style={typography.headline}>{`${offer.length} new task${offer.length === 1 ? '' : 's'} match${offer.length === 1 ? 'es' : ''} your answers`}</Text>
          {offer.map((task) => (
            <View key={task.templateId} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Text style={{ ...typography.body, flex: 1 }}>{task.title}</Text>
              <Switch
                accessibilityLabel={`Include ${task.title}`}
                value={!excluded.has(task.templateId)}
                onValueChange={() => toggle(task.templateId)}
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: spacing.xs }}>
            <View style={{ flex: 1 }}>
              <Button title="Add selected" onPress={addSelected} disabled={saving} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Not now" onPress={() => setOffer([])} disabled={saving} variant="secondary" />
            </View>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

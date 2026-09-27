import { useState } from 'react';
import { Button, ScrollView, Text, TextInput, View } from 'react-native';
import { isCalendarDate } from '../logic/dates';
import { type Answers, QUESTIONS } from '../onboarding/questions';

export type SettingsForm = Answers & { name: string };

type Props = {
  initial: SettingsForm;
  onSave: (values: SettingsForm) => void | Promise<void>;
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
export function Settings({ initial, onSave }: Props) {
  const [form, setForm] = useState<SettingsForm>(initial);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
      await onSave({
        ...form,
        name: form.name.trim(),
        moveDate,
        movingFrom: trimmed(form.movingFrom),
        destinationCity: trimmed(form.destinationCity),
      });
      setStatus('Saved');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
      {textFields.map(({ key, label }) => (
        <View key={key} style={{ gap: 4 }}>
          <Text>{label}</Text>
          <TextInput
            accessibilityLabel={label}
            value={form[key] ?? ''}
            onChangeText={(value) => change({ [key]: value })}
            placeholder={key === 'moveDate' ? 'YYYY-MM-DD' : undefined}
            style={{ borderWidth: 1, padding: 8 }}
          />
        </View>
      ))}
      {QUESTIONS.map((question) =>
        question.kind === 'choice' ? (
          <View key={question.key} style={{ gap: 4 }}>
            <Text>{question.prompt}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {question.options.map((option) => {
                const selected = form[question.key] === option.value;
                return (
                  <Button
                    key={option.label}
                    title={`${selected ? '* ' : ''}${option.label}`}
                    accessibilityLabel={`${question.prompt} ${option.label}`}
                    accessibilityState={{ selected }}
                    onPress={() => change({ [question.key]: option.value })}
                  />
                );
              })}
            </View>
          </View>
        ) : null,
      )}
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
      {status ? <Text style={{ color: '#16a34a' }}>{status}</Text> : null}
      <Button title="Save" onPress={save} disabled={saving} />
    </ScrollView>
  );
}

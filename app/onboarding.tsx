import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { getDatabase } from '../src/db/client';
import { createProfileRepository, createSubtaskRepository, createTaskRepository } from '../src/db/repos';
import { type Answers, QUESTIONS, saveAnswers, validateAnswer } from '../src/onboarding/questions';
import { reminders } from '../src/notifications';
import { persistPlan, scheduleMilestones } from '../src/plan/persist';

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const question = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  function answer(values: Answers) {
    setAnswers((current) => ({ ...current, ...values }));
    setError(null);
  }

  async function next() {
    const problem = validateAnswer(question, answers);
    if (problem) return setError(problem);
    if (!isLast) return setStep(step + 1);
    setSaving(true);
    try {
      const db = await getDatabase();
      const profile = saveAnswers(createProfileRepository(db), answers);
      const inserted = persistPlan({ tasks: createTaskRepository(db), subtasks: createSubtaskRepository(db) }, profile);
      if (inserted > 0) {
        scheduleMilestones(reminders, profile.moveDate).catch((e) => console.error('Failed to schedule milestones', e));
      }
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your answers.');
      setSaving(false);
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text>{`Question ${step + 1} of ${QUESTIONS.length}`}</Text>
      <Text style={{ fontSize: 18 }}>{question.prompt}</Text>
      {question.kind === 'choice' ? (
        question.options.map((option) => (
          <Button
            key={option.label}
            title={`${answers[question.key] === option.value ? '* ' : ''}${option.label}`}
            onPress={() => answer({ [question.key]: option.value })}
          />
        ))
      ) : (
        <TextInput
          key={question.key}
          value={answers[question.key] ?? ''}
          onChangeText={(value) => answer({ [question.key]: value })}
          placeholder={question.kind === 'date' ? 'YYYY-MM-DD' : undefined}
          style={{ borderWidth: 1, padding: 8 }}
        />
      )}
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {step > 0 ? <Button title="Back" onPress={() => setStep(step - 1)} disabled={saving} /> : null}
        <Button title={isLast ? 'Finish' : question.required ? 'Next' : 'Next / Skip'} onPress={next} disabled={saving} />
      </View>
    </View>
  );
}

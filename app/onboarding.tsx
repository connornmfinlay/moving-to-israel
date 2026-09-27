import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { getDatabase } from '../src/db/client';
import { createProfileRepository } from '../src/db/repos';
import { type Answers, validateAnswer, visibleQuestions } from '../src/onboarding/questions';
import { reminders } from '../src/notifications';
import { saveOnboarding, syncMilestones } from '../src/plan/persist';
import { Button, Icon, Screen, TextField, colors, radii, spacing, typography } from '../src/ui';

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Follow-ups appear right after the question they depend on, so earlier steps keep their index.
  const questions = visibleQuestions(answers);
  const question = questions[step];
  const isLast = step === questions.length - 1;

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
      const { profile, inserted } = saveOnboarding(db, answers);
      if (inserted > 0) {
        syncMilestones(createProfileRepository(db), reminders, profile).catch((e) => console.error('Failed to schedule milestones', e));
      }
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your answers.');
      setSaving(false);
    }
  }

  const progress = (step + 1) / questions.length;

  return (
    <Screen>
      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={typography.overline}>{`Question ${step + 1} of ${questions.length}`}</Text>
          {step > 0 ? (
            <Button title="Back" icon="chevron-back" variant="ghost" size="sm" onPress={() => setStep(step - 1)} disabled={saving} />
          ) : null}
        </View>
        <View style={{ height: 6, borderRadius: radii.pill, backgroundColor: colors.primaryTint, overflow: 'hidden' }}>
          <View style={{ width: `${progress * 100}%`, height: '100%', borderRadius: radii.pill, backgroundColor: colors.primary }} />
        </View>
      </View>

      <Text accessibilityRole="header" style={{ ...typography.largeTitle, marginTop: spacing.lg }}>
        {question.prompt}
      </Text>

      {question.kind === 'choice' ? (
        <View style={{ gap: spacing.xs }}>
          {question.options.map((option) => {
            const selected = answers[question.key] === option.value;
            return (
              <Button
                key={option.label}
                title={option.label}
                accessibilityLabel={selected ? `${option.label}, selected` : option.label}
                icon={selected ? 'checkmark-circle' : undefined}
                variant={selected ? 'primary' : 'secondary'}
                size="lg"
                onPress={() => answer({ [question.key]: option.value })}
              />
            );
          })}
        </View>
      ) : (
        <TextField
          key={question.key}
          value={answers[question.key] ?? ''}
          onChangeText={(value) => answer({ [question.key]: value })}
          placeholder={question.kind === 'date' ? 'YYYY-MM-DD' : undefined}
          style={{ ...typography.headline, minHeight: 52 }}
        />
      )}

      {error ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Icon name="alert-circle" size={18} color={colors.danger} />
          <Text accessibilityRole="alert" style={{ ...typography.callout, color: colors.danger, flex: 1 }}>
            {error}
          </Text>
        </View>
      ) : null}

      <View style={{ gap: spacing.xs, marginTop: spacing.lg }}>
        <Button
          title={isLast ? 'Finish' : 'Continue'}
          icon={isLast ? 'checkmark' : 'arrow-forward'}
          size="lg"
          loading={saving}
          onPress={() => void next()}
        />
        {question.required ? null : <Button title="Skip" variant="ghost" onPress={() => void next()} disabled={saving} />}
      </View>
    </Screen>
  );
}

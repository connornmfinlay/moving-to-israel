import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { NewBucketItem, NewTask } from '../db/repos';
import { isCalendarDate } from '../logic/dates';
import { CATEGORIES, type Category } from '../plan/templates';
import { Button, Chip, colors, Icon, radii, shadow, spacing, TextField, typography } from '../ui';
import { LIFE_CATEGORIES, type LifeCategory } from './LifeList';
import { categoryLabel } from './TaskList';

export type Capture =
  | { kind: 'task'; title: string; category: Category; deadline: string | null }
  | { kind: 'bucket'; title: string; category: LifeCategory };

export type CaptureRepos = {
  tasks: { create(values: NewTask): unknown };
  bucketItems: { create(values: NewBucketItem): unknown };
};

/** Default categories: catch-alls the user can re-file later. */
export const CAPTURE_TASK_CATEGORY: Category = 'home-admin';
export const CAPTURE_BUCKET_CATEGORY: LifeCategory = 'wishes';

/** Persists a capture via the repos; returns the route of the list it now appears in. */
export function saveCapture(repos: CaptureRepos, capture: Capture): '/tasks' | '/life' {
  if (capture.kind === 'task') {
    repos.tasks.create({ title: capture.title, category: capture.category, deadline: capture.deadline });
    return '/tasks';
  }
  repos.bucketItems.create({ title: capture.title, category: capture.category });
  return '/life';
}

type Props = { onSave: (capture: Capture) => void; onCancel: () => void };

const TARGETS = [
  { kind: 'task', label: 'Task', icon: 'checkbox-outline' },
  { kind: 'bucket', label: 'Bucket item', icon: 'star-outline' },
] as const;

/** Capture sheet: type a line, pick task (optional date) or bucket item and a category, save. */
export function QuickCapture({ onSave, onCancel }: Props) {
  const [text, setText] = useState('');
  const [kind, setKind] = useState<Capture['kind']>('task');
  const [taskCategory, setTaskCategory] = useState<Category>(CAPTURE_TASK_CATEGORY);
  const [bucketCategory, setBucketCategory] = useState<LifeCategory>(CAPTURE_BUCKET_CATEGORY);
  const [date, setDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const title = text.trim();
    if (!title) return setError('Enter something to capture');
    if (kind === 'bucket') return onSave({ kind, title, category: bucketCategory });
    const deadline = date.trim();
    if (deadline && !isCalendarDate(deadline)) return setError('Date must be YYYY-MM-DD');
    onSave({ kind, title, category: taskCategory, deadline: deadline || null });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg, gap: spacing.md }}>
      <View style={{ gap: spacing.xxs }}>
        <Text accessibilityRole="header" style={typography.title}>
          Quick capture
        </Text>
        <Text style={typography.callout}>Jot it down now, sort it out later.</Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: colors.border,
          borderRadius: radii.md,
          padding: spacing.xxs,
          gap: spacing.xxs,
        }}
      >
        {TARGETS.map((t) => {
          const selected = kind === t.kind;
          return (
            <Pressable
              key={t.kind}
              accessibilityRole="button"
              accessibilityLabel={t.label}
              accessibilityState={{ selected }}
              onPress={() => setKind(t.kind)}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.xxs,
                paddingVertical: spacing.xs,
                borderRadius: radii.sm,
                backgroundColor: selected ? colors.surface : 'transparent',
                ...(selected ? shadow : null),
              }}
            >
              <Icon name={t.icon} size={16} color={selected ? colors.primary : colors.textSecondary} />
              <Text style={[typography.callout, { fontWeight: '600', color: selected ? colors.text : colors.textSecondary }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <TextField
        accessibilityLabel="Capture text"
        placeholder="What's on your mind?"
        value={text}
        onChangeText={setText}
        autoFocus
      />
      <View style={{ gap: spacing.xs }}>
        <Text style={typography.overline}>Category</Text>
        <View accessibilityLabel="Category" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {kind === 'task'
            ? CATEGORIES.map((c) => (
                <Chip key={c} label={categoryLabel(c)} selected={taskCategory === c} onPress={() => setTaskCategory(c)} />
              ))
            : LIFE_CATEGORIES.map((c) => (
                <Chip key={c} label={categoryLabel(c)} selected={bucketCategory === c} onPress={() => setBucketCategory(c)} />
              ))}
        </View>
      </View>
      {kind === 'task' ? (
        <TextField
          label="Due date"
          accessibilityLabel="Date (optional)"
          placeholder="YYYY-MM-DD (optional)"
          value={date}
          onChangeText={setDate}
        />
      ) : null}
      {error ? <Text style={[typography.callout, { color: colors.danger }]}>{error}</Text> : null}
      <View style={{ gap: spacing.xs }}>
        <Button title="Save" icon="checkmark" size="lg" onPress={save} />
        <Button title="Cancel" variant="ghost" onPress={onCancel} />
      </View>
    </View>
  );
}

import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { NewBucketItem, NewTask } from '../db/repos';
import { isCalendarDate } from '../logic/dates';
import { CATEGORIES, type Category } from '../plan/templates';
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

const input = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 } as const;
const button = { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#e5e7eb' } as const;

const chip = { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12, backgroundColor: '#e5e7eb' } as const;

const TARGETS = [
  { kind: 'task', label: 'Task' },
  { kind: 'bucket', label: 'Bucket item' },
] as const;

function CategoryChip({ category, selected, onPress }: { category: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[chip, selected && { backgroundColor: '#bfdbfe' }]}
    >
      <Text>{categoryLabel(category)}</Text>
    </Pressable>
  );
}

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
    <View style={{ padding: 16, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600' }}>
        Quick capture
      </Text>
      <TextInput
        accessibilityLabel="Capture text"
        placeholder="What's on your mind?"
        value={text}
        onChangeText={setText}
        autoFocus
        style={input}
      />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {TARGETS.map((t) => (
          <Pressable
            key={t.kind}
            accessibilityRole="button"
            accessibilityState={{ selected: kind === t.kind }}
            onPress={() => setKind(t.kind)}
            style={[button, kind === t.kind && { backgroundColor: '#bfdbfe' }]}
          >
            <Text>{t.label}</Text>
          </Pressable>
        ))}
      </View>
      <View accessibilityLabel="Category" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {kind === 'task'
          ? CATEGORIES.map((c) => (
              <CategoryChip key={c} category={c} selected={taskCategory === c} onPress={() => setTaskCategory(c)} />
            ))
          : LIFE_CATEGORIES.map((c) => (
              <CategoryChip key={c} category={c} selected={bucketCategory === c} onPress={() => setBucketCategory(c)} />
            ))}
      </View>
      {kind === 'task' ? (
        <TextInput
          accessibilityLabel="Date (optional)"
          placeholder="YYYY-MM-DD (optional)"
          value={date}
          onChangeText={setDate}
          style={input}
        />
      ) : null}
      {error ? <Text style={{ color: '#dc2626' }}>{error}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable accessibilityRole="button" onPress={save} style={button}>
          <Text>Save</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onCancel} style={button}>
          <Text>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}

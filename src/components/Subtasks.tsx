import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

export type SubtaskItem = { id: number; title: string; done: boolean };

type Props = {
  subtasks: readonly SubtaskItem[];
  onAdd: (title: string) => void;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
};

/** Returns "n/m" where n is the number of done subtasks and m the total. */
export function subtaskProgress(subtasks: readonly SubtaskItem[]): string {
  return `${subtasks.filter((s) => s.done).length}/${subtasks.length}`;
}

const input = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 } as const;
const button = { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#e5e7eb' } as const;

/** Checklist of a task's subtasks with add, toggle and delete, and n/m progress. */
export function Subtasks({ subtasks, onAdd, onToggle, onDelete }: Props) {
  const [newTitle, setNewTitle] = useState('');

  const add = () => {
    const title = newTitle.trim();
    if (!title) return;
    onAdd(title);
    setNewTitle('');
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text accessibilityRole="header">Subtasks</Text>
        <Text accessibilityLabel="Subtask progress">{subtaskProgress(subtasks)}</Text>
      </View>
      {subtasks.length === 0 ? <Text style={{ color: '#6b7280' }}>No subtasks</Text> : null}
      {subtasks.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: s.done }}
            accessibilityLabel={`Mark ${s.title} ${s.done ? 'not done' : 'done'}`}
            onPress={() => onToggle(s.id)}
            hitSlop={8}
          >
            <Text style={{ fontSize: 18 }}>{s.done ? '☑' : '☐'}</Text>
          </Pressable>
          <Text style={{ flex: 1, textDecorationLine: s.done ? 'line-through' : 'none' }}>{s.title}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${s.title}`} onPress={() => onDelete(s.id)}>
            <Text style={{ color: '#b91c1c' }}>Delete</Text>
          </Pressable>
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          accessibilityLabel="New subtask"
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={add}
          style={[input, { flex: 1 }]}
        />
        <Pressable accessibilityRole="button" onPress={add} style={button}>
          <Text>Add subtask</Text>
        </Pressable>
      </View>
    </View>
  );
}

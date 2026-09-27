import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, Checkbox, Icon, SectionHeader, TextField, colors, spacing, typography } from '../ui';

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
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <SectionHeader title="Subtasks" />
        <Text accessibilityLabel="Subtask progress" style={typography.callout}>
          {subtaskProgress(subtasks)}
        </Text>
      </View>
      {subtasks.length === 0 ? <Text style={typography.callout}>No subtasks</Text> : null}
      {subtasks.map((s) => (
        <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxs }}>
          <Checkbox
            checked={s.done}
            onToggle={() => onToggle(s.id)}
            accessibilityLabel={`Mark ${s.title} ${s.done ? 'not done' : 'done'}`}
          />
          <Text
            style={{
              ...typography.body,
              flex: 1,
              color: s.done ? colors.textMuted : colors.text,
              textDecorationLine: s.done ? 'line-through' : 'none',
            }}
          >
            {s.title}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${s.title}`} onPress={() => onDelete(s.id)} hitSlop={8}>
            <Icon name="trash-outline" size={18} color={colors.danger} />
          </Pressable>
        </View>
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <View style={{ flex: 1 }}>
          <TextField
            accessibilityLabel="New subtask"
            placeholder="Add a step"
            value={newTitle}
            onChangeText={setNewTitle}
            onSubmitEditing={add}
          />
        </View>
        <Button title="Add subtask" icon="add" variant="secondary" onPress={add} />
      </View>
    </Card>
  );
}

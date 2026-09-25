import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { formatLocalDateTime, isCalendarDate, parseLocalDateTime } from '../logic/dates';

export type TaskDetailTask = {
  id: number;
  title: string;
  deadline: string | null;
  notes: string | null;
  links: string[];
  /** UTC ISO 8601 timestamp. */
  reminderAt?: string | null;
};

export type TaskDetailUpdate = Pick<TaskDetailTask, 'title' | 'deadline' | 'notes' | 'links'> & {
  reminderAt: string | null;
};

type Props = {
  task: TaskDetailTask;
  onSave: (update: TaskDetailUpdate) => void;
  onOpenLink: (url: string) => void;
  /** Extra content rendered below the links, e.g. the subtask list. */
  children?: ReactNode;
};

/** Returns the trimmed URL if it is an http(s) URL, otherwise null. */
export function normalizeLink(input: string): string | null {
  const url = input.trim();
  return /^https?:\/\/[^\s/?#]+\.[^\s]+$/i.test(url) ? url : null;
}

const input = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 } as const;
const button = { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#e5e7eb' } as const;

/** View/edit a task's title, deadline, reminder, notes and links. */
export function TaskDetail({ task, onSave, onOpenLink, children }: Props) {
  const [title, setTitle] = useState(task.title);
  const [deadline, setDeadline] = useState(task.deadline ?? '');
  const [reminder, setReminder] = useState(formatLocalDateTime(task.reminderAt));
  const [notes, setNotes] = useState(task.notes ?? '');
  const [links, setLinks] = useState(task.links);
  const [newLink, setNewLink] = useState('');
  const [error, setError] = useState<string | null>(null);

  const addLink = () => {
    const url = normalizeLink(newLink);
    if (!url) return setError('Enter a valid http(s) URL');
    if (!links.includes(url)) setLinks([...links, url]);
    setNewLink('');
    setError(null);
  };

  const save = () => {
    const trimmedTitle = title.trim();
    const trimmedDeadline = deadline.trim();
    if (!trimmedTitle) return setError('Title is required');
    if (trimmedDeadline && !isCalendarDate(trimmedDeadline)) return setError('Deadline must be YYYY-MM-DD');
    const reminderAt = reminder.trim() ? parseLocalDateTime(reminder) : null;
    if (reminder.trim() && !reminderAt) return setError('Reminder must be YYYY-MM-DD HH:MM');
    if (reminderAt && reminderAt !== task.reminderAt && new Date(reminderAt) <= new Date()) {
      return setError('Reminder must be in the future');
    }
    setError(null);
    onSave({
      title: trimmedTitle,
      deadline: trimmedDeadline || null,
      notes: notes.trim() || null,
      links,
      reminderAt,
    });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text>Title</Text>
      <TextInput accessibilityLabel="Title" value={title} onChangeText={setTitle} style={input} />
      <Text>Deadline</Text>
      <TextInput
        accessibilityLabel="Deadline"
        placeholder="YYYY-MM-DD"
        value={deadline}
        onChangeText={setDeadline}
        style={input}
      />
      <Text>Reminder</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          accessibilityLabel="Reminder"
          placeholder="YYYY-MM-DD HH:MM"
          value={reminder}
          onChangeText={setReminder}
          style={[input, { flex: 1 }]}
        />
        {reminder ? (
          <Pressable accessibilityRole="button" onPress={() => setReminder('')} style={button}>
            <Text>Clear reminder</Text>
          </Pressable>
        ) : null}
      </View>
      <Text>Notes</Text>
      <TextInput
        accessibilityLabel="Notes"
        value={notes}
        onChangeText={setNotes}
        multiline
        style={[input, { minHeight: 80, textAlignVertical: 'top' }]}
      />
      <Text accessibilityRole="header">Links</Text>
      {links.length === 0 ? <Text style={{ color: '#6b7280' }}>No links</Text> : null}
      {links.map((url) => (
        <View key={url} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable accessibilityRole="link" onPress={() => onOpenLink(url)} style={{ flexShrink: 1 }}>
            <Text style={{ color: '#2563eb' }}>{url}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${url}`}
            onPress={() => setLinks(links.filter((l) => l !== url))}
          >
            <Text style={{ color: '#b91c1c' }}>Remove</Text>
          </Pressable>
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          accessibilityLabel="New link"
          placeholder="https://"
          autoCapitalize="none"
          keyboardType="url"
          value={newLink}
          onChangeText={setNewLink}
          style={[input, { flex: 1 }]}
        />
        <Pressable accessibilityRole="button" onPress={addLink} style={button}>
          <Text>Add link</Text>
        </Pressable>
      </View>
      {children}
      {error ? <Text accessibilityRole="alert" style={{ color: '#b91c1c' }}>{error}</Text> : null}
      <Pressable accessibilityRole="button" onPress={save} style={button}>
        <Text>Save</Text>
      </Pressable>
    </ScrollView>
  );
}

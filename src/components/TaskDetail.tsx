import { type ReactNode, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, Icon, SectionHeader, Screen, TextField, colors, spacing, typography } from '../ui';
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
    <Screen>
      <TextField label="Title" value={title} onChangeText={setTitle} style={typography.title} />
      <Card style={{ gap: spacing.md }}>
        <SectionHeader title="Schedule" />
        <TextField label="Deadline" placeholder="YYYY-MM-DD" value={deadline} onChangeText={setDeadline} />
        <TextField label="Reminder" placeholder="YYYY-MM-DD HH:MM" value={reminder} onChangeText={setReminder} />
        {reminder ? (
          <View style={{ alignSelf: 'flex-start' }}>
            <Button
              title="Clear reminder"
              icon="notifications-off-outline"
              variant="ghost"
              size="sm"
              onPress={() => setReminder('')}
            />
          </View>
        ) : null}
      </Card>
      <Card>
        <TextField label="Notes" value={notes} onChangeText={setNotes} multiline />
      </Card>
      <Card style={{ gap: spacing.sm }}>
        <SectionHeader title="Links" />
        {links.length === 0 ? <Text style={typography.callout}>No links</Text> : null}
        {links.map((url) => (
          <View key={url} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Pressable
              accessibilityRole="link"
              onPress={() => onOpenLink(url)}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.xs,
                paddingVertical: spacing.xs,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Icon name="link-outline" size={18} color={colors.primary} />
              <Text style={{ ...typography.body, color: colors.primary, flexShrink: 1 }} numberOfLines={1}>
                {url}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove ${url}`}
              onPress={() => setLinks(links.filter((l) => l !== url))}
              hitSlop={8}
            >
              <Icon name="close-circle" size={20} color={colors.textMuted} />
            </Pressable>
          </View>
        ))}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <View style={{ flex: 1 }}>
            <TextField
              accessibilityLabel="New link"
              placeholder="https://"
              autoCapitalize="none"
              keyboardType="url"
              value={newLink}
              onChangeText={setNewLink}
            />
          </View>
          <Button title="Add link" icon="add" variant="secondary" onPress={addLink} />
        </View>
      </Card>
      {children}
      {error ? (
        <Text accessibilityRole="alert" style={{ ...typography.callout, color: colors.danger }}>
          {error}
        </Text>
      ) : null}
      <Button title="Save" size="lg" onPress={save} />
    </Screen>
  );
}

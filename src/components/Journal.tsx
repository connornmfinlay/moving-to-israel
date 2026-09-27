import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { isCalendarDate } from '../logic/dates';
import { JOURNAL_PROMPTS, storyTimeline } from '../logic/journal';

export type JournalRow = { id: number; date: string; title: string; body: string | null };
export type NewJournalRow = Omit<JournalRow, 'id'>;
type JournalView = 'entries' | 'story';

type Props = {
  entries: readonly JournalRow[];
  moveDate: string | null;
  onAdd: (entry: NewJournalRow) => void;
  onDelete: (id: number) => void;
  /** Injectable clock for the default date. */
  now?: Date;
};

const pad = (n: number) => String(n).padStart(2, '0');
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const DATE_ERROR = 'Date must be a valid YYYY-MM-DD date';
const TITLE_ERROR = 'Title is required';

const inputStyle = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 } as const;
const cardStyle = { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: 'white', gap: 4 } as const;

function Chip({ text, selected, onPress }: { text: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#9ca3af',
        backgroundColor: selected ? '#dbeafe' : undefined,
      }}
    >
      <Text>{text}</Text>
    </Pressable>
  );
}

function EntryCard({ entry, caption, onDelete }: { entry: JournalRow; caption: string | null; onDelete?: () => void }) {
  return (
    <View style={cardStyle}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontWeight: '600', flexShrink: 1 }}>{entry.title}</Text>
        {onDelete ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${entry.title}`} onPress={onDelete} hitSlop={6}>
            <Text style={{ color: '#dc2626' }}>Delete</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={{ color: '#6b7280' }}>{caption ? `${entry.date} · ${caption}` : entry.date}</Text>
      {entry.body ? <Text>{entry.body}</Text> : null}
    </View>
  );
}

export function Journal({ entries, moveDate, onAdd, onDelete, now }: Props) {
  const [view, setView] = useState<JournalView>('entries');
  const [date, setDate] = useState(() => localDate(now ?? new Date()));
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);

  const newestFirst = useMemo(
    () => [...entries].sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1)),
    [entries],
  );
  const story = useMemo(() => storyTimeline(entries, moveDate), [entries, moveDate]);

  const add = () => {
    const trimmedDate = date.trim();
    if (!isCalendarDate(trimmedDate)) return setError(DATE_ERROR);
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return setError(TITLE_ERROR);
    onAdd({ date: trimmedDate, title: trimmedTitle, body: body.trim() || null });
    setTitle('');
    setBody('');
    setError(null);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={{ gap: 8 }}>
        <TextInput accessibilityLabel="Entry date" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} style={inputStyle} />
        <TextInput accessibilityLabel="Entry title" placeholder="What happened?" value={title} onChangeText={setTitle} style={inputStyle} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {JOURNAL_PROMPTS.map((prompt) => (
            <Chip key={prompt} text={prompt} onPress={() => setTitle(prompt)} />
          ))}
        </View>
        <TextInput
          accessibilityLabel="Entry notes"
          placeholder="Notes (optional)"
          value={body}
          onChangeText={setBody}
          multiline
          style={[inputStyle, { minHeight: 60 }]}
        />
        {error ? (
          <Text accessibilityRole="alert" style={{ color: '#dc2626' }}>
            {error}
          </Text>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Add entry" onPress={add} hitSlop={6}>
          <Text style={{ fontWeight: '600', color: '#2563eb' }}>Add entry</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip text="Entries" selected={view === 'entries'} onPress={() => setView('entries')} />
        <Chip text="Your move to Israel" selected={view === 'story'} onPress={() => setView('story')} />
      </View>

      {entries.length === 0 ? (
        <Text style={{ color: '#6b7280' }}>No journal entries yet. Start with a prompt above.</Text>
      ) : view === 'entries' ? (
        <View testID="journal-entries" style={{ gap: 8 }}>
          {newestFirst.map((entry) => (
            <EntryCard key={entry.id} entry={entry} caption={null} onDelete={() => onDelete(entry.id)} />
          ))}
        </View>
      ) : (
        <View testID="journal-story" style={{ gap: 12 }}>
          {story.map((group) => (
            <View key={group.month} style={{ gap: 8 }}>
              <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '700' }}>
                {group.month}
              </Text>
              {group.entries.map(({ entry, relativeLabel }) => (
                <EntryCard key={entry.id} entry={entry} caption={relativeLabel} />
              ))}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

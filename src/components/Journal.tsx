import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { isCalendarDate } from '../logic/dates';
import { JOURNAL_PROMPTS, storyTimeline } from '../logic/journal';
import { Badge, Button, Card, Chip, colors, EmptyState, Icon, radii, Screen, spacing, TextField, typography } from '../ui';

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

function DeleteButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${title}`} onPress={onPress} hitSlop={8}>
      <Icon name="trash-outline" size={18} color={colors.danger} />
    </Pressable>
  );
}

/** Entries view card: date badge, title, notes and a delete action. */
function EntryCard({ entry, onDelete }: { entry: JournalRow; onDelete: () => void }) {
  return (
    <Card style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Badge label={entry.date} tone="primary" />
        <DeleteButton title={entry.title} onPress={onDelete} />
      </View>
      <Text style={typography.headline}>{entry.title}</Text>
      {entry.body ? <Text style={typography.callout}>{entry.body}</Text> : null}
    </Card>
  );
}

/** Story view item: a dot on the timeline rail beside a card. */
function TimelineItem({ entry, caption, last }: { entry: JournalRow; caption: string | null; last: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <View style={{ width: spacing.md, alignItems: 'center' }}>
        <View
          style={{
            width: spacing.sm,
            height: spacing.sm,
            marginTop: spacing.md,
            borderRadius: radii.pill,
            backgroundColor: colors.primary,
            borderWidth: 2,
            borderColor: colors.primaryTint,
          }}
        />
        {last ? null : <View style={{ flex: 1, width: 2, backgroundColor: colors.primaryTint }} />}
      </View>
      <Card style={{ flex: 1, gap: spacing.xxs, marginBottom: spacing.sm }}>
        <Text style={typography.caption}>{caption ? `${entry.date} · ${caption}` : entry.date}</Text>
        <Text style={typography.headline}>{entry.title}</Text>
        {entry.body ? <Text style={typography.callout}>{entry.body}</Text> : null}
      </Card>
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
    <Screen>
      <Card style={{ gap: spacing.sm }}>
        <TextField label="Date" accessibilityLabel="Entry date" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} />
        <TextField
          label="Title"
          accessibilityLabel="Entry title"
          placeholder="What happened?"
          value={title}
          onChangeText={setTitle}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {JOURNAL_PROMPTS.map((prompt) => (
            <Chip key={prompt} label={prompt} onPress={() => setTitle(prompt)} />
          ))}
        </View>
        <TextField
          label="Notes"
          accessibilityLabel="Entry notes"
          placeholder="Notes (optional)"
          value={body}
          onChangeText={setBody}
          multiline
        />
        {error ? (
          <Text accessibilityRole="alert" style={[typography.callout, { color: colors.danger }]}>
            {error}
          </Text>
        ) : null}
        <Button title="Add entry" icon="add" onPress={add} />
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        <Chip label="Entries" selected={view === 'entries'} onPress={() => setView('entries')} />
        <Chip label="Your move to Israel" selected={view === 'story'} onPress={() => setView('story')} />
      </View>

      {entries.length === 0 ? (
        <EmptyState icon="book-outline" title="No journal entries yet" message="Start with a prompt above." />
      ) : view === 'entries' ? (
        <View testID="journal-entries" style={{ gap: spacing.sm }}>
          {newestFirst.map((entry) => (
            <EntryCard key={entry.id} entry={entry} onDelete={() => onDelete(entry.id)} />
          ))}
        </View>
      ) : (
        <View testID="journal-story" style={{ gap: spacing.md }}>
          {story.map((group) => (
            <View key={group.month} style={{ gap: spacing.sm }}>
              <Text accessibilityRole="header" style={typography.title}>
                {group.month}
              </Text>
              <View>
                {group.entries.map(({ entry, relativeLabel }, index) => (
                  <TimelineItem
                    key={entry.id}
                    entry={entry}
                    caption={relativeLabel}
                    last={index === group.entries.length - 1}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

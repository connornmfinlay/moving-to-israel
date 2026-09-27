import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AskChip } from './AskChip';
import { PhotoControls, PhotoThumb } from './Photo';

export const LIFE_CATEGORIES = [
  'places',
  'restaurants',
  'neighbourhoods',
  'hikes',
  'beaches',
  'people',
  'activities',
  'events',
  'wishes',
] as const;
export type LifeCategory = (typeof LIFE_CATEGORIES)[number];

export type LifeItem = { id: number; title: string; category: string; done: boolean; photoUri?: string | null };

type Props = {
  items: readonly LifeItem[];
  onAdd: (item: { title: string; category: LifeCategory }) => void;
  onToggleDone: (id: number) => void;
  onPickPhoto: (id: number) => void;
  onRemovePhoto: (id: number) => void;
  onAsk?: (question: string) => void;
};

type ListMode = 'all' | 'excited';

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Chip({ text, selected, onPress }: { text: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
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

/** "My new life" bucket list: add items by category, toggle done, and an "excited about" view of open items. */
export function LifeList({ items, onAdd, onToggleDone, onPickPhoto, onRemovePhoto, onAsk }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LifeCategory>('places');
  const [view, setView] = useState<ListMode>('all');

  const add = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, category });
    setTitle('');
  };

  const shown = view === 'excited' ? items.filter((item) => !item.done) : items;

  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 24 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip text="All" selected={view === 'all'} onPress={() => setView('all')} />
        <Chip text="Things I'm excited about" selected={view === 'excited'} onPress={() => setView('excited')} />
      </View>
      {onAsk ? (
        <AskChip label="Give me three fun things to plan" question="Give me three fun things to plan in Israel." onAsk={onAsk} />
      ) : null}

      <TextInput
        accessibilityLabel="New item"
        placeholder="Something to look forward to"
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={add}
        style={{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 }}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {LIFE_CATEGORIES.map((c) => (
          <Chip key={c} text={label(c)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={add} disabled={!title.trim()}>
        <Text style={{ fontWeight: '600' }}>Add</Text>
      </Pressable>

      {shown.length === 0 ? (
        <Text style={{ color: '#6b7280' }}>{view === 'excited' ? 'Nothing open right now' : 'No items yet'}</Text>
      ) : null}
      {shown.map((item) => (
        <View key={item.id} testID={`life-${item.id}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: item.done }}
            accessibilityLabel={`Mark ${item.title} ${item.done ? 'not done' : 'done'}`}
            onPress={() => onToggleDone(item.id)}
            hitSlop={8}
          >
            <Text style={{ fontSize: 18 }}>{item.done ? '☑' : '☐'}</Text>
          </Pressable>
          <PhotoThumb uri={item.photoUri} name={item.title} />
          <View style={{ flex: 1 }}>
            <Text style={{ textDecorationLine: item.done ? 'line-through' : 'none' }}>{item.title}</Text>
            <Text style={{ color: '#6b7280', fontSize: 12 }}>{label(item.category)}</Text>
          </View>
          <PhotoControls
            name={item.title}
            hasPhoto={!!item.photoUri}
            onPick={() => onPickPhoto(item.id)}
            onRemove={() => onRemovePhoto(item.id)}
          />
        </View>
      ))}
    </ScrollView>
  );
}

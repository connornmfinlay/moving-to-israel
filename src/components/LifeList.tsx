import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  colors,
  EmptyState,
  Icon,
  type IconName,
  radii,
  Screen,
  SectionHeader,
  spacing,
  TextField,
  typography,
} from '../ui';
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

const CATEGORY_ICONS: Record<LifeCategory, IconName> = {
  places: 'location-outline',
  restaurants: 'restaurant-outline',
  neighbourhoods: 'home-outline',
  hikes: 'trail-sign-outline',
  beaches: 'sunny-outline',
  people: 'people-outline',
  activities: 'bicycle-outline',
  events: 'calendar-outline',
  wishes: 'sparkles-outline',
};

const categoryIcon = (category: string): IconName => CATEGORY_ICONS[category as LifeCategory] ?? 'star-outline';

/** Rounded category tile shown in place of a photo thumbnail. */
function CategoryTile({ category, excited }: { category: string; excited: boolean }) {
  return (
    <View
      style={{
        width: spacing.xxxl + spacing.xs,
        height: spacing.xxxl + spacing.xs,
        borderRadius: radii.md,
        backgroundColor: excited ? colors.surface : colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={categoryIcon(category)} size={22} color={excited ? colors.warning : colors.primary} />
    </View>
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

  const excited = view === 'excited';
  const shown = excited ? items.filter((item) => !item.done) : items;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        <Chip label="All" selected={!excited} onPress={() => setView('all')} />
        <Chip label="Things I'm excited about" selected={excited} onPress={() => setView('excited')} />
      </View>
      {onAsk ? (
        <AskChip label="Give me three fun things to plan" question="Give me three fun things to plan in Israel." onAsk={onAsk} />
      ) : null}

      <Card style={{ gap: spacing.sm }}>
        <TextField
          accessibilityLabel="New item"
          placeholder="Something to look forward to"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={add}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
          {LIFE_CATEGORIES.map((c) => (
            <Chip key={c} label={label(c)} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
        <Button title="Add" icon="add" onPress={add} disabled={!title.trim()} />
      </Card>

      <SectionHeader title={excited ? 'Still to do' : 'Your bucket list'} />
      {shown.length === 0 ? (
        <EmptyState
          icon={excited ? 'sparkles-outline' : 'star-outline'}
          title={excited ? 'Nothing open right now' : 'No items yet'}
          message={excited ? 'Everything is ticked off. Add something new to look forward to.' : 'Add a place, a hike or a wish above.'}
        />
      ) : null}
      {shown.map((item) => (
        <Card
          key={item.id}
          style={[
            { padding: spacing.sm },
            excited && { backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: colors.warning },
          ]}
        >
          <View testID={`life-${item.id}`} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Checkbox
              checked={item.done}
              onToggle={() => onToggleDone(item.id)}
              accessibilityLabel={`Mark ${item.title} ${item.done ? 'not done' : 'done'}`}
            />
            {item.photoUri ? (
              <PhotoThumb uri={item.photoUri} name={item.title} />
            ) : (
              <CategoryTile category={item.category} excited={excited} />
            )}
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={[typography.headline, item.done && { color: colors.textMuted, textDecorationLine: 'line-through' }]}>
                {item.title}
              </Text>
              <Text style={typography.caption}>{label(item.category)}</Text>
            </View>
            <PhotoControls
              name={item.title}
              hasPhoto={!!item.photoUri}
              onPick={() => onPickPhoto(item.id)}
              onRemove={() => onRemovePhoto(item.id)}
            />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

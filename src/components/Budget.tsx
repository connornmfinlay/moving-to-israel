import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AskChip } from './AskChip';
import { BUDGET_CATEGORIES, budgetTotals, targetStatus, totalsByCategory } from '../logic/budget';

export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];
export type BudgetRow = { id: number; title: string; category: string; estimate: number; spent: number };
export type Amounts = { estimate: number; spent: number };

type Props = {
  items: readonly BudgetRow[];
  target: number | null;
  onSetTarget: (target: number | null) => void;
  onAdd: (item: { title: string; category: BudgetCategory } & Amounts) => void;
  onUpdate: (id: number, amounts: Amounts) => void;
  onDelete: (id: number) => void;
  onAsk?: (question: string) => void;
};

const AMOUNT_ERROR = 'Amounts must be whole numbers of 0 or more';

/** Parses a whole, non-negative amount; blank yields `blank`, anything else invalid yields undefined. */
export function parseAmount<T>(text: string, blank: T): number | T | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return blank;
  return /^\d+$/.test(trimmed) ? Number(trimmed) : undefined;
}

const label = (s: string) => {
  const words = s.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const inputStyle = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 } as const;

function Button({ text, onPress, name }: { text: string; onPress: () => void; name?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name ?? text} onPress={onPress} hitSlop={6}>
      <Text style={{ fontWeight: '600', color: '#2563eb' }}>{text}</Text>
    </Pressable>
  );
}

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

function ErrorText({ message }: { message: string | null }) {
  return message ? (
    <Text accessibilityRole="alert" style={{ color: '#dc2626' }}>
      {message}
    </Text>
  ) : null;
}

function ItemRow({ item, onUpdate, onDelete }: { item: BudgetRow } & Pick<Props, 'onUpdate' | 'onDelete'>) {
  const [editing, setEditing] = useState(false);
  const [estimate, setEstimate] = useState('');
  const [spent, setSpent] = useState('');
  const [error, setError] = useState<string | null>(null);

  const startEdit = () => {
    setEstimate(String(item.estimate));
    setSpent(String(item.spent));
    setError(null);
    setEditing(true);
  };

  const save = () => {
    const e = parseAmount(estimate, 0);
    const s = parseAmount(spent, 0);
    if (e === undefined || s === undefined) {
      setError(AMOUNT_ERROR);
      return;
    }
    onUpdate(item.id, { estimate: e, spent: s });
    setEditing(false);
  };

  return (
    <View testID={`budget-${item.id}`} style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text>{item.title}</Text>
          {!editing ? (
            <Text style={{ color: '#6b7280', fontSize: 12 }}>
              Estimate {item.estimate} · Spent {item.spent}
            </Text>
          ) : null}
        </View>
        {!editing ? <Button text="Edit" name={`Edit ${item.title}`} onPress={startEdit} /> : null}
        <Button text="Delete" name={`Delete ${item.title}`} onPress={() => onDelete(item.id)} />
      </View>
      {editing ? (
        <View style={{ gap: 6 }}>
          <TextInput
            accessibilityLabel={`Estimate for ${item.title}`}
            keyboardType="number-pad"
            value={estimate}
            onChangeText={setEstimate}
            style={inputStyle}
          />
          <TextInput
            accessibilityLabel={`Spent for ${item.title}`}
            keyboardType="number-pad"
            value={spent}
            onChangeText={setSpent}
            style={inputStyle}
          />
          <ErrorText message={error} />
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <Button text="Save" name={`Save ${item.title}`} onPress={save} />
            <Button text="Cancel" name={`Cancel editing ${item.title}`} onPress={() => setEditing(false)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** Move budget: target, totals against it, and items grouped by category with add/edit/delete. */
export function Budget({ items, target, onSetTarget, onAdd, onUpdate, onDelete, onAsk }: Props) {
  const [targetText, setTargetText] = useState(target === null ? '' : String(target));
  const [targetError, setTargetError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BudgetCategory>('flights');
  const [estimate, setEstimate] = useState('');
  const [spent, setSpent] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  // Keep the target field in sync when the saved target loads or changes.
  const [syncedTarget, setSyncedTarget] = useState(target);
  if (syncedTarget !== target) {
    setSyncedTarget(target);
    setTargetText(target === null ? '' : String(target));
  }

  const totals = budgetTotals(items);
  const status = targetStatus(target, totals);
  const groups = totalsByCategory(items);

  const saveTarget = () => {
    const value = parseAmount(targetText, null);
    if (value === undefined) {
      setTargetError(AMOUNT_ERROR);
      return;
    }
    setTargetError(null);
    onSetTarget(value);
  };

  const add = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const e = parseAmount(estimate, 0);
    const s = parseAmount(spent, 0);
    if (e === undefined || s === undefined) {
      setAddError(AMOUNT_ERROR);
      return;
    }
    onAdd({ title: trimmed, category, estimate: e, spent: s });
    setTitle('');
    setEstimate('');
    setSpent('');
    setAddError(null);
  };

  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 24 }}>
      <View style={{ gap: 6 }}>
        <Text style={{ fontWeight: '600' }}>Target</Text>
        <TextInput
          accessibilityLabel="Budget target"
          placeholder="No target"
          keyboardType="number-pad"
          value={targetText}
          onChangeText={setTargetText}
          onSubmitEditing={saveTarget}
          style={inputStyle}
        />
        <ErrorText message={targetError} />
        <Button text="Save target" onPress={saveTarget} />
      </View>

      <View testID="budget-totals" style={{ gap: 2 }}>
        <Text>Spent: {totals.spent}</Text>
        <Text>Estimated remaining: {totals.remaining}</Text>
        {status ? (
          <Text style={{ color: status.over ? '#dc2626' : '#16a34a' }}>
            {status.over ? `Over by ${-status.headroom}` : `Headroom: ${status.headroom}`}
          </Text>
        ) : null}
      </View>
      {onAsk ? <AskChip label="What costs am I missing?" question="What moving costs am I missing?" onAsk={onAsk} /> : null}

      <View style={{ gap: 6 }}>
        <Text style={{ fontWeight: '600' }}>Add item</Text>
        <TextInput accessibilityLabel="Item title" placeholder="e.g. One-way flight" value={title} onChangeText={setTitle} style={inputStyle} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {BUDGET_CATEGORIES.map((c) => (
            <Chip key={c} text={label(c)} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
        <TextInput
          accessibilityLabel="Estimate"
          placeholder="Estimate"
          keyboardType="number-pad"
          value={estimate}
          onChangeText={setEstimate}
          style={inputStyle}
        />
        <TextInput
          accessibilityLabel="Spent"
          placeholder="Spent so far"
          keyboardType="number-pad"
          value={spent}
          onChangeText={setSpent}
          style={inputStyle}
        />
        <ErrorText message={addError} />
        <Button text="Add item" onPress={add} />
      </View>

      {items.length === 0 ? <Text style={{ color: '#6b7280' }}>No budget items yet</Text> : null}
      {groups.map((group) => (
        <View key={group.category} testID={`budget-category-${group.category}`} style={{ gap: 8 }}>
          <Text style={{ fontWeight: '600' }}>
            {label(group.category)} · spent {group.spent} · remaining {group.remaining}
          </Text>
          {items
            .filter((item) => item.category === group.category)
            .map((item) => (
              <ItemRow key={item.id} item={item} onUpdate={onUpdate} onDelete={onDelete} />
            ))}
        </View>
      ))}
    </ScrollView>
  );
}

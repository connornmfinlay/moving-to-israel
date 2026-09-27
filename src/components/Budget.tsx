import { useState } from 'react';
import { Text, View } from 'react-native';
import { AskChip } from './AskChip';
import { BUDGET_CATEGORIES, budgetTotals, targetStatus, totalsByCategory } from '../logic/budget';
import { Badge, Button, Card, Chip, colors, EmptyState, Icon, type IconName, Screen, SectionHeader, spacing, TextField, typography } from '../ui';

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

const CATEGORY_ICONS: Record<BudgetCategory, IconName> = {
  flights: 'airplane-outline',
  deposits: 'key-outline',
  rent: 'home-outline',
  shipping: 'cube-outline',
  'temporary-accommodation': 'bed-outline',
  furniture: 'easel-outline',
  'living-costs': 'cart-outline',
  other: 'ellipsis-horizontal-circle-outline',
};

const categoryIcon = (category: string): IconName => CATEGORY_ICONS[category as BudgetCategory] ?? 'pricetag-outline';

const divider = { height: 1, backgroundColor: colors.hairline } as const;

function ErrorText({ message }: { message: string | null }) {
  return message ? (
    <Text accessibilityRole="alert" style={{ ...typography.caption, color: colors.danger }}>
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
    <View testID={`budget-${item.id}`} style={{ gap: spacing.xs, paddingVertical: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={typography.body}>{item.title}</Text>
          {!editing ? (
            <Text style={typography.caption}>
              Estimate {item.estimate} · Spent {item.spent}
            </Text>
          ) : null}
        </View>
        {!editing ? <Button title="Edit" accessibilityLabel={`Edit ${item.title}`} onPress={startEdit} variant="ghost" size="sm" /> : null}
        <Button title="Delete" accessibilityLabel={`Delete ${item.title}`} onPress={() => onDelete(item.id)} variant="ghost" size="sm" icon="trash-outline" />
      </View>
      {editing ? (
        <View style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', gap: spacing.xs }}>
            <View style={{ flex: 1 }}>
              <TextField
                label="Estimate"
                accessibilityLabel={`Estimate for ${item.title}`}
                keyboardType="number-pad"
                value={estimate}
                onChangeText={setEstimate}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextField
                label="Spent"
                accessibilityLabel={`Spent for ${item.title}`}
                keyboardType="number-pad"
                value={spent}
                onChangeText={setSpent}
              />
            </View>
          </View>
          <ErrorText message={error} />
          <View style={{ flexDirection: 'row', gap: spacing.xs }}>
            <Button title="Save" accessibilityLabel={`Save ${item.title}`} onPress={save} size="sm" />
            <Button title="Cancel" accessibilityLabel={`Cancel editing ${item.title}`} onPress={() => setEditing(false)} variant="secondary" size="sm" />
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
    <Screen>
      <Card style={{ gap: spacing.md }}>
        <View style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs }}>
            <View style={{ flex: 1 }}>
              <TextField
                label="Target"
                accessibilityLabel="Budget target"
                placeholder="No target"
                keyboardType="number-pad"
                value={targetText}
                onChangeText={setTargetText}
                onSubmitEditing={saveTarget}
              />
            </View>
            <Button title="Save target" onPress={saveTarget} variant="secondary" />
          </View>
          <ErrorText message={targetError} />
        </View>
        <View style={divider} />
        <View testID="budget-totals" style={{ gap: spacing.xxs }}>
          <Text style={typography.title}>Spent: {totals.spent}</Text>
          <Text style={typography.callout}>Estimated remaining: {totals.remaining}</Text>
          {status ? (
            <View style={{ flexDirection: 'row', marginTop: spacing.xxs }}>
              <Badge
                tone={status.over ? 'danger' : 'success'}
                label={status.over ? `Over by ${-status.headroom}` : `Headroom: ${status.headroom}`}
              />
            </View>
          ) : null}
        </View>
      </Card>
      {onAsk ? <AskChip label="What costs am I missing?" question="What moving costs am I missing?" onAsk={onAsk} /> : null}

      <SectionHeader title="Add item" />
      <Card style={{ gap: spacing.sm }}>
        <TextField label="Title" accessibilityLabel="Item title" placeholder="e.g. One-way flight" value={title} onChangeText={setTitle} />
        <Text style={typography.overline}>Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {BUDGET_CATEGORIES.map((c) => (
            <Chip key={c} label={label(c)} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <View style={{ flex: 1 }}>
            <TextField label="Estimate" accessibilityLabel="Estimate" placeholder="0" keyboardType="number-pad" value={estimate} onChangeText={setEstimate} />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="Spent" accessibilityLabel="Spent" placeholder="Spent so far" keyboardType="number-pad" value={spent} onChangeText={setSpent} />
          </View>
        </View>
        <ErrorText message={addError} />
        <Button title="Add item" onPress={add} icon="add" />
      </Card>

      {items.length === 0 ? (
        <Card>
          <EmptyState icon="wallet-outline" title="No budget items yet" message="Add flights, deposits and other moving costs to track them here." />
        </Card>
      ) : null}
      {groups.map((group) => (
        <View key={group.category} testID={`budget-category-${group.category}`} style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Icon name={categoryIcon(group.category)} size={18} color={colors.primary} />
            <Text style={{ ...typography.headline, flex: 1 }}>{label(group.category)}</Text>
            <Text style={typography.caption}>
              spent {group.spent} · remaining {group.remaining}
            </Text>
          </View>
          <Card style={{ paddingVertical: 0 }}>
            {items
              .filter((item) => item.category === group.category)
              .map((item, index) => (
                <View key={item.id}>
                  {index > 0 ? <View style={divider} /> : null}
                  <ItemRow item={item} onUpdate={onUpdate} onDelete={onDelete} />
                </View>
              ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}

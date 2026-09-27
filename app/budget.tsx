import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { askHref } from '../src/components/AskChip';
import { Budget } from '../src/components/Budget';
import { getDatabase } from '../src/db/client';
import { type BudgetItem, createBudgetItemRepository, createProfileRepository, type Db } from '../src/db/repos';

export default function BudgetScreen() {
  const router = useRouter();
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [target, setTarget] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          setItems(createBudgetItemRepository(db).list());
          setTarget(createProfileRepository(db).list()[0]?.budgetTarget ?? null);
        })
        .catch((error) => console.error('Failed to load budget', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const mutate = useCallback((label: string, change: (db: Db) => void) => {
    getDatabase()
      .then((db) => {
        change(db);
        setItems(createBudgetItemRepository(db).list());
      })
      .catch((error) => console.error(`Failed to ${label}`, error));
  }, []);

  const setBudgetTarget = useCallback((value: number | null) => {
    getDatabase()
      .then((db) => {
        const repo = createProfileRepository(db);
        const profile = repo.list()[0];
        if (!profile) return;
        repo.update(profile.id, { budgetTarget: value });
        setTarget(value);
      })
      .catch((error) => console.error('Failed to save budget target', error));
  }, []);

  return (
    <Budget
      items={items}
      target={target}
      onSetTarget={setBudgetTarget}
      onAdd={(item) => mutate('add budget item', (db) => createBudgetItemRepository(db).create(item))}
      onUpdate={(id, amounts) => mutate('update budget item', (db) => createBudgetItemRepository(db).update(id, amounts))}
      onDelete={(id) => mutate('delete budget item', (db) => createBudgetItemRepository(db).delete(id))}
      onAsk={(q) => router.push(askHref(q))}
    />
  );
}

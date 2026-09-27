import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { HebrewPractice } from '../src/components/HebrewPractice';
import { PHRASES } from '../src/hebrew/phrases';
import {
  ALL_ITEM_IDS, buildSession, choiceOptions, dueReviewCount, findItem, gradeForChoice, SESSION_SIZE,
} from '../src/logic/hebrewPractice';
import { review, type Grade, type SrsState } from '../src/logic/srs';

const TODAY = '2026-09-27';
const [a, b] = PHRASES.banking;

/** Applies answers to in-memory progress the way the route does through the repository. */
function Harness({ ids, mode, onProgress }: {
  ids: string[];
  mode: 'flashcards' | 'choice';
  onProgress: (progress: Map<string, SrsState>) => void;
}) {
  const [progress] = useState(() => new Map<string, SrsState>());
  const answer = (itemId: string, grade: Grade) => {
    progress.set(itemId, review(progress.get(itemId) ?? null, grade, TODAY));
    onProgress(progress);
  };
  return <HebrewPractice mode={mode} itemIds={ids} streak={3} onAnswer={answer} onFinish={jest.fn()} random={() => 0} />;
}

describe('practice logic', () => {
  it('builds today\'s queue from due and new items, capped at the session size', () => {
    const rows = [{ itemId: b.id, box: 2, dueDate: '2026-09-20' }, { itemId: a.id, box: 3, dueDate: '2026-10-20' }];
    const session = buildSession(rows, TODAY);
    expect(session[0]).toBe(b.id);
    expect(session).not.toContain(a.id);
    expect(session.length).toBeLessThanOrEqual(SESSION_SIZE);
    expect(dueReviewCount(rows, TODAY)).toBe(1);
  });

  it('builds a topic session with every topic item available, due first', () => {
    const rows = [{ itemId: a.id, box: 3, dueDate: '2026-10-20' }];
    const session = buildSession(rows, TODAY, 'banking');
    expect(session).toHaveLength(Math.min(SESSION_SIZE, PHRASES.banking.length));
    expect(session.every((id) => findItem(id)?.topic === 'banking')).toBe(true);
    if (PHRASES.banking.length <= SESSION_SIZE) expect(session.at(-1)).toBe(a.id);
  });

  it('offers four distinct options including the answer, distractors from the same topic', () => {
    const options = choiceOptions(a.id);
    expect(options).toHaveLength(4);
    expect(new Set(options).size).toBe(4);
    expect(options).toContain(a.english);
    const topicEnglish = new Set(PHRASES.banking.map((p) => p.english));
    expect(options.every((o) => topicEnglish.has(o))).toBe(true);
    expect(ALL_ITEM_IDS.length).toBeGreaterThan(PHRASES.banking.length);
  });

  it('derives grades from correctness', () => {
    expect(gradeForChoice(true)).toBe('good');
    expect(gradeForChoice(false)).toBe('again');
  });
});

describe('flashcards', () => {
  it('reveals the answer and grading updates progress, then summarises', async () => {
    let latest = new Map<string, SrsState>();
    await render(<Harness ids={[a.id, b.id]} mode="flashcards" onProgress={(p) => { latest = new Map(p); }} />);
    expect(screen.getByText(a.hebrew)).toBeTruthy();
    expect(screen.queryByText(a.english)).toBeNull();
    await fireEvent.press(screen.getByText('Show answer'));
    expect(screen.getByText(a.english)).toBeTruthy();
    await fireEvent.press(screen.getByText('Good'));
    expect(latest.get(a.id)).toMatchObject({ box: 1, correct: 1, dueDate: '2026-09-28' });

    await fireEvent.press(screen.getByText('Show answer'));
    await fireEvent.press(screen.getByText('Again'));
    expect(latest.get(b.id)).toMatchObject({ box: 0, wrong: 1 });

    expect(screen.getByText('50%')).toBeTruthy();
    expect(screen.getByText('1 of 2 correct')).toBeTruthy();
    expect(screen.getByText('Streak: 3 days')).toBeTruthy();
  });

  it('can switch direction to show English first', async () => {
    await render(<Harness ids={[a.id]} mode="flashcards" onProgress={jest.fn()} />);
    await fireEvent.press(screen.getByLabelText('Switch direction'));
    expect(screen.getByText(a.english)).toBeTruthy();
    expect(screen.queryByText(a.hebrew)).toBeNull();
  });
});

describe('multiple choice', () => {
  it('marks a correct answer and grades it good', async () => {
    let latest = new Map<string, SrsState>();
    await render(<Harness ids={[a.id]} mode="choice" onProgress={(p) => { latest = new Map(p); }} />);
    await fireEvent.press(screen.getByLabelText(a.english));
    expect(screen.getByText('Correct!')).toBeTruthy();
    expect(latest.get(a.id)).toMatchObject({ box: 1, correct: 1 });
    await fireEvent.press(screen.getByText('Next'));
    expect(screen.getByText('100%')).toBeTruthy();
  });

  it('shows the right answer after a wrong pick and grades it again', async () => {
    let latest = new Map<string, SrsState>();
    await render(<Harness ids={[a.id]} mode="choice" onProgress={(p) => { latest = new Map(p); }} />);
    const wrong = choiceOptions(a.id, () => 0).find((o) => o !== a.english)!;
    await fireEvent.press(screen.getByLabelText(wrong));
    expect(screen.getByText(`Not quite: ${a.transliteration} means "${a.english}"`)).toBeTruthy();
    expect(latest.get(a.id)).toMatchObject({ box: 0, wrong: 1 });
    await fireEvent.press(screen.getByLabelText(a.english));
    expect(latest.get(a.id)).toMatchObject({ wrong: 1, correct: 0 });
    await fireEvent.press(screen.getByText('Next'));
    expect(screen.getByText('0%')).toBeTruthy();
  });

  it('shows an empty state when nothing is due', async () => {
    await render(<Harness ids={[]} mode="choice" onProgress={jest.fn()} />);
    expect(screen.getByText('All caught up')).toBeTruthy();
  });
});

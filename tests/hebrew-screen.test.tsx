import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Hebrew } from '../src/components/Hebrew';
import { HEBREW_TOPICS, type HebrewTopic } from '../src/hebrew/phrases';

function Harness({ topics }: { topics: HebrewTopic[] }) {
  const [learned, setLearned] = useState<Set<string>>(new Set());
  return (
    <Hebrew
      currentTopics={topics}
      learnedIds={learned}
      onToggleLearned={(id, isLearned) =>
        setLearned((prev) => {
          const next = new Set(prev);
          if (isLearned) next.add(id);
          else next.delete(id);
          return next;
        })
      }
    />
  );
}

describe('Hebrew screen', () => {
  it('lists current topics first, marked Now, and shows their phrases', async () => {
    await render(<Harness topics={['banking']} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0].props.accessibilityLabel).toBe('Banking · Now');
    expect(tabs).toHaveLength(HEBREW_TOPICS.length);
    expect(screen.getByLabelText('Apartment hunting')).toBeTruthy();
    expect(screen.getByText('Account number')).toBeTruthy();
    expect(screen.getByText('mispar cheshbon')).toBeTruthy();
  });

  it('switches topic when a tab is pressed', async () => {
    await render(<Harness topics={['banking']} />);
    await fireEvent.press(screen.getByLabelText('Apartment hunting'));
    expect(screen.getByText('Apartment for rent')).toBeTruthy();
    expect(screen.queryByText('Account number')).toBeNull();
  });

  it('toggling learned updates the count', async () => {
    await render(<Harness topics={['banking']} />);
    expect(screen.getByText('0 words learned')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Account number, not learned'));
    expect(screen.getByText('1 word learned')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Branch, not learned'));
    expect(screen.getByText('2 words learned')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Account number, learned'));
    expect(screen.getByText('1 word learned')).toBeTruthy();
  });
});

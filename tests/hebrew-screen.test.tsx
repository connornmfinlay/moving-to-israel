import { fireEvent, render, screen } from '@testing-library/react-native';
import { HebrewHub } from '../src/components/HebrewHub';
import { HebrewTopic } from '../src/components/HebrewTopic';
import { HEBREW_TOPICS, PHRASES } from '../src/hebrew/phrases';

describe('Hebrew hub', () => {
  it('shows streak, learned and due counts', async () => {
    const progress = [
      { itemId: PHRASES.banking[0].id, box: 3, dueDate: '2026-10-10' },
      { itemId: PHRASES.banking[1].id, box: 1, dueDate: '2026-09-01' },
    ];
    await render(<HebrewHub currentTopics={['banking']} progress={progress} dueCount={4} streak={6} onOpen={jest.fn()} />);
    expect(screen.getByLabelText('6 days streak')).toBeTruthy();
    expect(screen.getByLabelText('1 learned')).toBeTruthy();
    expect(screen.getByLabelText('4 due today')).toBeTruthy();
    expect(screen.getByLabelText(`Banking · Now, 1 of ${PHRASES.banking.length} learned`)).toBeTruthy();
  });

  it('lists every topic with current topics first and opens targets', async () => {
    const onOpen = jest.fn();
    await render(<HebrewHub currentTopics={['banking']} progress={[]} dueCount={0} streak={0} onOpen={onOpen} />);
    const topicCards = screen.getAllByLabelText(/ of \d+ learned$/);
    expect(topicCards).toHaveLength(HEBREW_TOPICS.length);
    expect(topicCards[0].props.accessibilityLabel).toMatch(/^Banking · Now/);

    await fireEvent.press(screen.getByText("Start today's review"));
    expect(onOpen).toHaveBeenLastCalledWith({ kind: 'review' });
    await fireEvent.press(screen.getByLabelText('Multiple choice'));
    expect(onOpen).toHaveBeenLastCalledWith({ kind: 'mode', mode: 'choice' });
    await fireEvent.press(screen.getByLabelText('Typing'));
    expect(onOpen).toHaveBeenLastCalledWith({ kind: 'mode', mode: 'typing' });
    await fireEvent.press(topicCards[1]);
    expect(onOpen).toHaveBeenLastCalledWith({ kind: 'topic', topic: expect.any(String) });
  });
});

describe('Hebrew topic screen', () => {
  it('lists every item of the topic and practises it', async () => {
    const onPractise = jest.fn();
    await render(<HebrewTopic topic="banking" progress={[]} onPractise={onPractise} />);
    expect(screen.getByText('Account number')).toBeTruthy();
    expect(screen.getByText('mispar cheshbon')).toBeTruthy();
    expect(screen.getAllByLabelText('Play pronunciation')).toHaveLength(PHRASES.banking.length);
    await fireEvent.press(screen.getByText('Practise this topic'));
    expect(onPractise).toHaveBeenCalled();
  });

  it('shows notes, gendered forms and learned badges', async () => {
    const topic = HEBREW_TOPICS.find((t) => PHRASES[t].some((p) => p.forms) && PHRASES[t].some((p) => p.notes))!;
    const gendered = PHRASES[topic].find((p) => p.forms)!;
    const noted = PHRASES[topic].find((p) => p.notes)!;
    await render(<HebrewTopic topic={topic} progress={[{ itemId: noted.id, box: 4, dueDate: '2026-12-01' }]} onPractise={jest.fn()} />);
    expect(screen.getByText(noted.notes!)).toBeTruthy();
    expect(screen.getAllByText(gendered.forms!.f.transliteration).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Learned')).toHaveLength(1);
  });
});

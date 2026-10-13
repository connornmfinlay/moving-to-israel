import { fireEvent, render, screen } from '@testing-library/react-native';
import { HebrewCursive } from '../src/components/HebrewCursive';
import { HebrewHub } from '../src/components/HebrewHub';
import { ALPHABET, FINAL_FORMS } from '../src/hebrew/alphabet';
import {
  buildCursiveQuiz,
  CURSIVE_FONT,
  CURSIVE_FORMS,
  CURSIVE_LOOKALIKES,
  CURSIVE_QUIZ_LENGTH,
  cursiveLookalikes,
  seededRandom,
  type CursiveQuestion,
} from '../src/hebrew/cursive';

const optionLabel = (q: CursiveQuestion, name: string) => `Print ${q.kind === 'word' ? 'word ' : ''}${name}`;
const rightLabel = (q: CursiveQuestion) => optionLabel(q, q.answerName);
const wrongLabel = (q: CursiveQuestion) => optionLabel(q, q.options.find((o) => o.text !== q.answer)!.name);

describe('Hebrew cursive data', () => {
  it('covers all 22 letters and 5 final forms with a tip, name and sound', () => {
    expect(CURSIVE_FORMS).toHaveLength(27);
    expect(new Set(CURSIVE_FORMS.map((f) => f.id)).size).toBe(27);
    expect(CURSIVE_FORMS.map((f) => f.char).sort())
      .toEqual([...ALPHABET.map((l) => l.letter), ...FINAL_FORMS].sort());
    for (const form of CURSIVE_FORMS) expect(form.tip && form.name && form.sound).toBeTruthy();
    expect(CURSIVE_FORMS.filter((f) => f.isFinal).map((f) => f.name)).toContain('Final Kaf');
    expect(CURSIVE_FONT).toBeTruthy();
  });

  it('has look-alike groups made of real letters', () => {
    const chars = new Set(CURSIVE_FORMS.map((f) => f.char));
    for (const group of CURSIVE_LOOKALIKES) {
      expect(group.length).toBeGreaterThan(1);
      for (const c of group) expect(chars.has(c)).toBe(true);
    }
    expect(cursiveLookalikes('ג')).toEqual(['ז']);
    expect(cursiveLookalikes('ם')).toEqual(['ס']);
    expect(cursiveLookalikes('א')).toEqual([]);
  });

  it('builds a deterministic quiz: letters then words, 4 unique options, look-alikes preferred', () => {
    const quiz = buildCursiveQuiz(seededRandom(7));
    expect(quiz).toEqual(buildCursiveQuiz(seededRandom(7)));
    expect(quiz).not.toEqual(buildCursiveQuiz(seededRandom(8)));
    expect(quiz).toHaveLength(CURSIVE_QUIZ_LENGTH);
    const firstWord = quiz.findIndex((q) => q.kind === 'word');
    expect(firstWord).toBeGreaterThan(0);
    expect(quiz.slice(firstWord).every((q) => q.kind === 'word')).toBe(true);
    for (const q of quiz) {
      const texts = q.options.map((o) => o.text);
      expect(new Set(texts).size).toBe(4);
      expect(new Set(q.options.map((o) => o.name)).size).toBe(4);
      expect(texts).toContain(q.answer);
      expect(q.answer).not.toMatch(/[֑-ׇ]/);
      if (q.kind === 'letter') for (const c of cursiveLookalikes(q.answer)) expect(texts).toContain(c);
    }
  });
});

describe('Hebrew cursive screen', () => {
  it('shows every form in the learn grid and a detail card on tap', async () => {
    await render(<HebrewCursive />);
    for (const form of CURSIVE_FORMS) expect(screen.getByLabelText(`Cursive ${form.name}`)).toBeTruthy();
    expect(screen.queryByLabelText('Cursive Gimel details')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Cursive Gimel'));
    expect(screen.getByLabelText('Cursive Gimel details')).toBeTruthy();
    expect(screen.getByText(CURSIVE_FORMS.find((f) => f.id === 'gimel')!.tip)).toBeTruthy();
    expect(screen.getByText('g as in "go"')).toBeTruthy();
    expect(screen.getByLabelText('Look-alike Zayin')).toBeTruthy();
    expect(screen.getByLabelText('Example word gamal')).toBeTruthy();

    await fireEvent.press(screen.getByText('Close'));
    expect(screen.queryByLabelText('Cursive Gimel details')).toBeNull();
  });

  it('gives feedback and keeps score for right and wrong answers', async () => {
    const quiz = buildCursiveQuiz(seededRandom(3));
    await render(<HebrewCursive random={seededRandom(3)} />);
    await fireEvent.press(screen.getByText('Quiz'));
    expect(screen.getByText('Question 1 of 10')).toBeTruthy();
    expect(screen.getByLabelText('Cursive letter to identify')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(rightLabel(quiz[0])));
    expect(screen.getByLabelText(`Correct: cursive ${quiz[0].answerName}`)).toBeTruthy();
    expect(screen.getByText('Score 1/1')).toBeTruthy();

    await fireEvent.press(screen.getByText('Next'));
    await fireEvent.press(screen.getByLabelText(wrongLabel(quiz[1])));
    expect(screen.getByLabelText(`Not quite: cursive ${quiz[1].answerName}`)).toBeTruthy();
    expect(screen.getByText('Score 1/2')).toBeTruthy();
  });

  it('shows a result after 10 questions and restarts on Try again', async () => {
    const random = seededRandom(5);
    const quiz = buildCursiveQuiz(random);
    const secondQuiz = buildCursiveQuiz(random);
    await render(<HebrewCursive random={seededRandom(5)} />);
    await fireEvent.press(screen.getByText('Quiz'));

    for (const [i, q] of quiz.entries()) {
      await fireEvent.press(screen.getByLabelText(i < 8 ? rightLabel(q) : wrongLabel(q)));
      await fireEvent.press(screen.getByText(i === quiz.length - 1 ? 'See result' : 'Next'));
    }
    expect(screen.getByText('You got 8 of 10')).toBeTruthy();

    await fireEvent.press(screen.getByText('Try again'));
    expect(screen.getByText('Question 1 of 10')).toBeTruthy();
    expect(screen.getByText('Score 0/0')).toBeTruthy();
    expect(screen.getByLabelText(rightLabel(secondQuiz[0]))).toBeTruthy();
  });
});

describe('Hebrew hub cursive card', () => {
  it('opens cursive', async () => {
    const onOpen = jest.fn();
    await render(<HebrewHub currentTopics={[]} progress={[]} dueCount={0} streak={0} onOpen={onOpen} />);
    expect(screen.getByText('Read Israeli handwriting')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Cursive'));
    expect(onOpen).toHaveBeenLastCalledWith({ kind: 'mode', mode: 'cursive' });
  });
});

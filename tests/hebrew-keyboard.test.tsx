import { fireEvent, render, screen } from '@testing-library/react-native';
import { HebrewKeyboard } from '../src/components/HebrewKeyboard';
import { HEBREW_KEYBOARD_ROWS, HEBREW_LETTER_NAMES, keyForLetter, letterForKey } from '../src/hebrew/keyboard';

const ALL_LETTER_FORMS = [...'אבגדהוזחטיכךלמםנןסעפףצץקרשת'];

describe('Hebrew keyboard layout', () => {
  it('has three rows with all 27 letter forms exactly once', () => {
    expect(HEBREW_KEYBOARD_ROWS).toHaveLength(3);
    const letters = HEBREW_KEYBOARD_ROWS.flat()
      .map((k) => k.char)
      .filter((c) => /[א-ת]/.test(c));
    expect(letters).toHaveLength(27);
    expect([...letters].sort()).toEqual([...ALL_LETTER_FORMS].sort());
  });

  it('follows the standard SI-1452 rows', () => {
    const chars = HEBREW_KEYBOARD_ROWS.map((r) => r.map((k) => k.char).join(' '));
    expect(chars).toEqual(["/ ' ק ר א ט ו ן ם פ", 'ש ד ג כ ע י ח ל ך ף', 'ז ס ב ה נ מ צ ת ץ']);
  });

  it('maps letters to Latin keys and back', () => {
    const pairs: [string, string][] = [
      ['ש', 'a'], ['ד', 's'], ['ג', 'd'], ['כ', 'f'], ['ע', 'g'], ['י', 'h'], ['ח', 'j'], ['ל', 'k'],
      ['ך', 'l'], ['ף', ';'], ['ק', 'e'], ['א', 't'], ['פ', 'p'], ['ז', 'z'], ['ת', ','], ['ץ', '.'],
    ];
    for (const [letter, key] of pairs) {
      expect(keyForLetter(letter)).toBe(key);
      expect(letterForKey(key)).toBe(letter);
    }
    expect(letterForKey('A')).toBe('ש');
    expect(keyForLetter('x')).toBeNull();
    expect(letterForKey('1')).toBeNull();
  });

  it('names every letter form for accessibility', () => {
    for (const letter of ALL_LETTER_FORMS) expect(HEBREW_LETTER_NAMES[letter]).toBeTruthy();
  });
});

describe('HebrewKeyboard', () => {
  it('sends letters, space and backspace', async () => {
    const onKey = jest.fn();
    const onBackspace = jest.fn();
    await render(<HebrewKeyboard onKey={onKey} onBackspace={onBackspace} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Shin' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Final Mem' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Space' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Backspace' }));
    expect(onKey.mock.calls).toEqual([['ש'], ['ם'], [' ']]);
    expect(onBackspace).toHaveBeenCalledTimes(1);
  });

  it('highlights the hinted letter only', async () => {
    await render(<HebrewKeyboard onKey={jest.fn()} onBackspace={jest.fn()} highlight="ל" />);
    expect(screen.getByRole('button', { name: 'Lamed' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Shin' })).not.toBeSelected();
  });

  it('shows Latin labels only when asked', async () => {
    await render(<HebrewKeyboard onKey={jest.fn()} onBackspace={jest.fn()} />);
    expect(screen.queryByText('A')).toBeNull();
    await render(<HebrewKeyboard onKey={jest.fn()} onBackspace={jest.fn()} showLatin />);
    expect(screen.getByText('A')).toBeTruthy();
    expect(screen.getByText(';')).toBeTruthy();
  });
});

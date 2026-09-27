import { fireEvent, render, screen } from '@testing-library/react-native';
import { HebrewAlphabet } from '../src/components/HebrewAlphabet';
import { ALPHABET, FINAL_FORMS, NIKUD } from '../src/hebrew/alphabet';

describe('Hebrew alphabet data', () => {
  it('has 22 letters with unique ids and complete fields', () => {
    expect(ALPHABET).toHaveLength(22);
    expect(new Set(ALPHABET.map((l) => l.id)).size).toBe(22);
    expect(new Set(ALPHABET.map((l) => l.letter)).size).toBe(22);
    for (const l of ALPHABET) {
      expect(l.name && l.nameHebrew && l.sound && l.transliteration).toBeTruthy();
      expect(l.exampleWord.hebrew && l.exampleWord.transliteration && l.exampleWord.english).toBeTruthy();
    }
  });

  it('has the 5 final forms', () => {
    expect([...FINAL_FORMS].sort()).toEqual(['ך', 'ם', 'ן', 'ף', 'ץ'].sort());
  });

  it('notes dagesh and shin/sin variants', () => {
    for (const id of ['bet', 'kaf', 'pe', 'shin']) {
      expect(ALPHABET.find((l) => l.id === id)?.note).toBeTruthy();
    }
  });

  it('only lists real letters as confusable', () => {
    const letters = new Set([...ALPHABET.map((l) => l.letter), ...FINAL_FORMS]);
    for (const l of ALPHABET) for (const s of l.similarTo ?? []) expect(letters.has(s)).toBe(true);
  });

  it('covers the basic nikud with unique ids', () => {
    const ids = NIKUD.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['kamatz', 'patach', 'tzere', 'segol', 'chirik', 'cholam', 'kubutz', 'shuruk', 'shva']) {
      expect(ids).toContain(id);
    }
  });
});

describe('HebrewAlphabet', () => {
  it('renders a grid of all letters and the nikud section', async () => {
    await render(<HebrewAlphabet />);
    for (const l of ALPHABET) expect(screen.getByLabelText(`Letter ${l.name}`)).toBeTruthy();
    expect(screen.getByText('Nikud (vowels)')).toBeTruthy();
    expect(screen.getByLabelText('Nikud Kamatz')).toBeTruthy();
    expect(screen.queryByLabelText('Kaf details')).toBeNull();
  });

  it('tapping a letter shows its details', async () => {
    await render(<HebrewAlphabet />);
    await fireEvent.press(screen.getByLabelText('Letter Kaf'));
    expect(screen.getByLabelText('Kaf details')).toBeTruthy();
    expect(screen.getByText('ך')).toBeTruthy();
    expect(screen.getByText('dog')).toBeTruthy();
    expect(screen.getByText('ב  ק')).toBeTruthy();
    await fireEvent.press(screen.getByText('Close'));
    expect(screen.queryByLabelText('Kaf details')).toBeNull();
  });
});

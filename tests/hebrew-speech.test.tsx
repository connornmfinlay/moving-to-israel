import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import type { ReactTestInstance } from 'react-test-renderer';
import { Dashboard } from '../src/components/Dashboard';
import { Hebrew } from '../src/components/Hebrew';
import { SpeakButton } from '../src/components/SpeakButton';
import { PHRASES } from '../src/hebrew/phrases';
import { hasHebrewVoice, resetHebrewVoiceCache, speakHebrew } from '../src/hebrew/speech';

const mocked = jest.mocked(Speech);

beforeEach(() => {
  jest.clearAllMocks();
  resetHebrewVoiceCache();
});

describe('speakHebrew', () => {
  it('speaks the text in he-IL at a slower learner rate', () => {
    speakHebrew('שלום');
    expect(mocked.speak).toHaveBeenCalledWith('שלום', { language: 'he-IL', rate: expect.any(Number) });
    expect(mocked.speak.mock.calls[0][1]?.rate).toBeLessThan(1);
  });

  it('respects a custom rate', () => {
    speakHebrew('שלום', { rate: 1.2 });
    expect(mocked.speak).toHaveBeenCalledWith('שלום', { language: 'he-IL', rate: 1.2 });
  });

  it('stops any current utterance before speaking', () => {
    speakHebrew('תודה');
    expect(mocked.stop).toHaveBeenCalled();
    expect(mocked.stop.mock.invocationCallOrder[0]).toBeLessThan(mocked.speak.mock.invocationCallOrder[0]);
  });
});

describe('hasHebrewVoice', () => {
  it('is true when a Hebrew voice exists and caches the lookup', async () => {
    await expect(hasHebrewVoice()).resolves.toBe(true);
    await expect(hasHebrewVoice()).resolves.toBe(true);
    expect(mocked.getAvailableVoicesAsync).toHaveBeenCalledTimes(1);
  });

  it('is false when no Hebrew voice exists', async () => {
    mocked.getAvailableVoicesAsync.mockResolvedValueOnce([
      { identifier: 'en', name: 'English', quality: 'Default' as Speech.VoiceQuality, language: 'en-US' },
    ]);
    await expect(hasHebrewVoice()).resolves.toBe(false);
  });

  it('is false on error', async () => {
    mocked.getAvailableVoicesAsync.mockRejectedValueOnce(new Error('boom'));
    await expect(hasHebrewVoice()).resolves.toBe(false);
  });
});

describe('SpeakButton', () => {
  it('renders and speaks the phrase when pressed', async () => {
    await render(<SpeakButton text="בוקר טוב" />);
    const button = await screen.findByLabelText('Play pronunciation');
    await fireEvent.press(button);
    expect(mocked.speak).toHaveBeenCalledWith('בוקר טוב', expect.objectContaining({ language: 'he-IL' }));
    expect(screen.queryByText('No Hebrew voice on this device')).toBeNull();
  });

  it('shows a disabled state with a hint when no Hebrew voice is available', async () => {
    mocked.getAvailableVoicesAsync.mockResolvedValueOnce([]);
    await render(<SpeakButton text="בוקר טוב" />);
    expect(await screen.findByText('No Hebrew voice on this device')).toBeTruthy();
    const button = screen.getByLabelText('Play pronunciation');
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(mocked.speak).not.toHaveBeenCalled();
  });
});

/** True if any ancestor is itself an accessible element (which would hide this one from screen readers). */
function insideAccessibleParent(node: ReactTestInstance): boolean {
  for (let p = node.parent; p; p = p.parent) {
    if (typeof p.type === 'string' && (p.props.accessible || p.props.accessibilityRole)) return true;
  }
  return false;
}

describe('SpeakButton placement', () => {
  it('is reachable on Hebrew phrase cards and a disabled tap does not toggle the card', async () => {
    mocked.getAvailableVoicesAsync.mockResolvedValueOnce([]);
    const onToggleLearned = jest.fn();
    await render(<Hebrew currentTopics={['banking']} learnedIds={new Set()} onToggleLearned={onToggleLearned} />);
    await screen.findAllByText('No Hebrew voice on this device');
    const buttons = screen.getAllByLabelText('Play pronunciation');
    expect(buttons).toHaveLength(PHRASES.banking.length);
    expect(insideAccessibleParent(buttons[0])).toBe(false);
    await fireEvent.press(buttons[0]);
    expect(onToggleLearned).not.toHaveBeenCalled();
    expect(mocked.speak).not.toHaveBeenCalled();
  });

  it('is reachable on the dashboard phrase of the day and does not navigate', async () => {
    const onOpenHebrew = jest.fn();
    const phrase = PHRASES.banking[0];
    await render(
      <Dashboard moveDate={null} tasks={[]} onOpenTask={() => {}} phraseOfTheDay={phrase} onOpenHebrew={onOpenHebrew} />,
    );
    const button = await screen.findByLabelText('Play pronunciation');
    expect(insideAccessibleParent(button)).toBe(false);
    await fireEvent.press(button);
    expect(mocked.speak).toHaveBeenCalledWith(phrase.hebrew, expect.objectContaining({ language: 'he-IL' }));
    expect(onOpenHebrew).not.toHaveBeenCalled();
  });
});

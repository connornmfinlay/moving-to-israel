import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import Onboarding from '../app/onboarding';

const mockReplace = jest.fn();
const mockSave = jest.fn((_db: unknown, _answers: unknown) => ({ profile: {}, inserted: 0 }));

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('../src/db/client', () => ({ getDatabase: () => Promise.resolve({}) }));
jest.mock('../src/db/repos', () => ({ createProfileRepository: () => ({}) }));
jest.mock('../src/notifications', () => ({ reminders: {} }));
jest.mock('../src/plan/persist', () => ({
  saveOnboarding: (db: unknown, answers: unknown) => mockSave(db, answers),
  syncMilestones: () => Promise.resolve(),
}));

describe('onboarding screen', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSave.mockClear();
  });

  it('keeps a required question until it has a valid answer', async () => {
    await render(<Onboarding />);
    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.getByText(/^Question 2 of/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Moving date is required.');
    expect(screen.getByText(/^Question 2 of/)).toBeTruthy();

    await fireEvent.changeText(screen.getByPlaceholderText('YYYY-MM-DD'), '2027-03-01');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText(/^Question 3 of/)).toBeTruthy();
  });

  it('skips optional questions but keeps what was typed', async () => {
    await render(<Onboarding />);
    await fireEvent.changeText(screen.getByDisplayValue(''), 'Dana');
    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));
    await fireEvent.changeText(screen.getByPlaceholderText('YYYY-MM-DD'), '2027-03-01');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    for (let i = 0; i < 50 && !mockSave.mock.calls.length && screen.queryByRole('button', { name: 'Skip' }); i++) {
      await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));
    }
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/'));
    expect(mockSave.mock.calls[0][1]).toMatchObject({ name: 'Dana', moveDate: '2027-03-01' });
  });
});

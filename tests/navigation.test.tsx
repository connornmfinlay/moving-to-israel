import { fireEvent, render, screen } from '@testing-library/react-native';
import { isActive, NavBar } from '../src/components/NavBar';

describe('navigation bar', () => {
  it('renders an entry for each main screen', async () => {
    await render(<NavBar pathname="/" onNavigate={() => {}} />);
    for (const label of ['Home', 'Tasks', 'Bucket list', 'Budget', 'Assistant']) {
      expect(screen.getByRole('tab', { name: label })).toBeTruthy();
    }
  });

  it('navigates to the chosen route', async () => {
    const onNavigate = jest.fn();
    await render(<NavBar pathname="/" onNavigate={onNavigate} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Tasks' }));
    expect(onNavigate).toHaveBeenCalledWith('/tasks');
    await fireEvent.press(screen.getByRole('tab', { name: 'Bucket list' }));
    expect(onNavigate).toHaveBeenCalledWith('/life');
    await fireEvent.press(screen.getByRole('tab', { name: 'Budget' }));
    expect(onNavigate).toHaveBeenCalledWith('/budget');
  });

  it('marks the current section active, including nested routes', async () => {
    await render(<NavBar pathname="/tasks/3" onNavigate={() => {}} />);
    expect(screen.getByRole('tab', { name: 'Tasks' }).props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByRole('tab', { name: 'Home' }).props.accessibilityState).toEqual({ selected: false });
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('/tasks', '/')).toBe(false);
    expect(isActive('/lifestyle', '/life')).toBe(false);
  });
});

import { fireEvent, render, screen } from '@testing-library/react-native';
import { MORE_ITEMS, MoreHub } from '../src/components/MoreHub';
import { isActive, NavBar } from '../src/components/NavBar';

describe('navigation bar', () => {
  it('renders an entry for each main screen', async () => {
    await render(<NavBar pathname="/" onNavigate={() => {}} />);
    for (const label of ['Home', 'Tasks', 'Bucket list', 'Hebrew', 'More']) {
      expect(screen.getByRole('tab', { name: label })).toBeTruthy();
    }
    expect(screen.getAllByRole('tab')).toHaveLength(5);
  });

  it('navigates to the chosen route', async () => {
    const onNavigate = jest.fn();
    await render(<NavBar pathname="/" onNavigate={onNavigate} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Tasks' }));
    expect(onNavigate).toHaveBeenCalledWith('/tasks');
    await fireEvent.press(screen.getByRole('tab', { name: 'Bucket list' }));
    expect(onNavigate).toHaveBeenCalledWith('/life');
    await fireEvent.press(screen.getByRole('tab', { name: 'Hebrew' }));
    expect(onNavigate).toHaveBeenCalledWith('/hebrew');
    await fireEvent.press(screen.getByRole('tab', { name: 'More' }));
    expect(onNavigate).toHaveBeenCalledWith('/more');
  });

  it('marks the current section active, including nested routes', async () => {
    await render(<NavBar pathname="/tasks/3" onNavigate={() => {}} />);
    expect(screen.getByRole('tab', { name: 'Tasks' }).props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByRole('tab', { name: 'Home' }).props.accessibilityState).toEqual({ selected: false });
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('/tasks', '/')).toBe(false);
    expect(isActive('/lifestyle', '/life')).toBe(false);
  });

  it('marks Hebrew active on /hebrew and its nested routes, and not More', async () => {
    for (const pathname of ['/hebrew', '/hebrew/typing', '/hebrew/topic/x']) {
      await render(<NavBar pathname={pathname} onNavigate={() => {}} />);
      expect(screen.getByRole('tab', { name: 'Hebrew' }).props.accessibilityState).toEqual({ selected: true });
      expect(screen.getByRole('tab', { name: 'More' }).props.accessibilityState).toEqual({ selected: false });
    }
    expect(isActive('/hebrews', '/hebrew')).toBe(false);
  });

  it('marks More active on the hub and on every hub route', async () => {
    for (const pathname of ['/more', '/budget', '/settings', '/map', '/forgetting']) {
      await render(<NavBar pathname={pathname} onNavigate={() => {}} />);
      expect(screen.getByRole('tab', { name: 'More' }).props.accessibilityState).toEqual({ selected: true });
      expect(screen.getByRole('tab', { name: 'Tasks' }).props.accessibilityState).toEqual({ selected: false });
      expect(screen.getByRole('tab', { name: 'Hebrew' }).props.accessibilityState).toEqual({ selected: false });
    }
    expect(isActive('/budgets', '/more')).toBe(false);
  });
});

describe('More hub', () => {
  it('lists the hub screens with descriptions and navigates to them', async () => {
    const onNavigate = jest.fn();
    await render(<MoreHub onNavigate={onNavigate} />);
    expect(MORE_ITEMS.map((item) => item.route)).toEqual(['/budget', '/settings', '/map', '/timeline', '/journal', '/forgetting', '/adventures']);
    for (const { label, route, description } of MORE_ITEMS) {
      expect(screen.getByText(description)).toBeTruthy();
      await fireEvent.press(screen.getByRole('link', { name: label }));
      expect(onNavigate).toHaveBeenLastCalledWith(route);
    }
  });
});

import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  colors,
  EmptyState,
  ListRow,
  radii,
  Screen,
  SectionHeader,
  spacing,
  TextField,
} from '../src/ui';

describe('theme', () => {
  it('keeps the primary blue and exposes the scales', () => {
    expect(colors.primary).toBe('#2563eb');
    expect(radii).toMatchObject({ sm: 8, md: 12, lg: 16, xl: 24 });
    expect(spacing.xxs).toBe(4);
    expect(spacing.xxxl).toBe(40);
  });
});

describe('ui primitives', () => {
  it('renders Screen with a large title, subtitle and children', async () => {
    await render(
      <Screen title="Home" subtitle="Welcome back">
        <Text>body</Text>
      </Screen>,
    );
    expect(screen.getByRole('header', { name: 'Home' })).toBeTruthy();
    expect(screen.getByText('Welcome back')).toBeTruthy();
    expect(screen.getByText('body')).toBeTruthy();
  });

  it('renders a non-scrolling Screen', async () => {
    await render(
      <Screen scroll={false}>
        <Text>fixed</Text>
      </Screen>,
    );
    expect(screen.getByText('fixed')).toBeTruthy();
  });

  it('renders Card and makes it pressable when given onPress', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <Card>
          <Text>static</Text>
        </Card>
        <Card onPress={onPress} accessibilityLabel="Open card">
          <Text>tappable</Text>
        </Card>
      </>,
    );
    expect(screen.getByText('static')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Open card' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('presses an enabled Button', async () => {
    const onPress = jest.fn();
    await render(<Button title="Save" icon="checkmark" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not press a disabled Button', async () => {
    const onPress = jest.fn();
    await render(<Button title="Save" variant="destructive" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows a spinner and blocks presses while loading', async () => {
    const onPress = jest.fn();
    await render(<Button title="Send" variant="secondary" size="lg" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Send' });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    expect(screen.getByTestId('button-loading')).toBeTruthy();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('reflects Chip selected state', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <Chip label="All" selected onPress={onPress} />
        <Chip label="Done" onPress={onPress} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'All' }).props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByRole('button', { name: 'Done' }).props.accessibilityState).toEqual({ selected: false });
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('renders SectionHeader with an action', async () => {
    const onAction = jest.fn();
    await render(<SectionHeader title="Upcoming" actionLabel="See all" onAction={onAction} />);
    expect(screen.getByRole('header', { name: 'Upcoming' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'See all' }));
    expect(onAction).toHaveBeenCalled();
  });

  it('renders ListRow static and pressable', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <ListRow title="Passport" subtitle="Renew" icon="document-outline" trailing="3 days" />
        <ListRow title="Budget" icon="wallet-outline" onPress={onPress} />
      </>,
    );
    expect(screen.getByText('Passport')).toBeTruthy();
    expect(screen.getByText('3 days')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Budget' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('renders TextField with label, placeholder and error', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Title" placeholder="What to do" error="Required" multiline onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Title'), 'Pack');
    expect(onChangeText).toHaveBeenCalledWith('Pack');
    expect(screen.getByPlaceholderText('What to do')).toBeTruthy();
    expect(screen.getByText('Required')).toBeTruthy();
  });

  it('renders EmptyState with an action', async () => {
    const onAction = jest.fn();
    await render(<EmptyState icon="list-outline" title="Nothing yet" message="Add your first task" actionLabel="Add" onAction={onAction} />);
    expect(screen.getByText('Nothing yet')).toBeTruthy();
    expect(screen.getByText('Add your first task')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
    expect(onAction).toHaveBeenCalled();
  });

  it('renders Badge', async () => {
    await render(<Badge label="Overdue" tone="danger" />);
    expect(screen.getByText('Overdue')).toBeTruthy();
  });

  it('toggles Checkbox', async () => {
    const onToggle = jest.fn();
    await render(<Checkbox checked={false} onToggle={onToggle} accessibilityLabel="Mark done" />);
    const box = screen.getByRole('checkbox', { name: 'Mark done' });
    expect(box.props.accessibilityState).toEqual({ checked: false });
    await fireEvent.press(box);
    expect(onToggle).toHaveBeenCalled();
  });
});

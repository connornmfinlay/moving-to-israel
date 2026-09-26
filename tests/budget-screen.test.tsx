import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { Budget, type BudgetRow, parseAmount } from '../src/components/Budget';

function Harness({ initial = [], initialTarget = null }: { initial?: BudgetRow[]; initialTarget?: number | null }) {
  const [items, setItems] = useState(initial);
  const [target, setTarget] = useState(initialTarget);
  return (
    <Budget
      items={items}
      target={target}
      onSetTarget={setTarget}
      onAdd={(item) => setItems((prev) => [...prev, { ...item, id: prev.length + 1 }])}
      onUpdate={(id, amounts) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...amounts } : i)))}
      onDelete={(id) => setItems((prev) => prev.filter((i) => i.id !== id))}
    />
  );
}

const flight: BudgetRow = { id: 1, title: 'Flight', category: 'flights', estimate: 800, spent: 300 };

describe('budget screen', () => {
  it('parses amounts', () => {
    expect(parseAmount(' 12 ', 0)).toBe(12);
    expect(parseAmount('', null)).toBeNull();
    expect(parseAmount('-5', 0)).toBeUndefined();
    expect(parseAmount('abc', 0)).toBeUndefined();
    expect(parseAmount('1.5', 0)).toBeUndefined();
  });

  it('renders totals and headroom against the target', async () => {
    await render(<Harness initial={[flight]} initialTarget={1000} />);
    const totals = within(screen.getByTestId('budget-totals'));
    expect(totals.getByText('Spent: 300')).toBeTruthy();
    expect(totals.getByText('Estimated remaining: 500')).toBeTruthy();
    expect(totals.getByText('Headroom: 200')).toBeTruthy();
    expect(within(screen.getByTestId('budget-category-flights')).getByText('Flight')).toBeTruthy();
  });

  it('adds an item and updates totals', async () => {
    await render(<Harness initial={[flight]} initialTarget={1000} />);
    await fireEvent.changeText(screen.getByLabelText('Item title'), 'Deposit');
    await fireEvent.press(screen.getByRole('button', { name: 'Deposits' }));
    await fireEvent.changeText(screen.getByLabelText('Estimate'), '400');
    await fireEvent.changeText(screen.getByLabelText('Spent'), '100');
    await fireEvent.press(screen.getByRole('button', { name: 'Add item' }));
    const totals = within(screen.getByTestId('budget-totals'));
    expect(totals.getByText('Spent: 400')).toBeTruthy();
    expect(totals.getByText('Estimated remaining: 800')).toBeTruthy();
    expect(totals.getByText('Over by 200')).toBeTruthy();
    expect(within(screen.getByTestId('budget-category-deposits')).getByText('Deposit')).toBeTruthy();
  });

  it('rejects an invalid amount with an inline message', async () => {
    await render(<Harness />);
    await fireEvent.changeText(screen.getByLabelText('Item title'), 'Sofa');
    await fireEvent.changeText(screen.getByLabelText('Estimate'), '-50');
    await fireEvent.press(screen.getByRole('button', { name: 'Add item' }));
    expect(screen.getByText('Amounts must be whole numbers of 0 or more')).toBeTruthy();
    expect(screen.getByText('No budget items yet')).toBeTruthy();
  });

  it('edits and deletes an item', async () => {
    await render(<Harness initial={[flight]} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Edit Flight' }));
    await fireEvent.changeText(screen.getByLabelText('Spent for Flight'), 'lots');
    await fireEvent.press(screen.getByRole('button', { name: 'Save Flight' }));
    expect(screen.getByText('Amounts must be whole numbers of 0 or more')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Spent for Flight'), '800');
    await fireEvent.press(screen.getByRole('button', { name: 'Save Flight' }));
    expect(screen.getByText('Spent: 800')).toBeTruthy();
    expect(screen.getByText('Estimated remaining: 0')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Delete Flight' }));
    expect(screen.getByText('No budget items yet')).toBeTruthy();
  });

  it('sets and clears the target', async () => {
    await render(<Harness initial={[flight]} />);
    expect(screen.queryByText(/Headroom|Over by/)).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Budget target'), 'x');
    await fireEvent.press(screen.getByRole('button', { name: 'Save target' }));
    expect(screen.getByText('Amounts must be whole numbers of 0 or more')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Budget target'), '500');
    await fireEvent.press(screen.getByRole('button', { name: 'Save target' }));
    expect(screen.getByText('Over by 300')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Budget target'), '');
    await fireEvent.press(screen.getByRole('button', { name: 'Save target' }));
    expect(screen.queryByText(/Headroom|Over by/)).toBeNull();
  });
});

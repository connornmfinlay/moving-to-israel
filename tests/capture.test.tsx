import { fireEvent, render, screen } from '@testing-library/react-native';
import { CAPTURE_TASK_CATEGORY, QuickCapture, saveCapture } from '../src/components/QuickCapture';

describe('quick capture sheet', () => {
  it('captures a task with an optional date', async () => {
    const onSave = jest.fn();
    await render(<QuickCapture onSave={onSave} onCancel={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('Capture text'), '  Call the bank ');
    await fireEvent.changeText(screen.getByLabelText('Date (optional)'), '2026-10-01');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith({ kind: 'task', title: 'Call the bank', deadline: '2026-10-01' });
  });

  it('captures a task without a date', async () => {
    const onSave = jest.fn();
    await render(<QuickCapture onSave={onSave} onCancel={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('Capture text'), 'Buy adapters');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith({ kind: 'task', title: 'Buy adapters', deadline: null });
  });

  it('captures a bucket item and hides the date field', async () => {
    const onSave = jest.fn();
    await render(<QuickCapture onSave={onSave} onCancel={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Bucket item' }));
    expect(screen.queryByLabelText('Date (optional)')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Capture text'), 'Swim at Gordon beach');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith({ kind: 'bucket', title: 'Swim at Gordon beach' });
  });

  it('rejects blank text and bad dates', async () => {
    const onSave = jest.fn();
    await render(<QuickCapture onSave={onSave} onCancel={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Enter something to capture')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Capture text'), 'Visa');
    await fireEvent.changeText(screen.getByLabelText('Date (optional)'), 'next week');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Date must be YYYY-MM-DD')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('cancels', async () => {
    const onCancel = jest.fn();
    await render(<QuickCapture onSave={jest.fn()} onCancel={onCancel} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('saveCapture', () => {
  const makeRepos = () => ({ tasks: { create: jest.fn() }, bucketItems: { create: jest.fn() } });

  it('saves tasks via the task repo and routes to the task list', () => {
    const repos = makeRepos();
    expect(saveCapture(repos, { kind: 'task', title: 'Visa', deadline: '2026-10-01' })).toBe('/tasks');
    expect(repos.tasks.create).toHaveBeenCalledWith({ title: 'Visa', category: CAPTURE_TASK_CATEGORY, deadline: '2026-10-01' });
    expect(repos.bucketItems.create).not.toHaveBeenCalled();
  });

  it('saves bucket items via the bucket repo and routes to the life list', () => {
    const repos = makeRepos();
    expect(saveCapture(repos, { kind: 'bucket', title: 'Masada' })).toBe('/life');
    expect(repos.bucketItems.create).toHaveBeenCalledWith({ title: 'Masada', category: 'wishes' });
    expect(repos.tasks.create).not.toHaveBeenCalled();
  });
});

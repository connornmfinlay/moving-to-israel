import { fireEvent, render, screen } from '@testing-library/react-native';
import { TaskDetail, type TaskDetailTask, normalizeLink } from '../src/components/TaskDetail';

const task: TaskDetailTask = {
  id: 7,
  title: 'Renew passport',
  deadline: '2026-12-20',
  notes: null,
  links: ['https://gov.il/passport'],
};

function setup() {
  const onSave = jest.fn();
  const onOpenLink = jest.fn();
  return { onSave, onOpenLink, ui: <TaskDetail task={task} onSave={onSave} onOpenLink={onOpenLink} /> };
}

describe('task detail', () => {
  it('edits title, deadline and notes and saves', async () => {
    const { onSave, ui } = setup();
    await render(ui);
    await fireEvent.changeText(screen.getByLabelText('Title'), '  Renew UK passport ');
    await fireEvent.changeText(screen.getByLabelText('Deadline'), '2027-01-05');
    await fireEvent.changeText(screen.getByLabelText('Notes'), 'Bring photos');
    await fireEvent.press(screen.getByText('Save'));
    expect(onSave).toHaveBeenCalledWith({
      title: 'Renew UK passport',
      deadline: '2027-01-05',
      notes: 'Bring photos',
      links: ['https://gov.il/passport'],
      reminderAt: null,
    });
  });

  it('clears an empty deadline to null', async () => {
    const { onSave, ui } = setup();
    await render(ui);
    await fireEvent.changeText(screen.getByLabelText('Deadline'), '');
    await fireEvent.press(screen.getByText('Save'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ deadline: null, notes: null }));
  });

  it('rejects an invalid deadline or empty title', async () => {
    const { onSave, ui } = setup();
    await render(ui);
    await fireEvent.changeText(screen.getByLabelText('Deadline'), '20 Jan');
    await fireEvent.press(screen.getByText('Save'));
    expect(screen.getByText('Deadline must be YYYY-MM-DD')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Deadline'), '');
    await fireEvent.changeText(screen.getByLabelText('Title'), '  ');
    await fireEvent.press(screen.getByText('Save'));
    expect(screen.getByText('Title is required')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('adds, removes and opens links', async () => {
    const { onSave, onOpenLink, ui } = setup();
    await render(ui);
    await fireEvent.changeText(screen.getByLabelText('New link'), 'not a url');
    await fireEvent.press(screen.getByText('Add link'));
    expect(screen.getByText('Enter a valid http(s) URL')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('New link'), ' https://nbn.org.il ');
    await fireEvent.press(screen.getByText('Add link'));
    await fireEvent.press(screen.getByText('https://nbn.org.il'));
    expect(onOpenLink).toHaveBeenCalledWith('https://nbn.org.il');
    await fireEvent.press(screen.getByLabelText('Remove https://gov.il/passport'));
    expect(screen.queryByText('https://gov.il/passport')).toBeNull();
    await fireEvent.press(screen.getByText('Save'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ links: ['https://nbn.org.il'] }));
  });
});

describe('task detail reminder', () => {
  it('sets a future reminder as a UTC ISO timestamp', async () => {
    const { onSave, ui } = setup();
    await render(ui);
    await fireEvent.changeText(screen.getByLabelText('Reminder'), '2099-01-02 08:15');
    await fireEvent.press(screen.getByText('Save'));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ reminderAt: new Date(2099, 0, 2, 8, 15).toISOString() }),
    );
  });

  it('clears an existing reminder', async () => {
    const onSave = jest.fn();
    const reminderAt = new Date(2099, 0, 2, 8, 15).toISOString();
    await render(<TaskDetail task={{ ...task, reminderAt }} onSave={onSave} onOpenLink={jest.fn()} />);
    expect(screen.getByLabelText('Reminder').props.value).toBe('2099-01-02 08:15');
    await fireEvent.press(screen.getByText('Clear reminder'));
    await fireEvent.press(screen.getByText('Save'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ reminderAt: null }));
  });

  it('rejects malformed or past reminders', async () => {
    const { onSave, ui } = setup();
    await render(ui);
    await fireEvent.changeText(screen.getByLabelText('Reminder'), 'tomorrow');
    await fireEvent.press(screen.getByText('Save'));
    expect(screen.getByRole('alert')).toHaveTextContent('Reminder must be YYYY-MM-DD HH:MM');
    await fireEvent.changeText(screen.getByLabelText('Reminder'), '2000-01-01 09:00');
    await fireEvent.press(screen.getByText('Save'));
    expect(screen.getByRole('alert')).toHaveTextContent('Reminder must be in the future');
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe('normalizeLink', () => {
  it('accepts http(s) URLs only', () => {
    expect(normalizeLink(' http://example.com/a ')).toBe('http://example.com/a');
    expect(normalizeLink('javascript:alert(1)')).toBeNull();
    expect(normalizeLink('file:///etc/passwd')).toBeNull();
    expect(normalizeLink('example.com')).toBeNull();
    expect(normalizeLink('https://')).toBeNull();
  });
});

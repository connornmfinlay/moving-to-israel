import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { buildSnapshot } from '../src/ai/snapshot';
import { LifeList } from '../src/components/LifeList';
import { PlacesMap } from '../src/components/PlacesMap';
import type { profile, tasks } from '../src/db/schema';
import { attachPhoto, deletePhoto, pickPhoto } from '../src/photos';

// In-memory stand-in for the device file system: the set of uris that exist.
const mockFiles = new Set<string>();

jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));

jest.mock('expo-file-system', () => {
  const join = (parts: unknown[]) =>
    parts.map((p) => (typeof p === 'string' ? p : (p as { uri: string }).uri).replace(/\/$/, '')).join('/');
  class Directory {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    create() {}
  }
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get exists() {
      return mockFiles.has(this.uri);
    }
    delete() {
      mockFiles.delete(this.uri);
    }
    async copy(destination: File) {
      if (!mockFiles.has(this.uri)) throw new Error('missing source');
      mockFiles.add(destination.uri);
    }
  }
  return { Directory, File, Paths: { document: new Directory('file:///docs') } };
});

const picker = launchImageLibraryAsync as jest.Mock;
const picked = (uri: string) => {
  mockFiles.add(uri);
  picker.mockResolvedValueOnce({ canceled: false, assets: [{ uri }] });
};

beforeEach(() => {
  mockFiles.clear();
  picker.mockReset();
});

describe('photo storage', () => {
  it('copies a picked photo into the app document directory', async () => {
    picked('file:///cache/ImagePicker/abc.png');
    const uri = await pickPhoto();
    expect(uri).toMatch(/^file:\/\/\/docs\/photos\/.+\.png$/);
    expect(mockFiles.has(uri!)).toBe(true);
    expect(picker).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes: ['images'] }));
  });

  it('returns null when the picker is cancelled', async () => {
    picker.mockResolvedValue({ canceled: true, assets: null });
    expect(await pickPhoto()).toBeNull();
    expect(await attachPhoto(null, () => true)).toBe(false);
  });

  it('attaches a photo and deletes the one it replaces', async () => {
    mockFiles.add('file:///docs/photos/old.jpg');
    picked('file:///cache/new.jpg');
    const save = jest.fn(() => true);
    expect(await attachPhoto('file:///docs/photos/old.jpg', save)).toBe(true);
    const saved = save.mock.calls[0][0] as string;
    expect(saved).toMatch(/^file:\/\/\/docs\/photos\/.+\.jpg$/);
    expect(mockFiles.has(saved)).toBe(true);
    expect(mockFiles.has('file:///docs/photos/old.jpg')).toBe(false);
  });

  it('discards the copied photo when the row no longer exists', async () => {
    mockFiles.add('file:///docs/photos/old.jpg');
    picked('file:///cache/new.jpg');
    const save = jest.fn(() => false);
    expect(await attachPhoto('file:///docs/photos/old.jpg', save)).toBe(false);
    expect(mockFiles.has(save.mock.calls[0][0] as string)).toBe(false);
    expect(mockFiles.has('file:///docs/photos/old.jpg')).toBe(true);
  });

  it('removes a photo file and ignores missing ones', () => {
    mockFiles.add('file:///docs/photos/a.jpg');
    deletePhoto('file:///docs/photos/a.jpg');
    expect(mockFiles.size).toBe(0);
    expect(() => deletePhoto('file:///docs/photos/gone.jpg')).not.toThrow();
    expect(() => deletePhoto(null)).not.toThrow();
  });
});

describe('photo controls', () => {
  it('bucket list shows a thumbnail and add / replace / remove buttons', async () => {
    const onPickPhoto = jest.fn();
    const onRemovePhoto = jest.fn();
    await render(
      <LifeList
        items={[
          { id: 1, title: 'Masada', category: 'hikes', done: false, photoUri: 'file:///docs/photos/m.jpg' },
          { id: 2, title: 'Jaffa', category: 'places', done: false, photoUri: null },
        ]}
        onAdd={() => {}}
        onToggleDone={() => {}}
        onPickPhoto={onPickPhoto}
        onRemovePhoto={onRemovePhoto}
      />,
    );
    const withPhoto = within(screen.getByTestId('life-1'));
    expect(withPhoto.getByLabelText('Photo of Masada').props.source).toEqual({ uri: 'file:///docs/photos/m.jpg' });
    await fireEvent.press(withPhoto.getByRole('button', { name: 'Replace photo for Masada' }));
    await fireEvent.press(withPhoto.getByRole('button', { name: 'Remove photo for Masada' }));
    const without = within(screen.getByTestId('life-2'));
    expect(without.queryByTestId('photo-thumb')).toBeNull();
    expect(without.queryByRole('button', { name: 'Remove photo for Jaffa' })).toBeNull();
    await fireEvent.press(without.getByRole('button', { name: 'Add photo for Jaffa' }));
    expect(onPickPhoto.mock.calls).toEqual([[1], [2]]);
    expect(onRemovePhoto.mock.calls).toEqual([[1]]);
  });

  it('places list shows a thumbnail and photo buttons', async () => {
    const onPickPhoto = jest.fn();
    const onRemovePhoto = jest.fn();
    await render(
      <PlacesMap
        places={[
          { id: 3, name: 'Gordon Beach', category: 'beach', latitude: 32.08, longitude: 34.77, notes: null, photoUri: 'file:///docs/photos/g.jpg' },
        ]}
        onAdd={() => {}}
        onDelete={() => {}}
        onPickPhoto={onPickPhoto}
        onRemovePhoto={onRemovePhoto}
      />,
    );
    const row = within(screen.getByTestId('place-3'));
    expect(row.getByLabelText('Photo of Gordon Beach')).toBeTruthy();
    await fireEvent.press(row.getByRole('button', { name: 'Replace photo for Gordon Beach' }));
    await fireEvent.press(row.getByRole('button', { name: 'Remove photo for Gordon Beach' }));
    expect(onPickPhoto).toHaveBeenCalledWith(3);
    expect(onRemovePhoto).toHaveBeenCalledWith(3);
  });
});

describe('AI snapshot', () => {
  it('never contains a photo uri', () => {
    const me = { id: 1, name: 'Dana', moveDate: '2027-01-15' } as typeof profile.$inferSelect;
    const task = {
      id: 1,
      title: 'Passport',
      category: 'Documents',
      deadline: null,
      done: false,
      photoUri: 'file:///docs/photos/passport.jpg',
    } as unknown as typeof tasks.$inferSelect;
    const json = JSON.stringify(buildSnapshot(me, [task]));
    expect(json).not.toMatch(/photo|file:\/\//i);
  });
});

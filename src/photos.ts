import { Directory, File, Paths } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';

// Photos live only in the app's document directory; they are never uploaded or sent to the AI.
const photosDir = () => new Directory(Paths.document, 'photos');

const extensionOf = (uri: string) => /\.[a-z0-9]{1,5}$/i.exec(uri.split('?')[0])?.[0] ?? '.jpg';

/** Lets the user pick an image and copies it into the app document directory. Resolves to the local uri, or null when cancelled. */
export async function pickPhoto(): Promise<string | null> {
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
  if (result.canceled || !result.assets?.length) return null;
  const source = result.assets[0].uri;
  const dir = photosDir();
  dir.create({ idempotent: true, intermediates: true });
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extensionOf(source)}`;
  const destination = new File(dir, name);
  await new File(source).copy(destination);
  return destination.uri;
}

/** Deletes a photo previously saved by pickPhoto; a missing file or null uri is ignored. */
export function deletePhoto(uri: string | null | undefined): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('Failed to delete photo', error);
  }
}

/**
 * Picks a new photo and stores its uri via `save` (returns false when the row is gone).
 * The previous photo file is deleted once replaced; resolves to whether a photo was attached.
 */
export async function attachPhoto(previous: string | null | undefined, save: (uri: string) => boolean): Promise<boolean> {
  const uri = await pickPhoto();
  if (!uri) return false;
  if (!save(uri)) {
    deletePhoto(uri);
    return false;
  }
  if (previous !== uri) deletePhoto(previous);
  return true;
}

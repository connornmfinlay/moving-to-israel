import { Image, Pressable, Text, View } from 'react-native';

/** Small square thumbnail of a locally saved photo; renders nothing without a uri. */
export function PhotoThumb({ uri, name }: { uri: string | null | undefined; name: string }) {
  if (!uri) return null;
  return (
    <Image
      testID="photo-thumb"
      accessibilityLabel={`Photo of ${name}`}
      source={{ uri }}
      style={{ width: 44, height: 44, borderRadius: 6, backgroundColor: '#e5e7eb' }}
    />
  );
}

type ControlsProps = { name: string; hasPhoto: boolean; onPick: () => void; onRemove: () => void };

/** Add / replace / remove buttons for an item's photo. */
export function PhotoControls({ name, hasPhoto, onPick, onRemove }: ControlsProps) {
  return (
    <View style={{ alignItems: 'flex-end', gap: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${hasPhoto ? 'Replace' : 'Add'} photo for ${name}`}
        onPress={onPick}
        hitSlop={8}
      >
        <Text style={{ color: '#2563eb', fontSize: 12 }}>{hasPhoto ? 'Replace photo' : 'Add photo'}</Text>
      </Pressable>
      {hasPhoto ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove photo for ${name}`} onPress={onRemove} hitSlop={8}>
          <Text style={{ color: '#b91c1c', fontSize: 12 }}>Remove photo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

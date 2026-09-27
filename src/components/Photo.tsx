import { Image, Pressable, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../ui';

const THUMB_SIZE = spacing.xxxl + spacing.xs;

/** Rounded square thumbnail of a locally saved photo; renders nothing without a uri. */
export function PhotoThumb({ uri, name }: { uri: string | null | undefined; name: string }) {
  if (!uri) return null;
  return (
    <Image
      testID="photo-thumb"
      accessibilityLabel={`Photo of ${name}`}
      source={{ uri }}
      style={{ width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: radii.md, backgroundColor: colors.hairline }}
    />
  );
}

type ControlsProps = { name: string; hasPhoto: boolean; onPick: () => void; onRemove: () => void };

const linkText = { ...typography.caption, fontWeight: '600' } as const;

/** Add / replace / remove buttons for an item's photo. */
export function PhotoControls({ name, hasPhoto, onPick, onRemove }: ControlsProps) {
  return (
    <View style={{ alignItems: 'flex-end', gap: spacing.xxs }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${hasPhoto ? 'Replace' : 'Add'} photo for ${name}`}
        onPress={onPick}
        hitSlop={8}
      >
        <Text style={[linkText, { color: colors.primary }]}>{hasPhoto ? 'Replace photo' : 'Add photo'}</Text>
      </Pressable>
      {hasPhoto ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove photo for ${name}`} onPress={onRemove} hitSlop={8}>
          <Text style={[linkText, { color: colors.danger }]}>Remove photo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

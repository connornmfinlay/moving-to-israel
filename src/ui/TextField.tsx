import { Text, TextInput, type TextInputProps, View } from 'react-native';
import { colors, radii, spacing, typography } from './theme';

export function TextField({
  label,
  error,
  multiline = false,
  ...input
}: { label?: string; error?: string; multiline?: boolean } & Omit<TextInputProps, 'multiline'>) {
  return (
    <View style={{ gap: spacing.xxs + 2 }}>
      {label ? <Text style={typography.overline}>{label}</Text> : null}
      <TextInput
        accessibilityLabel={input.accessibilityLabel ?? label}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        {...input}
        style={[
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radii.md,
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.sm,
            fontSize: 16,
            color: colors.text,
            minHeight: multiline ? 96 : 44,
            textAlignVertical: multiline ? 'top' : 'center',
          },
          input.style,
        ]}
      />
      {error ? <Text style={{ ...typography.caption, color: colors.danger }}>{error}</Text> : null}
    </View>
  );
}

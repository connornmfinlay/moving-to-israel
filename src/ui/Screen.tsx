import { type ReactNode, useContext } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { colors, spacing, typography } from './theme';

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/** Page container: background, padding, optional scroll and large title. */
export function Screen({
  children,
  title,
  subtitle,
  scroll = true,
  padded = true,
  safeTop = false,
}: {
  children?: ReactNode;
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  padded?: boolean;
  /** Pad for the status bar; leave off under a Stack header. */
  safeTop?: boolean;
}) {
  // Read the context directly so screens also render outside a SafeAreaProvider (tests).
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const contentStyle = {
    padding: padded ? spacing.md : 0,
    paddingTop: (padded ? spacing.md : 0) + (safeTop ? insets.top : 0),
    paddingBottom: spacing.xxxl * 3,
    gap: spacing.md,
  };
  const header = title ? (
    <View style={{ gap: spacing.xxs, marginBottom: spacing.xs }}>
      <Text accessibilityRole="header" style={typography.largeTitle}>
        {title}
      </Text>
      {subtitle ? <Text style={typography.callout}>{subtitle}</Text> : null}
    </View>
  ) : null;
  if (!scroll) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.background }, contentStyle]}>
        {header}
        {children}
      </View>
    );
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={contentStyle}
      keyboardShouldPersistTaps="handled"
    >
      {header}
      {children}
    </ScrollView>
  );
}

import { Pressable, Text } from 'react-native';

/** Route to the assistant with `question` prefilled. */
export function askHref(question: string) {
  return { pathname: '/forgetting', params: { q: question } } as const;
}

/** A small link that opens the assistant with a prefilled question. */
export function AskChip({ label, question, onAsk }: { label: string; question: string; onAsk: (question: string) => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => onAsk(question)}
      style={{ alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#e0e7ff' }}
    >
      <Text>{label}</Text>
    </Pressable>
  );
}

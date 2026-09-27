import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { HEBREW_TOPICS, PHRASES, type HebrewTopic, type Phrase } from '../hebrew/phrases';

type Props = {
  /** Topics worth practising now; shown first and marked "Now". */
  currentTopics: readonly HebrewTopic[];
  learnedIds: ReadonlySet<string>;
  onToggleLearned: (phraseId: string, learned: boolean) => void;
};

export function topicLabel(topic: HebrewTopic): string {
  const words = topic.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function PhraseText({ phrase }: { phrase: Phrase }) {
  return (
    <>
      <Text style={{ fontSize: 20, writingDirection: 'rtl', textAlign: 'right' }}>{phrase.hebrew}</Text>
      <Text style={{ fontStyle: 'italic', color: '#374151', marginTop: 4 }}>{phrase.transliteration}</Text>
      <Text style={{ color: '#6b7280', marginTop: 2 }}>{phrase.english}</Text>
    </>
  );
}

/** Hebrew phrasebook: topic tabs (current topics first), phrase cards and learned progress. */
export function Hebrew({ currentTopics, learnedIds, onToggleLearned }: Props) {
  const now = new Set(currentTopics);
  const topics = [...currentTopics, ...HEBREW_TOPICS.filter((topic) => !now.has(topic))];
  const [selected, setSelected] = useState<HebrewTopic>(topics[0]);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600' }}>
        {`${learnedIds.size} ${learnedIds.size === 1 ? 'word' : 'words'} learned`}
      </Text>
      <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
        {topics.map((topic) => {
          const active = topic === selected;
          const label = `${topicLabel(topic)}${now.has(topic) ? ' · Now' : ''}`;
          return (
            <Pressable
              key={topic}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={label}
              onPress={() => setSelected(topic)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 16,
                backgroundColor: active ? '#2563eb' : '#f3f4f6',
              }}
            >
              <Text style={{ color: active ? 'white' : '#111827' }}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {PHRASES[selected].map((phrase) => {
        const learned = learnedIds.has(phrase.id);
        return (
          <Pressable
            key={phrase.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: learned }}
            accessibilityLabel={`${phrase.english}, ${learned ? 'learned' : 'not learned'}`}
            onPress={() => onToggleLearned(phrase.id, !learned)}
            style={{
              padding: 16,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: learned ? '#16a34a' : '#e5e7eb',
              backgroundColor: 'white',
            }}
          >
            <PhraseText phrase={phrase} />
            <Text style={{ color: learned ? '#16a34a' : '#2563eb', marginTop: 8 }}>
              {learned ? '✓ Learned' : 'Mark learned'}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

import { Pressable, ScrollView, Text, View } from 'react-native';
import { AskChip } from './AskChip';
import { daysUntil } from '../logic/dates';
import { type Milestone, milestonesFor } from '../logic/milestones';
import { type ProgressTask, nextUp, percentReady, tasksThisWeek } from '../logic/progress';
import { SETTLING_IN_DAYS, settlingDay } from '../logic/settling';
import type { Phrase } from '../hebrew/phrases';
import { type AdventureItem, adventureCount } from './Adventures';
import { Countdown } from './Countdown';
import { PhraseText } from './Hebrew';
import { ProgressRing } from './ProgressRing';
import { TaskRow, type TaskRowTask } from './TaskRow';

type DashboardTask = ProgressTask & TaskRowTask & { category?: string };

type Props = {
  name?: string | null;
  moveDate: string | null;
  tasks: readonly DashboardTask[];
  onOpenTask: (id: number) => void;
  onOpenSettings?: () => void;
  onOpenTimeline?: () => void;
  phraseOfTheDay?: Phrase | null;
  onOpenHebrew?: () => void;
  onAsk?: (question: string) => void;
  adventures?: readonly AdventureItem[];
  onOpenAdventures?: () => void;
  now?: Date;
};

function TaskSection({ title, tasks, empty, onOpenTask, now }: {
  title: string;
  tasks: readonly DashboardTask[];
  empty: string;
  onOpenTask: (id: number) => void;
  now: Date;
}) {
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600', marginBottom: 4 }}>
        {title}
      </Text>
      {tasks.length === 0 ? (
        <Text style={{ color: '#6b7280' }}>{empty}</Text>
      ) : (
        tasks.map((task) => <TaskRow key={task.id} task={task} onPress={onOpenTask} now={now} />)
      )}
    </View>
  );
}

function MilestoneSection({ milestones }: { milestones: readonly Milestone[] }) {
  if (milestones.length === 0) return null;
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600', marginBottom: 4 }}>
        Milestones
      </Text>
      {milestones.map((milestone) => {
        const done = milestone.state === 'done';
        return (
          <View
            key={milestone.key}
            accessibilityLabel={`${milestone.label}, ${milestone.date}, ${done ? 'done' : 'upcoming'}`}
            style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}
          >
            <Text style={{ color: done ? '#6b7280' : '#111827' }}>{`${done ? '\u2713' : '\u25CB'} ${milestone.label}`}</Text>
            <Text style={{ color: '#6b7280' }}>{milestone.date}</Text>
          </View>
        );
      })}
    </View>
  );
}

function PhraseCard({ phrase, onPress }: { phrase: Phrase; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'link' : undefined}
      accessibilityLabel={`Phrase of the day: ${phrase.english}`}
      onPress={onPress}
      disabled={!onPress}
      style={{ alignSelf: 'stretch', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: 'white' }}
    >
      <Text style={{ fontWeight: '600', marginBottom: 8 }}>Phrase of the day</Text>
      <PhraseText phrase={phrase} />
    </Pressable>
  );
}

function SettlingHeader({ title, adventures, onOpenAdventures }: {
  title: string;
  adventures: readonly AdventureItem[];
  onOpenAdventures?: () => void;
}) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 48, fontWeight: '800', textAlign: 'center' }}>{title}</Text>
      <Pressable accessibilityRole={onOpenAdventures ? 'link' : undefined} onPress={onOpenAdventures} disabled={!onOpenAdventures}>
        <Text style={{ fontSize: 18, color: '#374151' }}>{adventureCount(adventures)}</Text>
      </Pressable>
    </View>
  );
}

function AdventureSection({ adventures, onOpenAdventures }: {
  adventures: readonly AdventureItem[];
  onOpenAdventures?: () => void;
}) {
  const next = adventures.filter((adventure) => !adventure.done).slice(0, 3);
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '600', marginBottom: 4 }}>
        Next adventures
      </Text>
      {next.length === 0 ? (
        <Text style={{ color: '#6b7280' }}>All adventures done</Text>
      ) : (
        next.map((adventure) => (
          <Pressable
            key={adventure.id}
            accessibilityRole={onOpenAdventures ? 'link' : undefined}
            onPress={onOpenAdventures}
            disabled={!onOpenAdventures}
            style={{ paddingVertical: 4 }}
          >
            <Text>{`○ ${adventure.title}`}</Text>
          </Pressable>
        ))
      )}
    </View>
  );
}

/**
 * Home dashboard: countdown (or Settling In "Day N" after the move), percent-ready ring, milestones,
 * phrase of the day, next-up and this-week task lists.
 */
export function Dashboard({
  name, moveDate, tasks, onOpenTask, onOpenSettings, onOpenTimeline, phraseOfTheDay, onOpenHebrew,
  adventures = [], onOpenAdventures, onAsk, now = new Date(),
}: Props) {
  const done = tasks.filter((task) => task.done).length;
  const firstName = name?.trim();
  const day = settlingDay(moveDate, now);
  const settling = day !== null && day <= SETTLING_IN_DAYS;
  const settledIn = day !== null && day > SETTLING_IN_DAYS;
  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 32, padding: 24 }}>
      {onOpenSettings ? (
        <Pressable accessibilityRole="link" onPress={onOpenSettings} style={{ alignSelf: 'flex-end' }}>
          <Text style={{ color: '#2563eb' }}>Settings</Text>
        </Pressable>
      ) : null}
      {firstName ? (
        <Text accessibilityRole="header" style={{ fontSize: 22, fontWeight: '600' }}>{`Shalom, ${firstName}!`}</Text>
      ) : null}
      {settling ? (
        <SettlingHeader title={`Day ${day}`} adventures={adventures} onOpenAdventures={onOpenAdventures} />
      ) : settledIn ? (
        <SettlingHeader title="First 100 days complete" adventures={adventures} onOpenAdventures={onOpenAdventures} />
      ) : (
        <Countdown days={daysUntil(moveDate, now)} />
      )}
      <ProgressRing percent={percentReady(tasks)} />
      <Text style={{ color: '#6b7280' }}>
        {tasks.length === 0 ? 'No tasks yet' : `${done} of ${tasks.length} tasks done`}
      </Text>
      {onAsk ? (
        <AskChip label="Ask: What's left before I fly?" question="What's left before I fly?" onAsk={onAsk} />
      ) : null}
      <MilestoneSection milestones={milestonesFor(moveDate, now)} />
      {onOpenTimeline ? (
        <Pressable accessibilityRole="link" onPress={onOpenTimeline}>
          <Text style={{ color: '#2563eb' }}>See timeline</Text>
        </Pressable>
      ) : null}
      {phraseOfTheDay ? <PhraseCard phrase={phraseOfTheDay} onPress={onOpenHebrew} /> : null}
      {settling ? (
        <>
          <TaskSection
            title="Practical setup"
            tasks={tasks.filter((task) => !task.done && task.category === 'after-arrival')}
            empty="All set up"
            onOpenTask={onOpenTask}
            now={now}
          />
          <AdventureSection adventures={adventures} onOpenAdventures={onOpenAdventures} />
        </>
      ) : null}
      <TaskSection title="Next up" tasks={nextUp(tasks, 3)} empty="All caught up" onOpenTask={onOpenTask} now={now} />
      <TaskSection
        title="This week"
        tasks={tasksThisWeek(tasks, now)}
        empty="Nothing due this week"
        onOpenTask={onOpenTask}
        now={now}
      />
    </ScrollView>
  );
}

import { Pressable, ScrollView, Text, View } from 'react-native';
import { daysUntil } from '../logic/dates';
import { type Milestone, milestonesFor } from '../logic/milestones';
import { type ProgressTask, nextUp, percentReady, tasksThisWeek } from '../logic/progress';
import type { Phrase } from '../hebrew/phrases';
import { Countdown } from './Countdown';
import { PhraseText } from './Hebrew';
import { ProgressRing } from './ProgressRing';
import { TaskRow, type TaskRowTask } from './TaskRow';

type DashboardTask = ProgressTask & TaskRowTask;

type Props = {
  name?: string | null;
  moveDate: string | null;
  tasks: readonly DashboardTask[];
  onOpenTask: (id: number) => void;
  onOpenSettings?: () => void;
  onOpenTimeline?: () => void;
  phraseOfTheDay?: Phrase | null;
  onOpenHebrew?: () => void;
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

/** Home dashboard: countdown, percent-ready ring, milestones, phrase of the day, next-up and this-week task lists. */
export function Dashboard({ name, moveDate, tasks, onOpenTask, onOpenSettings, onOpenTimeline, phraseOfTheDay, onOpenHebrew, now = new Date() }: Props) {
  const done = tasks.filter((task) => task.done).length;
  const firstName = name?.trim();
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
      <Countdown days={daysUntil(moveDate, now)} />
      <ProgressRing percent={percentReady(tasks)} />
      <Text style={{ color: '#6b7280' }}>
        {tasks.length === 0 ? 'No tasks yet' : `${done} of ${tasks.length} tasks done`}
      </Text>
      <MilestoneSection milestones={milestonesFor(moveDate, now)} />
      {onOpenTimeline ? (
        <Pressable accessibilityRole="link" onPress={onOpenTimeline}>
          <Text style={{ color: '#2563eb' }}>See timeline</Text>
        </Pressable>
      ) : null}
      {phraseOfTheDay ? <PhraseCard phrase={phraseOfTheDay} onPress={onOpenHebrew} /> : null}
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

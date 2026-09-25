import { ScrollView, Text, View } from 'react-native';
import { daysUntil } from '../logic/dates';
import { type ProgressTask, nextUp, percentReady, tasksThisWeek } from '../logic/progress';
import { Countdown } from './Countdown';
import { ProgressRing } from './ProgressRing';
import { TaskRow, type TaskRowTask } from './TaskRow';

type DashboardTask = ProgressTask & TaskRowTask;

type Props = {
  moveDate: string | null;
  tasks: readonly DashboardTask[];
  onOpenTask: (id: number) => void;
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

/** Home dashboard: countdown, percent-ready ring, next-up and this-week task lists. */
export function Dashboard({ moveDate, tasks, onOpenTask, now = new Date() }: Props) {
  const done = tasks.filter((task) => task.done).length;
  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 32, padding: 24 }}>
      <Countdown days={daysUntil(moveDate, now)} />
      <ProgressRing percent={percentReady(tasks)} />
      <Text style={{ color: '#6b7280' }}>
        {tasks.length === 0 ? 'No tasks yet' : `${done} of ${tasks.length} tasks done`}
      </Text>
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

import { Text, View } from 'react-native';
import { daysUntil } from '../logic/dates';
import { type ProgressTask, percentReady } from '../logic/progress';
import { Countdown } from './Countdown';
import { ProgressRing } from './ProgressRing';

type Props = { moveDate: string | null; tasks: readonly ProgressTask[]; now?: Date };

/** Home dashboard: days-until-move countdown and percent-ready ring. */
export function Dashboard({ moveDate, tasks, now = new Date() }: Props) {
  const done = tasks.filter((task) => task.done).length;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 32, padding: 24 }}>
      <Countdown days={daysUntil(moveDate, now)} />
      <ProgressRing percent={percentReady(tasks)} />
      <Text style={{ color: '#6b7280' }}>
        {tasks.length === 0 ? 'No tasks yet' : `${done} of ${tasks.length} tasks done`}
      </Text>
    </View>
  );
}

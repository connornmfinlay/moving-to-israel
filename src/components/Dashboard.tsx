import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AskChip } from './AskChip';
import { daysUntil } from '../logic/dates';
import { type Milestone, milestonesFor } from '../logic/milestones';
import { type ProgressTask, nextUp, percentReady, tasksThisWeek } from '../logic/progress';
import { SETTLING_IN_DAYS, settlingDay } from '../logic/settling';
import type { Phrase } from '../hebrew/phrases';
import { Button, Card, Icon, type IconName, colors, radii, Screen, shadow, spacing, typography } from '../ui';
import { type AdventureItem, adventureCount } from './Adventures';
import { Countdown } from './Countdown';
import { ProgressRing } from './ProgressRing';
import { TaskRow, type TaskRowTask } from './TaskRow';
import { SpeakButton } from './SpeakButton';

type DashboardTask = ProgressTask & TaskRowTask & { category?: string };

type Props = {
  name?: string | null;
  moveDate: string | null;
  destinationCity?: string | null;
  tasks: readonly DashboardTask[];
  onOpenTask: (id: number) => void;
  onOpenSettings?: () => void;
  onOpenTimeline?: () => void;
  phraseOfTheDay?: Phrase | null;
  onOpenHebrew?: () => void;
  /** Hebrew practice stats shown on the phrase card when given. */
  hebrewStreak?: number;
  reviewsDue?: number;
  onPractise?: () => void;
  onAsk?: (question: string) => void;
  adventures?: readonly AdventureItem[];
  onOpenAdventures?: () => void;
  now?: Date;
};

/** A titled group: overline header (with optional link) above a card. Header and rows share a parent View. */
function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View
      style={{
        alignSelf: 'stretch',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        rowGap: spacing.xs,
      }}
    >
      <Text accessibilityRole="header" style={typography.overline}>
        {title}
      </Text>
      {action}
      <Card style={{ width: '100%', paddingVertical: spacing.xs }}>{children}</Card>
    </View>
  );
}

function TextLink({ label, icon, onPress }: { label: string; icon?: IconName; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={spacing.xs}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, opacity: pressed ? 0.6 : 1 })}
    >
      {icon ? <Icon name={icon} size={16} color={colors.primary} /> : null}
      <Text style={{ ...typography.callout, color: colors.primary, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

function EmptyLine({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm }}>
      <Icon name={icon} size={20} color={colors.success} />
      <Text style={typography.callout}>{text}</Text>
    </View>
  );
}

function TaskSection({ title, tasks, empty, onOpenTask, now }: {
  title: string;
  tasks: readonly DashboardTask[];
  empty: string;
  onOpenTask: (id: number) => void;
  now: Date;
}) {
  return (
    <Section title={title}>
      {tasks.length === 0 ? (
        <EmptyLine icon="checkmark-circle" text={empty} />
      ) : (
        tasks.map((task) => <TaskRow key={task.id} task={task} onPress={onOpenTask} now={now} showCategory />)
      )}
    </Section>
  );
}

function MilestoneSection({ milestones, onOpenTimeline }: { milestones: readonly Milestone[]; onOpenTimeline?: () => void }) {
  if (milestones.length === 0) {
    return onOpenTimeline ? <TextLink label="See timeline" icon="git-commit-outline" onPress={onOpenTimeline} /> : null;
  }
  return (
    <Section
      title="Milestones"
      action={onOpenTimeline ? <TextLink label="See timeline" onPress={onOpenTimeline} /> : undefined}
    >
      {milestones.map((milestone, index) => {
        const done = milestone.state === 'done';
        const last = index === milestones.length - 1;
        return (
          <View
            key={milestone.key}
            accessibilityLabel={`${milestone.label}, ${milestone.date}, ${done ? 'done' : 'upcoming'}`}
            style={{ flexDirection: 'row', gap: spacing.sm }}
          >
            <View style={{ alignItems: 'center', width: 20 }}>
              <View style={{ paddingTop: spacing.sm }}>
                <Icon
                  name={done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={done ? colors.success : colors.primary}
                />
              </View>
              {last ? null : <View style={{ flex: 1, width: 2, backgroundColor: colors.border }} />}
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: spacing.xs,
                paddingVertical: spacing.sm,
              }}
            >
              <Text style={{ ...typography.body, color: done ? colors.textSecondary : colors.text }}>{milestone.label}</Text>
              <Text style={typography.caption}>{milestone.date}</Text>
            </View>
          </View>
        );
      })}
    </Section>
  );
}

type PracticeStats = { streak?: number; due?: number; onPractise?: () => void };

function PracticeRow({ streak, due, onPractise }: PracticeStats) {
  if (streak === undefined && due === undefined && !onPractise) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs }}>
      {streak !== undefined ? (
        <View
          accessibilityLabel={`${streak} day streak`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}
        >
          <Icon name="flame" size={18} color={streak > 0 ? colors.warning : colors.textMuted} />
          <Text style={{ ...typography.callout, fontWeight: '600' }}>{streak}</Text>
        </View>
      ) : null}
      {due !== undefined ? (
        <Text style={{ ...typography.callout, flex: 1 }}>{`${due} review${due === 1 ? '' : 's'} due`}</Text>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      {onPractise ? <Button title="Practise" onPress={onPractise} size="sm" /> : null}
    </View>
  );
}

function PhraseCard({ phrase, onPress, practice }: { phrase: Phrase; onPress?: () => void; practice: PracticeStats }) {
  return (
    <View
      style={{
        alignSelf: 'stretch',
        padding: spacing.md,
        gap: spacing.xxs,
        borderRadius: radii.lg,
        backgroundColor: colors.surface,
        ...shadow,
      }}
    >
      {/* The speaker sits outside this Pressable so screen readers can reach it separately. */}
      <Pressable
        accessibilityRole={onPress ? 'link' : undefined}
        accessibilityLabel={`Phrase of the day: ${phrase.english}`}
        onPress={onPress}
        disabled={!onPress}
        style={({ pressed }) => ({ gap: spacing.xxs, opacity: pressed ? 0.85 : 1 })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs }}>
          <Icon name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
          <Text style={{ ...typography.overline, flex: 1 }}>Phrase of the day</Text>
          {onPress ? <Icon name="chevron-forward" size={18} color={colors.textMuted} /> : null}
        </View>
        <Text style={{ ...typography.largeTitle, writingDirection: 'rtl', textAlign: 'right' }}>{phrase.hebrew}</Text>
        <Text style={{ ...typography.callout, fontStyle: 'italic' }}>{phrase.transliteration}</Text>
        <Text style={typography.body}>{phrase.english}</Text>
      </Pressable>
      <View style={{ alignSelf: 'flex-end' }}>
        <SpeakButton text={phrase.hebrew} />
      </View>
      <PracticeRow {...practice} />
    </View>
  );
}

function SettlingHeader({ title, city, adventures, onOpenAdventures }: {
  title: string;
  city?: string | null;
  adventures: readonly AdventureItem[];
  onOpenAdventures?: () => void;
}) {
  const destination = city?.trim();
  return (
    <View
      style={{
        alignSelf: 'stretch',
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderRadius: radii.xl,
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.lg,
        gap: spacing.xs,
        ...shadow,
      }}
    >
      <Text style={{ ...typography.largeTitle, color: colors.white, textAlign: 'center' }}>{title}</Text>
      {destination ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
          <Icon name="location" size={16} color={colors.primaryTint} />
          <Text style={{ ...typography.callout, color: colors.white }}>{destination}</Text>
        </View>
      ) : null}
      <Pressable
        accessibilityRole={onOpenAdventures ? 'link' : undefined}
        accessibilityLabel={adventureCount(adventures)}
        onPress={onOpenAdventures}
        disabled={!onOpenAdventures}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xxs,
          marginTop: spacing.xs,
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.sm,
          borderRadius: radii.pill,
          backgroundColor: colors.primaryDark,
        }}
      >
        <Icon name="compass-outline" size={16} color={colors.white} />
        <Text style={{ ...typography.callout, color: colors.white, fontWeight: '600' }}>{adventureCount(adventures)}</Text>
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
    <Section title="Next adventures">
      {next.length === 0 ? (
        <EmptyLine icon="trophy-outline" text="All adventures done" />
      ) : (
        next.map((adventure) => (
          <Pressable
            key={adventure.id}
            accessibilityRole={onOpenAdventures ? 'link' : undefined}
            onPress={onOpenAdventures}
            disabled={!onOpenAdventures}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              paddingVertical: spacing.sm,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Icon name="compass-outline" size={20} color={colors.primary} />
            <Text style={{ ...typography.body, flex: 1 }}>{adventure.title}</Text>
            {onOpenAdventures ? <Icon name="chevron-forward" size={18} color={colors.textMuted} /> : null}
          </Pressable>
        ))
      )}
    </Section>
  );
}

function formatToday(now: Date): string {
  return now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

/**
 * Home dashboard: countdown hero (or Settling In "Day N" after the move), percent-ready stats card,
 * milestones, phrase of the day, next-up and this-week task lists.
 */
export function Dashboard({
  name, moveDate, destinationCity, tasks, onOpenTask, onOpenSettings, onOpenTimeline, phraseOfTheDay, onOpenHebrew,
  hebrewStreak, reviewsDue, onPractise, adventures = [], onOpenAdventures, onAsk, now = new Date(),
}: Props) {
  const done = tasks.filter((task) => task.done).length;
  const firstName = name?.trim();
  const day = settlingDay(moveDate, now);
  const settling = day !== null && day <= SETTLING_IN_DAYS;
  const settledIn = day !== null && day > SETTLING_IN_DAYS;
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm }}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text style={typography.overline}>{formatToday(now)}</Text>
          <Text accessibilityRole="header" style={typography.title}>
            {firstName ? `Shalom, ${firstName}!` : 'Welcome'}
          </Text>
        </View>
        {onOpenSettings ? <TextLink label="Settings" icon="settings-outline" onPress={onOpenSettings} /> : null}
      </View>
      {settling ? (
        <SettlingHeader title={`Day ${day}`} city={destinationCity} adventures={adventures} onOpenAdventures={onOpenAdventures} />
      ) : settledIn ? (
        <SettlingHeader
          title="First 100 days complete"
          city={destinationCity}
          adventures={adventures}
          onOpenAdventures={onOpenAdventures}
        />
      ) : (
        <Countdown days={daysUntil(moveDate, now)} city={destinationCity} />
      )}
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <ProgressRing percent={percentReady(tasks)} size={112} strokeWidth={10} />
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text style={typography.overline}>Progress</Text>
          <Text style={typography.headline}>
            {tasks.length === 0 ? 'No tasks yet' : `${done} of ${tasks.length} tasks done`}
          </Text>
        </View>
      </Card>
      {onAsk ? (
        <AskChip label="Ask: What's left before I fly?" question="What's left before I fly?" onAsk={onAsk} />
      ) : null}
      <MilestoneSection milestones={milestonesFor(moveDate, now)} onOpenTimeline={onOpenTimeline} />
      {phraseOfTheDay ? (
        <PhraseCard
          phrase={phraseOfTheDay}
          onPress={onOpenHebrew}
          practice={{ streak: hebrewStreak, due: reviewsDue, onPractise }}
        />
      ) : null}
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
    </Screen>
  );
}

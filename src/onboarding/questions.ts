import type { CurrentHome, HebrewLevel, Household, JobStatus, Occupation, PartnerStatus } from '../db/profileOptions';
import { hasPartner } from '../db/profileOptions';
import type { NewProfile, Profile } from '../db/repos/profile';
import { isCalendarDate } from '../logic/dates';

export type Answers = {
  name?: string;
  moveDate?: string;
  movingFrom?: string;
  destinationCity?: string;
  occupation?: Occupation;
  jobStatus?: JobStatus;
  makingAliyah?: boolean;
  hasPets?: boolean;
  shipping?: boolean;
  household?: Household;
  partnerStatus?: PartnerStatus;
  currentHome?: CurrentHome;
  hebrewLevel?: HebrewLevel;
  willDrive?: boolean;
};

type ChoiceKey =
  | 'occupation' | 'jobStatus' | 'makingAliyah' | 'hasPets' | 'shipping' | 'household' | 'partnerStatus'
  | 'currentHome' | 'hebrewLevel' | 'willDrive';

export type QuestionKey = keyof Answers;

type Option<K extends QuestionKey> = { label: string; value: NonNullable<Answers[K]> };

/** `showIf` hides a follow-up question unless earlier answers call for it. */
type Visibility = { showIf?: (answers: Answers) => boolean };

export type Question = Visibility & (
  | { key: 'moveDate'; prompt: string; kind: 'date'; required: true }
  | { key: 'name' | 'movingFrom' | 'destinationCity'; prompt: string; kind: 'text'; required: false }
  | { [K in QuestionKey]: { key: K; prompt: string; kind: 'choice'; required: false; options: Option<K>[] } }[ChoiceKey]
);

const yesNo = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
];

export const QUESTIONS: Question[] = [
  { key: 'name', prompt: "What's your first name? (optional)", kind: 'text', required: false },
  { key: 'moveDate', prompt: 'When are you moving? (YYYY-MM-DD)', kind: 'date', required: true },
  { key: 'movingFrom', prompt: 'Where are you moving from?', kind: 'text', required: false },
  { key: 'destinationCity', prompt: 'Which city in Israel are you moving to?', kind: 'text', required: false },
  {
    key: 'occupation', prompt: 'Will you be working or studying?', kind: 'choice', required: false,
    options: [
      { label: 'Working', value: 'work' },
      { label: 'Studying', value: 'study' },
      { label: 'Neither', value: 'neither' },
    ],
  },
  {
    key: 'jobStatus', prompt: "What's your job situation?", kind: 'choice', required: false,
    showIf: (answers) => answers.occupation === 'work',
    options: [
      { label: 'I have a job offer in Israel', value: 'job-offer' },
      { label: 'Working remotely', value: 'remote' },
      { label: 'Looking for work', value: 'looking' },
    ],
  },
  { key: 'makingAliyah', prompt: 'Are you making aliyah?', kind: 'choice', required: false, options: yesNo },
  { key: 'hasPets', prompt: 'Are you bringing pets?', kind: 'choice', required: false, options: yesNo },
  { key: 'shipping', prompt: 'Are you shipping belongings?', kind: 'choice', required: false, options: yesNo },
  {
    key: 'household', prompt: 'Who is moving with you?', kind: 'choice', required: false,
    options: [
      { label: 'Alone', value: 'alone' },
      { label: 'With a partner', value: 'partner' },
      { label: 'With a partner and children', value: 'partner-kids' },
      { label: 'With children', value: 'kids' },
    ],
  },
  {
    key: 'partnerStatus', prompt: "What's your partner's status?", kind: 'choice', required: false,
    showIf: (answers) => hasPartner(answers.household),
    options: [
      { label: 'Moving with me / also making aliyah', value: 'also-aliyah' },
      { label: 'Israeli citizen', value: 'israeli' },
      { label: 'Not eligible for aliyah (needs a visa)', value: 'needs-visa' },
    ],
  },
  {
    key: 'currentHome', prompt: 'What about your current home?', kind: 'choice', required: false,
    options: [
      { label: 'I rent', value: 'rent' },
      { label: 'I own it', value: 'own' },
      { label: 'I live with family', value: 'family-home' },
    ],
  },
  {
    key: 'hebrewLevel', prompt: "What's your Hebrew level?", kind: 'choice', required: false,
    options: [
      { label: 'None', value: 'none' },
      { label: 'Basic', value: 'basic' },
      { label: 'Conversational', value: 'conversational' },
    ],
  },
  { key: 'willDrive', prompt: 'Will you drive in Israel?', kind: 'choice', required: false, options: yesNo },
];

export function isVisible(question: Question, answers: Answers): boolean {
  return question.showIf ? question.showIf(answers) : true;
}

/** The questions to ask given the answers so far; follow-ups only appear after the question they depend on. */
export function visibleQuestions(answers: Answers): Question[] {
  return QUESTIONS.filter((q) => isVisible(q, answers));
}

/** Drops answers to questions that are hidden, e.g. partner status after switching to "Alone". */
export function withoutHidden<T extends Answers>(answers: T): T {
  const result = { ...answers };
  for (const q of QUESTIONS) if (!isVisible(q, answers)) delete result[q.key];
  return result;
}

// Returns an error message, or null when the answer is acceptable.
export function validateAnswer(question: Question, answers: Answers): string | null {
  if (question.kind === 'date') {
    const value = answers.moveDate?.trim();
    if (!value) return 'Moving date is required.';
    if (!isCalendarDate(value)) return 'Enter a valid date as YYYY-MM-DD.';
  }
  return null;
}

/** `index` is into visibleQuestions(answers). */
export function firstInvalid(answers: Answers): { index: number; error: string } | null {
  const questions = visibleQuestions(answers);
  for (let index = 0; index < questions.length; index++) {
    const error = validateAnswer(questions[index], answers);
    if (error) return { index, error };
  }
  return null;
}

function text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function toProfile(all: Answers): NewProfile {
  const answers = withoutHidden(all);
  return {
    name: text(answers.name) ?? '',
    moveDate: answers.moveDate?.trim() ?? null,
    movingFrom: text(answers.movingFrom),
    destinationCity: text(answers.destinationCity),
    occupation: answers.occupation ?? null,
    makingAliyah: answers.makingAliyah ?? null,
    hasPets: answers.hasPets ?? null,
    shipping: answers.shipping ?? null,
    household: answers.household ?? null,
    partnerStatus: answers.partnerStatus ?? null,
    currentHome: answers.currentHome ?? null,
    jobStatus: answers.jobStatus ?? null,
    hebrewLevel: answers.hebrewLevel ?? null,
    willDrive: answers.willDrive ?? null,
  };
}

// First launch means no profile has been saved yet.
export function needsOnboarding(profiles: Profile[]): boolean {
  return profiles.length === 0;
}

type ProfileSaver = { list(): Profile[]; create(values: NewProfile): Profile; update(id: number, values: Partial<NewProfile>): Profile | undefined };

// Validates, then saves via the profile repository (updating the existing row if any).
export function saveAnswers(repo: ProfileSaver, answers: Answers): Profile {
  const invalid = firstInvalid(answers);
  if (invalid) throw new Error(invalid.error);
  const values = toProfile(answers);
  const existing = repo.list()[0];
  if (existing) {
    // Keep the stored name when this run skipped the question.
    const { name, ...rest } = values;
    return repo.update(existing.id, name ? values : rest) ?? existing;
  }
  return repo.create(values);
}

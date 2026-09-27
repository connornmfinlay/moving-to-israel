import type { NewProfile, Profile } from '../db/repos/profile';
import { isCalendarDate } from '../logic/dates';

export type Answers = {
  name?: string;
  moveDate?: string;
  movingFrom?: string;
  destinationCity?: string;
  occupation?: 'work' | 'study' | 'neither';
  makingAliyah?: boolean;
  hasPets?: boolean;
  shipping?: boolean;
  household?: 'alone' | 'family';
};

export type QuestionKey = keyof Answers;

type Option<K extends QuestionKey> = { label: string; value: NonNullable<Answers[K]> };

export type Question =
  | { key: 'moveDate'; prompt: string; kind: 'date'; required: true }
  | { key: 'name' | 'movingFrom' | 'destinationCity'; prompt: string; kind: 'text'; required: false }
  | { [K in QuestionKey]: { key: K; prompt: string; kind: 'choice'; required: false; options: Option<K>[] } }[
      'occupation' | 'makingAliyah' | 'hasPets' | 'shipping' | 'household'
    ];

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
  { key: 'makingAliyah', prompt: 'Are you making aliyah?', kind: 'choice', required: false, options: yesNo },
  { key: 'hasPets', prompt: 'Are you bringing pets?', kind: 'choice', required: false, options: yesNo },
  { key: 'shipping', prompt: 'Are you shipping belongings?', kind: 'choice', required: false, options: yesNo },
  {
    key: 'household', prompt: 'Are you moving alone or with family?', kind: 'choice', required: false,
    options: [
      { label: 'Alone', value: 'alone' },
      { label: 'With family', value: 'family' },
    ],
  },
];

// Returns an error message, or null when the answer is acceptable.
export function validateAnswer(question: Question, answers: Answers): string | null {
  if (question.kind === 'date') {
    const value = answers.moveDate?.trim();
    if (!value) return 'Moving date is required.';
    if (!isCalendarDate(value)) return 'Enter a valid date as YYYY-MM-DD.';
  }
  return null;
}

export function firstInvalid(answers: Answers): { index: number; error: string } | null {
  for (let index = 0; index < QUESTIONS.length; index++) {
    const error = validateAnswer(QUESTIONS[index], answers);
    if (error) return { index, error };
  }
  return null;
}

function text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function toProfile(answers: Answers): NewProfile {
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

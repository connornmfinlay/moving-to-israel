// Everyday Hebrew phrases and vocabulary, grouped by topic.
// Ids are stable: learned progress is stored against them, so never rename or reuse one.
import type { IconName } from '../ui/Icon';
import { apartmentHunting, banking, bureaucracy, conversation, health, shopping, transport } from './topics/settling';
import { familyAndPeople, feelings, greetingsBasics, numbers, smallTalk, timeAndDates, weather } from './topics/basics';
import { cafe, directions, foodAndRestaurants, homeAndFurniture, phoneAndInternet, supermarket } from './topics/daily';
import { emergencies, pharmacy, schoolAndGan, shabbatAndHolidays, verbsEveryday, workAndOffice } from './topics/life';
import type { Phrase } from './types';

export type { Phrase, PhraseForm } from './types';
export { phraseKind } from './types';

export const HEBREW_TOPICS = [
  'apartment-hunting',
  'banking',
  'bureaucracy',
  'shopping',
  'transport',
  'health',
  'conversation',
  'greetings-basics',
  'numbers',
  'time-and-dates',
  'food-and-restaurants',
  'cafe',
  'supermarket',
  'directions',
  'work-and-office',
  'phone-and-internet',
  'pharmacy',
  'emergencies',
  'school-and-gan',
  'family-and-people',
  'small-talk',
  'feelings',
  'weather',
  'shabbat-and-holidays',
  'home-and-furniture',
  'verbs-everyday',
] as const;

export type HebrewTopic = (typeof HEBREW_TOPICS)[number];

export type HebrewLevel = 'beginner' | 'intermediate';

export interface HebrewTopicInfo {
  label: string;
  description: string;
  icon: IconName;
  level: HebrewLevel;
}

export const HEBREW_TOPIC_INFO: Record<HebrewTopic, HebrewTopicInfo> = {
  'apartment-hunting': { label: 'Apartment hunting', description: 'Viewing, renting and asking about a flat', icon: 'key-outline', level: 'intermediate' },
  banking: { label: 'Banking', description: 'Accounts, cards, transfers and fees', icon: 'card-outline', level: 'intermediate' },
  bureaucracy: { label: 'Bureaucracy', description: 'Offices, forms and official documents', icon: 'document-text-outline', level: 'intermediate' },
  shopping: { label: 'Shopping', description: 'Prices, paying and trying things on', icon: 'bag-handle-outline', level: 'beginner' },
  transport: { label: 'Transport', description: 'Buses, trains, taxis and the Rav-Kav', icon: 'bus-outline', level: 'beginner' },
  health: { label: 'Health', description: 'Health fund, doctors and symptoms', icon: 'medkit-outline', level: 'intermediate' },
  conversation: { label: 'Conversation', description: 'Polite essentials for any chat', icon: 'chatbubbles-outline', level: 'beginner' },
  'greetings-basics': { label: 'Greetings and basics', description: 'Hello, goodbye, yes, no and question words', icon: 'hand-left-outline', level: 'beginner' },
  numbers: { label: 'Numbers', description: 'Counting, prices and phone numbers', icon: 'calculator-outline', level: 'beginner' },
  'time-and-dates': { label: 'Time and dates', description: 'Days of the week, telling the time', icon: 'calendar-outline', level: 'beginner' },
  'food-and-restaurants': { label: 'Food and restaurants', description: 'Ordering, dietary needs and the bill', icon: 'restaurant-outline', level: 'beginner' },
  cafe: { label: 'Cafe', description: 'Ordering coffee the Israeli way', icon: 'cafe-outline', level: 'beginner' },
  supermarket: { label: 'Supermarket', description: 'Groceries, the deli counter and the till', icon: 'cart-outline', level: 'beginner' },
  directions: { label: 'Directions', description: 'Asking the way and understanding the answer', icon: 'compass-outline', level: 'beginner' },
  'work-and-office': { label: 'Work and office', description: 'Jobs, meetings, salary and colleagues', icon: 'briefcase-outline', level: 'intermediate' },
  'phone-and-internet': { label: 'Phone and internet', description: 'Calls, messages, SIMs and broken Wi-Fi', icon: 'phone-portrait-outline', level: 'intermediate' },
  pharmacy: { label: 'Pharmacy', description: 'Medicines, symptoms and dosage', icon: 'bandage-outline', level: 'intermediate' },
  emergencies: { label: 'Emergencies', description: 'Getting help fast, alerts and shelters', icon: 'warning-outline', level: 'beginner' },
  'school-and-gan': { label: 'School and gan', description: 'Kindergarten, school and parents', icon: 'school-outline', level: 'intermediate' },
  'family-and-people': { label: 'Family and people', description: 'Relatives, partners and friends', icon: 'people-outline', level: 'beginner' },
  'small-talk': { label: 'Small talk', description: 'Getting to know people, and everyday slang', icon: 'chatbox-ellipses-outline', level: 'intermediate' },
  feelings: { label: 'Feelings', description: 'How you feel, in both genders', icon: 'happy-outline', level: 'beginner' },
  weather: { label: 'Weather', description: 'Heat, rain and the seasons', icon: 'partly-sunny-outline', level: 'beginner' },
  'shabbat-and-holidays': { label: 'Shabbat and holidays', description: 'Greetings and words for the Jewish calendar', icon: 'flame-outline', level: 'beginner' },
  'home-and-furniture': { label: 'Home and furniture', description: 'Rooms, furniture and household repairs', icon: 'home-outline', level: 'beginner' },
  'verbs-everyday': { label: 'Everyday verbs', description: 'Core verbs in the present tense, male and female', icon: 'walk-outline', level: 'intermediate' },
};

export const PHRASES: Record<HebrewTopic, Phrase[]> = {
  'apartment-hunting': apartmentHunting,
  banking,
  bureaucracy,
  shopping,
  transport,
  health,
  conversation,
  'greetings-basics': greetingsBasics,
  numbers,
  'time-and-dates': timeAndDates,
  'food-and-restaurants': foodAndRestaurants,
  cafe,
  supermarket,
  directions,
  'work-and-office': workAndOffice,
  'phone-and-internet': phoneAndInternet,
  pharmacy,
  emergencies,
  'school-and-gan': schoolAndGan,
  'family-and-people': familyAndPeople,
  'small-talk': smallTalk,
  feelings,
  weather,
  'shabbat-and-holidays': shabbatAndHolidays,
  'home-and-furniture': homeAndFurniture,
  'verbs-everyday': verbsEveryday,
};

import type { CurrentHome, HebrewLevel, Household, JobStatus, Occupation, PartnerStatus } from '../db/profileOptions';

export const CATEGORIES = [
  'immigration',
  'housing',
  'money',
  'healthcare',
  'work',
  'packing',
  'travel',
  'home-admin',
  'after-arrival',
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Profile fields the rules look at; null/undefined means "not answered". */
export type PlanProfile = {
  moveDate?: string | null;
  destinationCity?: string | null;
  occupation?: Occupation | null;
  makingAliyah?: boolean | null;
  hasPets?: boolean | null;
  shipping?: boolean | null;
  household?: Household | null;
  partnerStatus?: PartnerStatus | null;
  currentHome?: CurrentHome | null;
  jobStatus?: JobStatus | null;
  hebrewLevel?: HebrewLevel | null;
  willDrive?: boolean | null;
};

/**
 * Every listed condition must hold. Unanswered profile fields never satisfy a condition, except `notAliyah`,
 * which also holds when aliyah is unanswered, and list conditions that include `null` ("not answered").
 */
export type Rule = {
  makingAliyah?: boolean;
  /** Holds when makingAliyah is false or unanswered: generic essentials for non-olim. */
  notAliyah?: true;
  hasPets?: boolean;
  shipping?: boolean;
  occupation?: Occupation[];
  hasCity?: boolean;
  /** Household is 'partner' or 'partner-kids'. */
  hasPartner?: boolean;
  /** Household is 'partner-kids', 'kids' or legacy 'family'. */
  hasChildren?: boolean;
  /** Only counts when a partner is coming. */
  partnerStatus?: PartnerStatus[];
  currentHome?: (CurrentHome | null)[];
  /** Only counts when occupation is work; otherwise the job status is unanswered. */
  jobStatus?: (JobStatus | null)[];
  hebrewLevel?: HebrewLevel[];
  willDrive?: boolean;
  /** Holds when at least one of these rules holds. */
  anyOf?: Rule[];
};

export type TaskTemplate = {
  id: string;
  /** `{city}` is replaced with the destination city. */
  title: string;
  category: Category;
  /** Days relative to the move date; negative means before the move. */
  offsetDays: number;
  subtasks?: string[];
  links?: string[];
  when?: Rule;
};

export const TEMPLATES: TaskTemplate[] = [
  // Immigration / aliyah
  {
    id: 'aliyah-application', title: 'Submit aliyah application', category: 'immigration', offsetDays: -180,
    when: { makingAliyah: true },
    subtasks: ['Open a Nefesh B\'Nefesh or Jewish Agency file', 'Gather proof of Jewish status', 'Get apostilled birth certificate', 'Get police background check'],
    links: ['https://www.nbn.org.il', 'https://www.jewishagency.org/aliyah'],
  },
  {
    id: 'aliyah-visa', title: 'Receive aliyah visa', category: 'immigration', offsetDays: -45,
    when: { makingAliyah: true },
    subtasks: ['Attend consulate interview', 'Book aliyah flight'],
  },
  {
    id: 'entry-visa', title: 'Arrange Israeli visa or residency status', category: 'immigration', offsetDays: -120,
    when: { notAliyah: true },
    links: ['https://www.gov.il/en/departments/population_and_immigration_authority'],
  },
  {
    id: 'student-visa', title: 'Apply for A/2 student visa', category: 'immigration', offsetDays: -90,
    when: { occupation: ['study'], makingAliyah: false },
    subtasks: ['Get acceptance letter', 'Proof of funds'],
  },
  {
    id: 'partner-aliyah', title: 'Include your partner in the aliyah application', category: 'immigration', offsetDays: -180,
    when: { hasPartner: true, partnerStatus: ['also-aliyah'] },
    subtasks: ['Add your partner to your Nefesh B\'Nefesh or Jewish Agency file', 'Gather your partner\'s proof of eligibility', 'Get your partner\'s apostilled birth certificate and police check'],
    links: ['https://www.nbn.org.il', 'https://www.jewishagency.org/aliyah'],
  },
  {
    id: 'partner-visa', title: 'Research the partner visa route with Misrad HaPnim', category: 'immigration', offsetDays: -150,
    when: { hasPartner: true, partnerStatus: ['needs-visa'] },
    subtasks: ['Check which partner procedure applies (married or common-law)', 'Gather relationship documents: marriage certificate or proof of living together', 'Get documents apostilled and translated', 'Book a Misrad HaPnim appointment'],
    links: ['https://www.gov.il/en/departments/population_and_immigration_authority'],
  },
  {
    id: 'partner-israeli', title: 'Gather documents to register your relationship with Misrad HaPnim', category: 'immigration', offsetDays: -90,
    when: { hasPartner: true, partnerStatus: ['israeli'] },
    subtasks: ['Apostilled marriage certificate or proof of partnership', 'Certified Hebrew translations', 'Book a Misrad HaPnim appointment for after arrival'],
    links: ['https://www.gov.il/en/departments/population_and_immigration_authority'],
  },
  {
    id: 'passports', title: 'Check passports are valid', category: 'immigration', offsetDays: -150,
    subtasks: ['Renew any passport expiring within 6 months of the move'],
  },

  // Housing
  { id: 'research-city', title: 'Research neighbourhoods in {city}', category: 'housing', offsetDays: -90, when: { hasCity: true } },
  { id: 'choose-city', title: 'Choose which city to live in', category: 'housing', offsetDays: -120, when: { hasCity: false } },
  {
    id: 'temporary-housing', title: 'Book temporary housing for arrival', category: 'housing', offsetDays: -30,
    when: { notAliyah: true },
  },
  {
    id: 'absorption-housing', title: 'Arrange housing or absorption centre', category: 'housing', offsetDays: -30,
    when: { makingAliyah: true },
  },
  { id: 'current-lease', title: 'Give notice on current home', category: 'housing', offsetDays: -60, when: { currentHome: ['rent', null] } },
  {
    id: 'end-of-tenancy', title: 'Book end-of-tenancy clean and arrange deposit return', category: 'housing', offsetDays: -7,
    when: { currentHome: ['rent'] },
    subtasks: ['Book an end-of-tenancy clean', 'Do the check-out inspection with your landlord', 'Give your landlord a forwarding address for the deposit'],
  },
  {
    id: 'sell-or-let', title: 'Decide whether to sell or let your home', category: 'housing', offsetDays: -150,
    when: { currentHome: ['own'] },
    subtasks: ['Get valuations and rental estimates', 'Instruct an estate agent or letting agent'],
  },
  {
    id: 'mortgage-insurer', title: 'Tell your mortgage lender and home insurer', category: 'housing', offsetDays: -60,
    when: { currentHome: ['own'] },
    subtasks: ['Get consent to let from your lender if letting', 'Switch to landlord or unoccupied-property insurance'],
  },
  {
    id: 'family-home', title: 'Arrange what stays behind at the family home', category: 'housing', offsetDays: -30,
    when: { currentHome: ['family-home'] },
    subtasks: ['Agree what you can store there', 'Box and label stored belongings', 'Ask them to forward important post'],
  },

  // Money
  { id: 'budget', title: 'Draw up a moving budget', category: 'money', offsetDays: -150 },
  {
    id: 'bank-transfer', title: 'Plan how to move money to Israel', category: 'money', offsetDays: -60,
    subtasks: ['Compare transfer services', 'Keep a home-country account open'],
  },
  { id: 'tax-advice', title: 'Get cross-border tax advice', category: 'money', offsetDays: -90 },

  // Healthcare
  { id: 'medical-records', title: 'Collect medical records and prescriptions', category: 'healthcare', offsetDays: -30 },
  {
    id: 'kupat-holim', title: 'Register with a kupat holim', category: 'healthcare', offsetDays: 14,
    when: { makingAliyah: true },
    links: ['https://www.kolzchut.org.il/en/Health_Insurance'],
  },
  {
    id: 'private-insurance', title: 'Buy private health insurance', category: 'healthcare', offsetDays: -14,
    when: { notAliyah: true },
  },

  // Work / study
  {
    id: 'job-search', title: 'Prepare an Israeli-style CV and start your job search', category: 'work', offsetDays: -60,
    when: { occupation: ['work'], jobStatus: ['looking', null] },
    subtasks: ['Write a short one- or two-page CV for the Israeli market', 'Check licence recognition for your profession', 'Apply through job boards, LinkedIn and community groups'],
  },
  {
    id: 'job-contract', title: 'Sign your contract and confirm your start date', category: 'work', offsetDays: -60,
    when: { occupation: ['work'], jobStatus: ['job-offer'] },
    subtasks: ['Check salary, pension and keren hishtalmut terms', 'Confirm a start date that leaves time to settle in'],
  },
  {
    id: 'remote-work', title: 'Confirm remote work, payroll and tax setup with your employer', category: 'work', offsetDays: -90,
    when: { occupation: ['work'], jobStatus: ['remote'] },
    subtasks: ['Get written approval to work from Israel', 'Agree how payroll and Bituach Leumi contributions will work', 'Check tax residency with a cross-border adviser'],
  },
  {
    id: 'notice-employer', title: 'Hand in notice at current job', category: 'work', offsetDays: -45,
    when: { occupation: ['work'], jobStatus: ['job-offer', 'looking', null] },
  },
  {
    id: 'partner-work', title: 'Plan your partner\'s notice and work in Israel', category: 'work', offsetDays: -60,
    when: { hasPartner: true },
    subtasks: ['Partner hands in notice at their current job', 'Check licence recognition for your partner\'s profession', 'Start your partner\'s job search or remote-work setup'],
  },
  {
    id: 'enrol', title: 'Confirm enrolment and student housing', category: 'work', offsetDays: -60,
    when: { occupation: ['study'] },
  },
  {
    id: 'ulpan', title: 'Sign up for ulpan', category: 'work', offsetDays: 30,
    when: { anyOf: [{ makingAliyah: true }, { hebrewLevel: ['none', 'basic'] }] },
  },

  // Packing / shipping
  { id: 'declutter', title: 'Declutter and sell what you will not take', category: 'packing', offsetDays: -60 },
  {
    id: 'shipping-quotes', title: 'Get shipping quotes and book a mover', category: 'packing', offsetDays: -90,
    when: { shipping: true },
    subtasks: ['Get at least three quotes', 'Check lift (container) eligibility for customs benefits'],
  },
  { id: 'pack-shipment', title: 'Pack shipment and make an inventory', category: 'packing', offsetDays: -21, when: { shipping: true } },
  { id: 'pack-luggage', title: 'Pack suitcases', category: 'packing', offsetDays: -3 },
  {
    id: 'pet-import', title: 'Prepare pets for import', category: 'packing', offsetDays: -120,
    when: { hasPets: true },
    subtasks: ['Microchip', 'Rabies vaccination and titre test', 'Vet health certificate', 'Book pet space on flight'],
    links: ['https://www.moag.gov.il/en'],
  },

  // Travel
  { id: 'book-flight', title: 'Book flight to Israel', category: 'travel', offsetDays: -60, when: { notAliyah: true } },
  { id: 'airport-pickup', title: 'Arrange airport pickup', category: 'travel', offsetDays: -7 },

  // Home-country admin
  { id: 'mail-forwarding', title: 'Set up mail forwarding', category: 'home-admin', offsetDays: -14 },
  {
    id: 'cancel-services', title: 'Cancel utilities and subscriptions', category: 'home-admin', offsetDays: -14,
    subtasks: ['Utilities', 'Phone and internet', 'Gym and memberships'],
  },
  {
    id: 'driving-licence-check', title: 'Get your driving licence details and check code before leaving', category: 'home-admin', offsetDays: -30,
    when: { willDrive: true },
    subtasks: ['Make sure your licence will still be valid after the move', 'Request your driving record or check code from your licensing authority'],
  },
  { id: 'voting', title: 'Register as an overseas voter', category: 'home-admin', offsetDays: -30 },
  {
    id: 'school-records', title: 'Get school records for the children', category: 'home-admin', offsetDays: -45,
    when: { hasChildren: true },
  },

  // After arrival
  {
    id: 'teudat-zehut', title: 'Collect teudat zehut', category: 'after-arrival', offsetDays: 7,
    when: { makingAliyah: true },
  },
  { id: 'israeli-bank', title: 'Open an Israeli bank account', category: 'after-arrival', offsetDays: 14 },
  { id: 'sim-card', title: 'Get an Israeli SIM card', category: 'after-arrival', offsetDays: 1 },
  {
    id: 'register-school', title: 'Register children at school or gan in {city}', category: 'after-arrival', offsetDays: 14,
    when: { hasChildren: true },
  },
  {
    id: 'convert-licence', title: 'Convert your driving licence to an Israeli one', category: 'after-arrival', offsetDays: 60,
    when: { willDrive: true },
    subtasks: ['Get an eye test at an optician', 'Get the medical form (tofes yarok) signed by a doctor', 'Submit at a licensing office before your foreign licence stops being valid'],
    links: ['https://www.gov.il/en/departments/ministry_of_transport_and_road_safety'],
  },
  { id: 'pet-vet', title: 'Register pets with a local vet', category: 'after-arrival', offsetDays: 30, when: { hasPets: true } },
];

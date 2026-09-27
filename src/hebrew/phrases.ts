// Short everyday Hebrew phrases, grouped by the phase of the move they help with.
// Ids are stable: learned progress is stored against them, so never rename or reuse one.

export const HEBREW_TOPICS = [
  'apartment-hunting',
  'banking',
  'bureaucracy',
  'shopping',
  'transport',
  'health',
  'conversation',
] as const;

export type HebrewTopic = (typeof HEBREW_TOPICS)[number];

export interface Phrase {
  id: string;
  hebrew: string;
  transliteration: string;
  english: string;
}

export const PHRASES: Record<HebrewTopic, Phrase[]> = {
  'apartment-hunting': [
    { id: 'apt-for-rent', hebrew: 'דירה להשכרה', transliteration: 'dira lehaskara', english: 'Apartment for rent' },
    { id: 'apt-rent-cost', hebrew: 'כמה שכר הדירה?', transliteration: 'kama schar hadira?', english: 'How much is the rent?' },
    { id: 'apt-available', hebrew: 'הדירה עדיין פנויה?', transliteration: 'hadira adayin pnuya?', english: 'Is the apartment still available?' },
    { id: 'apt-rooms', hebrew: 'כמה חדרים יש?', transliteration: 'kama chadarim yesh?', english: 'How many rooms are there?' },
    { id: 'apt-viewing', hebrew: 'מתי אפשר לראות את הדירה?', transliteration: 'matai efshar lir\'ot et hadira?', english: 'When can I see the apartment?' },
    { id: 'apt-move-in', hebrew: 'מתי אפשר להיכנס?', transliteration: 'matai efshar lehikanes?', english: 'When can I move in?' },
    { id: 'apt-balcony', hebrew: 'יש מרפסת?', transliteration: 'yesh mirpeset?', english: 'Is there a balcony?' },
    { id: 'apt-safe-room', hebrew: 'יש ממ"ד?', transliteration: 'yesh mamad?', english: 'Is there a safe room?' },
    { id: 'apt-arnona', hebrew: 'כמה עולה הארנונה?', transliteration: 'kama ola ha\'arnona?', english: 'How much is the municipal tax (arnona)?' },
    { id: 'apt-contract', hebrew: 'חוזה שכירות', transliteration: 'chozeh schirut', english: 'Rental contract' },
    { id: 'apt-pets', hebrew: 'מותר חיות מחמד?', transliteration: 'mutar chayot machmad?', english: 'Are pets allowed?' },
  ],
  banking: [
    { id: 'bank-open-account', hebrew: 'אפשר לפתוח חשבון?', transliteration: 'efshar liftoach cheshbon?', english: 'Can I open an account?' },
    { id: 'bank-account-number', hebrew: 'מספר חשבון', transliteration: 'mispar cheshbon', english: 'Account number' },
    { id: 'bank-branch', hebrew: 'סניף', transliteration: 'snif', english: 'Branch' },
    { id: 'bank-credit-card', hebrew: 'כרטיס אשראי', transliteration: 'kartis ashrai', english: 'Credit card' },
    { id: 'bank-transfer', hebrew: 'העברה בנקאית', transliteration: 'ha\'avara bankait', english: 'Bank transfer' },
    { id: 'bank-atm', hebrew: 'כספומט', transliteration: 'kaspomat', english: 'ATM' },
    { id: 'bank-fee', hebrew: 'מה העמלה?', transliteration: 'ma ha\'amla?', english: 'What is the fee?' },
    { id: 'bank-balance', hebrew: 'יתרה', transliteration: 'yitra', english: 'Balance' },
    { id: 'bank-appointment', hebrew: 'אפשר לקבוע פגישה?', transliteration: 'efshar likbo\'a pgisha?', english: 'Can I make an appointment?' },
  ],
  bureaucracy: [
    { id: 'gov-id-card', hebrew: 'תעודת זהות', transliteration: 'te\'udat zehut', english: 'ID card' },
    { id: 'gov-oleh-certificate', hebrew: 'תעודת עולה', transliteration: 'te\'udat oleh', english: 'Immigrant certificate' },
    { id: 'gov-interior-ministry', hebrew: 'משרד הפנים', transliteration: 'misrad hapnim', english: 'Ministry of the Interior' },
    { id: 'gov-national-insurance', hebrew: 'ביטוח לאומי', transliteration: 'bituach le\'umi', english: 'National Insurance' },
    { id: 'gov-form', hebrew: 'טופס', transliteration: 'tofes', english: 'Form' },
    { id: 'gov-submit-where', hebrew: 'איפה מגישים את הטופס?', transliteration: 'eifo magishim et hatofes?', english: 'Where do I submit the form?' },
    { id: 'gov-documents', hebrew: 'איזה מסמכים צריך?', transliteration: 'eize mismachim tzarich?', english: 'Which documents are needed?' },
    { id: 'gov-appointment', hebrew: 'צריך לקבוע תור?', transliteration: 'tzarich likbo\'a tor?', english: 'Do I need an appointment?' },
    { id: 'gov-queue', hebrew: 'תור', transliteration: 'tor', english: 'Queue; appointment' },
  ],
  shopping: [
    { id: 'shop-how-much', hebrew: 'כמה זה עולה?', transliteration: 'kama ze ole?', english: 'How much does this cost?' },
    { id: 'shop-do-you-have', hebrew: 'יש לכם...?', transliteration: 'yesh lachem...?', english: 'Do you have...?' },
    { id: 'shop-pay-card', hebrew: 'אפשר לשלם בכרטיס?', transliteration: 'efshar leshalem bekartis?', english: 'Can I pay by card?' },
    { id: 'shop-receipt', hebrew: 'קבלה', transliteration: 'kabala', english: 'Receipt' },
    { id: 'shop-bag', hebrew: 'שקית', transliteration: 'sakit', english: 'Bag' },
    { id: 'shop-sale', hebrew: 'מבצע', transliteration: 'mivtza', english: 'Special offer; sale' },
    { id: 'shop-too-expensive', hebrew: 'זה יקר מדי', transliteration: 'ze yakar midai', english: 'It\'s too expensive' },
    { id: 'shop-checkout', hebrew: 'איפה הקופה?', transliteration: 'eifo hakupa?', english: 'Where is the checkout?' },
    { id: 'shop-exchange', hebrew: 'אפשר להחליף את זה?', transliteration: 'efshar lehachlif et ze?', english: 'Can I exchange this?' },
  ],
  transport: [
    { id: 'transit-where-stop', hebrew: 'איפה התחנה?', transliteration: 'eifo hatachana?', english: 'Where is the stop?' },
    { id: 'transit-rav-kav', hebrew: 'רב-קו', transliteration: 'rav-kav', english: 'Rav-Kav (transit card)' },
    { id: 'transit-bus-goes', hebrew: 'האוטובוס הזה נוסע ל...?', transliteration: 'ha\'otobus haze nose\'a le...?', english: 'Does this bus go to...?' },
    { id: 'transit-how-long', hebrew: 'כמה זמן הנסיעה?', transliteration: 'kama zman hanesi\'a?', english: 'How long is the ride?' },
    { id: 'transit-train', hebrew: 'רכבת', transliteration: 'rakevet', english: 'Train' },
    { id: 'transit-taxi', hebrew: 'מונית', transliteration: 'monit', english: 'Taxi' },
    { id: 'transit-here-please', hebrew: 'פה, בבקשה', transliteration: 'po, bevakasha', english: 'Here, please' },
    { id: 'transit-right', hebrew: 'ימינה', transliteration: 'yamina', english: 'To the right' },
    { id: 'transit-left', hebrew: 'שמאלה', transliteration: 'smola', english: 'To the left' },
    { id: 'transit-straight', hebrew: 'ישר', transliteration: 'yashar', english: 'Straight ahead' },
  ],
  health: [
    { id: 'health-fund', hebrew: 'קופת חולים', transliteration: 'kupat cholim', english: 'Health fund' },
    { id: 'health-pharmacy', hebrew: 'איפה בית המרקחת?', transliteration: 'eifo beit hamirkachat?', english: 'Where is the pharmacy?' },
    { id: 'health-hurts-here', hebrew: 'כואב לי כאן', transliteration: 'ko\'ev li kan', english: 'It hurts here' },
    { id: 'health-fever', hebrew: 'יש לי חום', transliteration: 'yesh li chom', english: 'I have a fever' },
    { id: 'health-allergy', hebrew: 'יש לי אלרגיה ל...', transliteration: 'yesh li alergia le...', english: 'I\'m allergic to...' },
    { id: 'health-prescription', hebrew: 'מרשם', transliteration: 'mirsham', english: 'Prescription' },
    { id: 'health-medicine', hebrew: 'תרופה', transliteration: 'trufa', english: 'Medicine' },
    { id: 'health-doctor-appointment', hebrew: 'תור לרופא', transliteration: 'tor larofe', english: 'Doctor\'s appointment' },
    { id: 'health-emergency-room', hebrew: 'חדר מיון', transliteration: 'chadar miyun', english: 'Emergency room' },
  ],
  conversation: [
    { id: 'chat-shalom', hebrew: 'שלום', transliteration: 'shalom', english: 'Hello' },
    { id: 'chat-how-going', hebrew: 'מה נשמע?', transliteration: 'ma nishma?', english: 'How\'s it going?' },
    { id: 'chat-good-morning', hebrew: 'בוקר טוב', transliteration: 'boker tov', english: 'Good morning' },
    { id: 'chat-thanks', hebrew: 'תודה רבה', transliteration: 'toda raba', english: 'Thank you very much' },
    { id: 'chat-please', hebrew: 'בבקשה', transliteration: 'bevakasha', english: 'Please; you\'re welcome' },
    { id: 'chat-sorry', hebrew: 'סליחה', transliteration: 'slicha', english: 'Sorry; excuse me' },
    { id: 'chat-nice-to-meet', hebrew: 'נעים מאוד', transliteration: 'na\'im me\'od', english: 'Nice to meet you' },
    { id: 'chat-slower', hebrew: 'אפשר לדבר לאט יותר?', transliteration: 'efshar ledaber le\'at yoter?', english: 'Can you speak more slowly?' },
    { id: 'chat-english', hebrew: 'מדברים פה אנגלית?', transliteration: 'medabrim po anglit?', english: 'Does anyone here speak English?' },
    { id: 'chat-no-problem', hebrew: 'אין בעיה', transliteration: 'ein be\'aya', english: 'No problem' },
    { id: 'chat-shabbat-shalom', hebrew: 'שבת שלום', transliteration: 'shabbat shalom', english: 'Have a peaceful Shabbat' },
  ],
};

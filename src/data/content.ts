// All site copy (Hebrew + English). Source: savethedate-israel.com, translated & adapted.
// Event names are descriptive placeholders (no client names) — rename them freely.

export type Lang = 'he' | 'en'
export type SortMode = 'event' | 'topic' | 'type' | 'color'
type L = { he: string; en: string }

export const contact = {
  phone: '+972545478858',
  phoneLabel: '+972 54-547-8858',
  email: 'Davina@savethedate-israel.com',
  whatsapp: 'https://wa.me/972545478858',
  instagram: 'https://www.instagram.com/savethedatebydavina',
  facebook: 'https://www.facebook.com/SavetheDatebyDavina',
}

export const events: Record<string, L & { note: L }> = {
  autumn: { he: 'חתונת סתיו בפרדס', en: 'An autumn orchard wedding', note: { he: 'חופה של פרחים לבנים בין עצים מוזהבים', en: 'A white floral chuppah among golden trees' } },
  evening: { he: 'חתונת ערב לבנה', en: 'A white evening wedding', note: { he: 'נרות, קשתות ירוקות ולבן על לבן', en: 'Candles, green arches, white on white' } },
  pink: { he: 'בת מצווה בוורוד', en: 'A bat mitzvah in pink', note: { he: 'מזכרות אישיות ופרטים מתוקים', en: 'Personal keepsakes and sweet details' } },
  green: { he: 'בר מצווה בירוק ולבן', en: 'A green & white bar mitzvah', note: { he: 'עיצוב בוטני נקי ושולחנות ארוכים', en: 'Clean botanical design and long tables' } },
  'sea-mitzvah': { he: 'בת מצווה מול הים', en: 'A bat mitzvah by the sea', note: { he: 'סרטים, בלונים ונוף פתוח', en: 'Ribbons, balloons and an open view' } },
  tropical: { he: 'מסיבת חוף טרופית', en: 'A tropical beach party', note: { he: 'סוכות קש, אננסים וצבעים חמים', en: 'Straw huts, pineapples and warm colour' } },
  seaside: { he: 'אירוע מול הים', en: 'A seaside celebration', note: { he: 'תכלת, לבן ומפרשים באופק', en: 'Sky blue, white and sails on the horizon' } },
  birthday: { he: 'יום הולדת 95', en: 'A 95th birthday', note: { he: 'שולחן משפחתי עמוס פרחים', en: 'A family table full of flowers' } },
  henna: { he: 'חינה בירושלים', en: 'A henna in Jerusalem', note: { he: 'מטבח, צבע ומסורת', en: 'Food, colour and tradition' } },
  engagement: { he: 'מסיבת אירוסין', en: 'An engagement party', note: { he: 'קוקטיילים וערב קליל', en: 'Cocktails and an easy evening' } },
  more: { he: 'רגעים נוספים', en: 'More moments', note: { he: 'מתוך עשרות אירועים', en: 'From dozens of events' } },
}

export const topics: Record<string, L> = {
  flowers: { he: 'פרחים', en: 'Flowers' },
  tables: { he: 'עריכת שולחנות', en: 'Tablescapes' },
  ceremony: { he: 'חופה וטקס', en: 'Ceremony' },
  details: { he: 'פרטים קטנים', en: 'Little details' },
  food: { he: 'אוכל ושתייה', en: 'Food & drink' },
  night: { he: 'אור ומוזיקה', en: 'Light & music' },
  outdoor: { he: 'בחוץ', en: 'Outdoors' },
}

export const types: Record<string, L> = {
  wedding: { he: 'חתונות', en: 'Weddings' },
  mitzvah: { he: 'בר ובת מצווה', en: 'Bar & Bat Mitzvah' },
  concept: { he: 'קונספט ושמחות', en: 'Concept & celebrations' },
}

const he = {
  dir: 'rtl' as 'rtl' | 'ltr',
  nav: { story: 'הסיפור', services: 'שירותים', archive: 'הארכיון', contact: 'צרו קשר' },
  loader: 'אוספים רגעים',
  hero: {
    kicker: 'תכנון והפקת אירועים בישראל · מאז 2012',
    line: 'להפוך את החזון שלכם למציאות',
    scroll: 'גללו כדי להיכנס',
  },
  flight: [
    'כל אירוע',
    'הוא עולם שלם',
    'של רגעים קטנים',
    'שמישהו דאג לכל אחד מהם.',
  ],
  about: {
    kicker: 'נעים להכיר',
    name: 'דוינה קניג',
    role: 'מנהלת ומפיקת אירועים',
    quote: 'אני חיה בשביל הרגע שבו חודשים של עבודה מתחברים לאירוע אחד, ייחודי ומרהיב.',
    body: [
      'נולדתי בארה״ב וגדלתי בצרפת. עשר שנים ניהלתי השקעות — ושם למדתי ארגון, דיוק, ניהול תקציבים ומשא ומתן.',
      'ב-2012 הקמתי את Save the Date, ומאז אני מלווה משפחות בישראל ומחו״ל, בעברית, באנגלית ובצרפתית, בתכנון האירועים שעליהם חלמו.',
    ],
    stats: [
      { n: 2012, l: 'שנת הקמה' },
      { n: 14, s: '+', l: 'שנות ניסיון' },
      { n: 3, l: 'שפות' },
    ],
  },
  services: {
    kicker: 'מה אנחנו עושים',
    title: 'שלוש דרכים להגשים חלום',
    items: [
      { n: 'I', name: 'הכל כלול', text: 'ליווי מלא מהפגישה הראשונה: תקציב, מקום, ספקים, חוזים, עיצוב, לוגיסטיקה לאורחים מחו״ל — ונוכחות מלאה ביום עצמו.' },
      { n: 'II', name: 'ביום האירוע', text: 'הכנתם הכל. ביום עצמו אתם רק נהנים — ואנחנו מנהלים את הלו״ז, הספקים והמקום, בלי לשכוח דבר.' },
      { n: 'III', name: 'אירוע קונספט', text: 'יש לכם רעיון, או שאתם מחפשים אחד? נבנה יחד חזון מא׳ ועד ת׳, ונדאג שכל פרט ישתלב בו.' },
    ],
  },
  archive: {
    kicker: 'הארכיון',
    title: 'סדרו את הרגעים כרצונכם',
    sortBy: 'סידור לפי',
    modes: { event: 'אירוע', topic: 'נושא', type: 'סוג', color: 'צבע' },
    hint: 'גררו כדי לטייל · לחצו על תמונה',
    hintColor: 'כל התמונות, לפי גוון',
    photos: 'תמונות',
  },
  contact: {
    kicker: 'בואו נתחיל',
    title: 'ספרו לי על האירוע שלכם',
    name: 'שם', email: 'אימייל', phone: 'טלפון', date: 'תאריך משוער', message: 'כמה מילים על החלום',
    type: 'סוג האירוע',
    types: ['חתונה', 'בר / בת מצווה', 'ברית', 'אירוע קונספט', 'אחר'],
    send: 'שליחה', sending: 'שולח…',
    ok: 'תודה! נחזור אליכם בהקדם.',
    err: 'השליחה לא הצליחה. אפשר לכתוב ישירות במייל או בוואטסאפ.',
    direct: 'או ישירות',
  },
  footer: { rights: 'כל הזכויות שמורות', top: 'חזרה למעלה' },
  lightbox: { close: 'סגירה', prev: 'הקודמת', next: 'הבאה' },
}

const en: typeof he = {
  dir: 'ltr',
  nav: { story: 'Story', services: 'Services', archive: 'Archive', contact: 'Contact' },
  loader: 'Gathering moments',
  hero: {
    kicker: 'Event planning & production in Israel · since 2012',
    line: 'Make your vision a reality',
    scroll: 'Scroll to enter',
  },
  flight: ['Every event', 'is a whole world', 'of small moments', 'and someone took care of each one.'],
  about: {
    kicker: 'Nice to meet you',
    name: 'Davina Konig',
    role: 'Event manager & producer',
    quote: 'I live for the moment when months of work come together in one unique, gorgeous event.',
    body: [
      'Born in the USA and raised in France, I spent ten years as an investment manager — learning organisation, precision, budgeting and negotiation.',
      'In 2012 I founded Save the Date, and ever since I have helped families in Israel and abroad — in English, French and Hebrew — plan the events of their dreams.',
    ],
    stats: [
      { n: 2012, l: 'Founded' },
      { n: 14, s: '+', l: 'Years' },
      { n: 3, l: 'Languages' },
    ],
  },
  services: {
    kicker: 'What we do',
    title: 'Three ways to a dream event',
    items: [
      { n: 'I', name: 'All inclusive', text: 'Full planning from the first meeting: budget, venue, vendors, contracts, design, logistics for overseas guests — and full presence on the day.' },
      { n: 'II', name: 'The day of', text: 'You prepared everything. On the day you simply enjoy — we run the timeline, vendors and venue without forgetting a thing.' },
      { n: 'III', name: 'Concept event', text: 'Have an idea, or looking for one? We build the vision from A to Z and make every detail belong to it.' },
    ],
  },
  archive: {
    kicker: 'The archive',
    title: 'Arrange the moments your way',
    sortBy: 'Arrange by',
    modes: { event: 'Event', topic: 'Topic', type: 'Type', color: 'Colour' },
    hint: 'Drag to wander · tap a photo',
    hintColor: 'Every photo, by hue',
    photos: 'photos',
  },
  contact: {
    kicker: "Let's begin",
    title: 'Tell me about your event',
    name: 'Name', email: 'Email', phone: 'Phone', date: 'Estimated date', message: 'A few words about the dream',
    type: 'Event type',
    types: ['Wedding', 'Bar / Bat Mitzvah', 'Brit Milah', 'Concept event', 'Other'],
    send: 'Send', sending: 'Sending…',
    ok: 'Thank you! We will be in touch soon.',
    err: 'Sending failed. Please write by email or WhatsApp.',
    direct: 'or directly',
  },
  footer: { rights: 'All rights reserved', top: 'Back to top' },
  lightbox: { close: 'Close', prev: 'Previous', next: 'Next' },
}

export const dict = { he, en }
export type Dict = typeof he

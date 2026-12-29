// Ben's gear list for the crew (Dec 29, 2026), in his own words, by topic. The admin adds it to the
// shared list with one tap (SharedList), and can edit it there afterwards. label <= 60 chars, note <= 140.
export const GEAR_INTRO =
  'חברים, מצרף פה רשימת ציוד. תעברו על זה ותראו אם למישהו חסר דברים. כדאי להתחיל לבדוק ולסגור תכף, כל מה שנזמין מעלי לא יגיע בזמן.';

export const GEAR_LIST = [
  {
    name: 'מה להביא מהבית',
    emoji: '🏠',
    items: [
      ['🩲 9-10 זוגות תחתונים'],
      ['🧦 9-10 זוגות גרביים'],
      ['👖 בגדי יציאה', '2 מכנסיים ארוכים ו-5 חולצות יספיקו'],
      ['😴 בגדים לשינה'],
      ['👕 בגדים לא חמים', 'ממליץ להביא גם בגדים לא חמים (במרץ הייתי צריך קצר, לא סגור איך ינואר)'],
      ['🧥 פליז או ז׳קט מחמם'],
      ['🧢 כובע גרב'],
      ['🩴 כפכפים לספא'],
      ['🎒 תיק גב', 'קטן, שיהיה נוח לגלוש'],
      ['🕶️ משקפי שמש'],
      ['🧴 תיק רחצה'],
      ['🩱 בגד ים'],
      ['🔌 מטען'],
      ['🔊 רמקול נייד'],
      ['🔋 סוללה ניידת'],
      ['🛂 דרכון בתוקף'],
      ['🥾 נעליים נוחות להליכה בשלג'],
    ],
  },
  {
    name: 'מה לקנות במיוחד',
    emoji: '🛒',
    items: [
      ['🦵 מכנסיים תרמיים 3/2'],
      ['👕 6 חולצות תרמיות'],
      ['🧦 6 זוגות גרבי סקי תרמיות'],
      ['🧤 כפפות לערב', 'למי שצריך'],
      ['🧣 באף לחימום הצוואר', 'מעלי אקספרס'],
      ['🧴 קרם הגנה לפנים'],
      ['💄 שפתון'],
      ['🥽 משקף', 'אפשר גם מעלי אקספרס'],
      ['🧤 כפפות + מגן לשורש כף היד', 'אפשר גם מעלי אקספרס'],
      ['🍶 פלאסק', 'מעלי אקספרס'],
    ],
  },
  {
    name: 'מה לשכור/לקנות/ללוות בארץ',
    emoji: '🇮🇱',
    items: [['🎿 חליפת סקי', 'מכנסיים ומעיל']],
  },
  {
    name: 'מה לשכור באתר',
    emoji: '⛷️',
    items: [
      ['🥾 נעלי סקי / נעלי סנובורד'],
      ['🏂 מגלשי סקי ומקלות / סנובורד'],
      ['⛑️ קסדה'],
      ['🥽 משקף', 'למי שלא קנה'],
    ],
  },
  {
    name: 'לא לשכוח',
    emoji: '⚠️',
    items: [['🛂 דרכון'], ['💶 כסף'], ['🩺 ביטוח'], ['💨 פקל נרגילה', 'שחף/אלחנן']],
  },
];

// What to add to the list as it stands: new groups whole, and for a group that already exists (same name)
// only the items it doesn't have yet. Running it twice adds nothing.
export function gearToAdd(groups, list = GEAR_LIST) {
  return list
    .map((g) => {
      const existing = groups.find((x) => x.name.trim() === g.name);
      const have = new Set(Object.values(existing?.items ?? {}).map((i) => i.label));
      return { ...g, groupId: existing?.id ?? null, items: g.items.filter(([label]) => !have.has(label)) };
    })
    .filter((g) => g.items.length);
}

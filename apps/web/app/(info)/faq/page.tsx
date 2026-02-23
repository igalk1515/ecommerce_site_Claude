import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'שאלות נפוצות',
  description: 'תשובות לשאלות הנפוצות ביותר בזול ספורט',
};

const faqs = [
  { q: 'כמה זמן לוקח המשלוח?', a: 'משלוח רגיל: 3-5 ימי עסקים. משלוח מהיר: 1-2 ימי עסקים. איסוף עצמי זמין בשעות הפתיחה.' },
  { q: 'האם ניתן להחזיר מוצר?', a: 'כן! ניתן להחזיר מוצרים תוך 30 יום מהרכישה, כל עוד הם חדשים ועם תוויות מקוריות. ראה מדיניות החזרות מלאה בדף "משלוחים והחזרות".' },
  { q: 'האם המוצרים שלכם מקוריים?', a: 'כן בהחלט. אנחנו עובדים ישירות עם מפיצים מורשים בישראל ומבטיחים אחריות מלאה על כל מוצר.' },
  { q: 'אילו שיטות תשלום מתקבלות?', a: 'אנחנו מקבלים תשלום בכרטיס אשראי/ביט/פייפאל דרך Stripe (תשלום מאובטח). לא מקבלים מזומן באונליין.' },
  { q: 'האם ניתן לקנות בסניף הפיזי?', a: 'כן! הסניף שלנו ממוקם ברחוב הספורט 1, תל אביב. ראה שעות פתיחה בדף "צור קשר".' },
  { q: 'המוצר שרציתי אזל — מה עושים?', a: 'ניתן לפנות אלינו בוואטסאפ ואנחנו נעדכן אתכם ברגע שהמוצר יחזור למלאי.' },
  { q: 'האם קיים שירות עיצוב/הדפסה?', a: 'כרגע לא, אנחנו מוכרים מוצרים מוכנים בלבד. אנחנו שוקלים להוסיף שירות זה בעתיד.' },
  { q: 'האם יש מועדון לקוחות?', a: 'אנחנו עובדים על מועדון לקוחות עם הטבות מיוחדות. הירשמו לניוזלטר שלנו כדי לקבל עדכון ראשונים.' },
];

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-black mb-8">שאלות נפוצות</h1>

      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <details
            key={i}
            className="group rounded-xl border bg-white p-6 cursor-pointer"
          >
            <summary className="flex items-center justify-between font-semibold text-lg list-none">
              {faq.q}
              <span className="mr-4 flex-shrink-0 text-primary group-open:rotate-45 transition-transform duration-200">
                +
              </span>
            </summary>
            <p className="mt-4 text-muted-foreground leading-relaxed">{faq.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 rounded-xl bg-blue-50 p-6 text-center">
        <p className="text-blue-900 font-semibold mb-2">לא מצאת תשובה?</p>
        <p className="text-blue-700 text-sm mb-4">צוות שירות הלקוחות שלנו כאן לעזור!</p>
        <a
          href="/contact"
          className="inline-block rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
        >
          צור קשר
        </a>
      </div>
    </div>
  );
}

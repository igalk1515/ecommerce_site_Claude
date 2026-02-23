import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'אודותינו',
  description: 'ברוכים הבאים לזול ספורט — חנות הספורט שלכם בישראל',
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-black mb-8">אודות זול ספורט</h1>

      <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">הסיפור שלנו</h2>
          <p className="leading-relaxed">
            זול ספורט נוסדה מתוך אהבה אמיתית לספורט ולאורח חיים פעיל.
            החנות שלנו מציעה את המותגים המובילים בעולם הספורט —
            Adidas, Nike, Puma, Under Armour, New Balance ועוד —
            במחירים המשתלמים ביותר בישראל.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">המשימה שלנו</h2>
          <p className="leading-relaxed">
            אנחנו מאמינים שלכל אחד מגיע ציוד ספורט איכותי, ללא קשר לתקציב.
            לכן אנחנו עובדים ישירות עם הספקים ומייבאים מהיצרן,
            כדי להעביר לכם את החיסכון.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">מה אנחנו מציעים?</h2>
          <ul className="list-disc list-inside space-y-2 leading-relaxed">
            <li>מעל 500 מוצרים בקטגוריות שונות</li>
            <li>מותגי ספורט מובילים בעולם</li>
            <li>מגוון רחב של מידות וצבעים</li>
            <li>שירות לקוחות אישי ומקצועי</li>
            <li>משלוח מהיר לכל הארץ</li>
            <li>מדיניות החזרות נוחה עד 30 יום</li>
          </ul>
        </section>

        <section className="rounded-xl bg-blue-50 p-6">
          <h2 className="text-xl font-bold text-blue-900 mb-3">צור קשר</h2>
          <p className="text-blue-800">
            יש לך שאלות? אנחנו כאן בשבילך!<br />
            WhatsApp: 050-123-4567<br />
            אימייל: hello@zolsport.co.il<br />
            שעות פתיחה: ראשון-חמישי 9:00-20:00, שישי 9:00-14:00
          </p>
        </section>
      </div>
    </div>
  );
}

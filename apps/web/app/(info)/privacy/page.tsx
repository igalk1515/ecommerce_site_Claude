import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'מדיניות פרטיות',
  description: 'מדיניות הפרטיות של זול ספורט',
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-black mb-2">מדיניות פרטיות</h1>
      <p className="text-sm text-muted-foreground mb-8">עדכון אחרון: {new Date().toLocaleDateString('he-IL')}</p>

      <div className="space-y-6 text-muted-foreground leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">1. איסוף מידע</h2>
          <p>
            זול ספורט אוספת מידע שאתה מספק ישירות, כגון שם, כתובת אימייל, מספר טלפון וכתובת משלוח
            בעת ביצוע הזמנה. אנחנו גם אוספים מידע טכני (כתובת IP, סוג דפדפן) לצרכים אנליטיים.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">2. שימוש במידע</h2>
          <p>המידע שנאסף משמש ל:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>עיבוד הזמנות ומשלוחים</li>
            <li>שירות לקוחות ותמיכה</li>
            <li>שיפור השירותים שלנו</li>
            <li>שליחת עדכונים רלוונטיים (בהסכמתך בלבד)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">3. שמירת מידע</h2>
          <p>
            המידע שלך מאוחסן בשרתים מאובטחים עם הצפנה SSL.
            לא נמכור, נשכיר או נשתף את המידע האישי שלך עם צדדים שלישיים ללא הסכמתך,
            פרט לנדרש לצורך ביצוע ההזמנה (למשל: חברת שליחויות).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">4. עוגיות (Cookies)</h2>
          <p>
            האתר משתמש בעוגיות לשיפור חוויית המשתמש ולמטרות אנליטיות.
            ניתן לנהל את העוגיות דרך הגדרות הדפדפן שלך.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">5. זכויותיך</h2>
          <p>
            יש לך זכות לעיין במידע שנאסף עליך, לתקנו, או לבקש מחיקתו.
            לפנות אלינו: <a href="mailto:privacy@zolsport.co.il" className="text-primary hover:underline">privacy@zolsport.co.il</a>
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-foreground mb-3">6. שינויים במדיניות</h2>
          <p>
            אנחנו עשויים לעדכן מדיניות זו מפעם לפעם. עדכונים משמעותיים יפורסמו באתר
            ויישלחו למנויים שלנו.
          </p>
        </section>
      </div>
    </div>
  );
}

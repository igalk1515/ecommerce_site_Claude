import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'משלוחים והחזרות',
  description: 'מדיניות המשלוחים וההחזרות של זול ספורט',
};

export default function ShippingReturnsPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-black mb-8">משלוחים והחזרות</h1>

      <div className="space-y-8 text-muted-foreground">
        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">🚚 מדיניות משלוח</h2>
          <div className="space-y-3 leading-relaxed">
            <p>אנחנו שולחים לכל הארץ דרך שירותי שליחויות מובילים.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border px-4 py-2 text-right font-semibold">סוג משלוח</th>
                    <th className="border px-4 py-2 text-right font-semibold">זמן אספקה</th>
                    <th className="border px-4 py-2 text-right font-semibold">עלות</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border px-4 py-2">משלוח רגיל</td>
                    <td className="border px-4 py-2">3-5 ימי עסקים</td>
                    <td className="border px-4 py-2">₪29</td>
                  </tr>
                  <tr>
                    <td className="border px-4 py-2">משלוח מהיר</td>
                    <td className="border px-4 py-2">1-2 ימי עסקים</td>
                    <td className="border px-4 py-2">₪49</td>
                  </tr>
                  <tr>
                    <td className="border px-4 py-2">איסוף עצמי מהסניף</td>
                    <td className="border px-4 py-2">מיידי בשעות הפתיחה</td>
                    <td className="border px-4 py-2 font-bold text-green-600">חינם</td>
                  </tr>
                  <tr className="bg-green-50">
                    <td className="border px-4 py-2 font-semibold text-foreground">משלוח חינם</td>
                    <td className="border px-4 py-2">3-5 ימי עסקים</td>
                    <td className="border px-4 py-2 font-bold text-green-600">חינם בהזמנות מעל ₪300</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              <strong>שימו לב:</strong> זמני המשלוח הינם הערכה ועשויים להשתנות בתקופות עמוסות (חגים, מבצעים גדולים).
            </p>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">🔄 מדיניות החזרות</h2>
          <div className="space-y-3 leading-relaxed">
            <p>שביעות רצונכם חשובה לנו. אנחנו מציעים מדיניות החזרות נוחה וגמישה:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>ניתן להחזיר מוצרים תוך <strong>30 יום</strong> מתאריך הרכישה</li>
              <li>המוצר חייב להיות <strong>חדש ולא בשימוש</strong>, עם תוויות מקוריות</li>
              <li>ההחזרה תתבצע לאחר בדיקת המוצר</li>
              <li>הכסף יוחזר לאמצעי התשלום המקורי תוך 5-7 ימי עסקים</li>
            </ul>
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4 text-sm text-yellow-800">
              <strong>לא ניתן להחזיר:</strong> פריטי לבן (גרבים, תחתונים), מוצרים שנפגמו עקב שימוש לא תקין.
            </div>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">📋 תהליך ההחזרה</h2>
          <ol className="list-decimal list-inside space-y-2 leading-relaxed">
            <li>פנה אלינו בוואטסאפ או באימייל עם מספר ההזמנה</li>
            <li>קבל אישור להחזרה ותווית משלוח</li>
            <li>שלח את המוצר בחזרה (הלקוח נושא בעלות המשלוח חזרה)</li>
            <li>לאחר קבלה ובדיקה — הכסף יוחזר תוך 5-7 ימי עסקים</li>
          </ol>
        </section>
      </div>
    </div>
  );
}

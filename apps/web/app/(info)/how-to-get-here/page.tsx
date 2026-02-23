import type { Metadata } from 'next';
import { MapPin, Clock, Car, Bus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'איך להגיע',
  description: 'כתובת הסניף של זול ספורט ושעות הפתיחה',
};

export default function HowToGetHerePage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-black mb-8">איך להגיע</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Map */}
        <div className="rounded-2xl overflow-hidden border shadow-sm">
          {/* Embedded Google Maps iframe (placeholder with Tel Aviv center) */}
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d27081.835880693403!2d34.77357!3d32.08088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151d4ca6193b7c1f%3A0xc1fb72a2c0963f90!2sTel%20Aviv-Yafo!5e0!3m2!1siw!2sil!4v1700000000000!5m2!1siw!2sil"
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="מיקום הסניף על המפה"
            aria-label="מפת גוגל עם מיקום החנות"
          />
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="text-xl font-bold">פרטי המיקום</h2>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">כתובת</p>
                <p className="text-muted-foreground">רחוב הספורט 1, תל אביב</p>
                <a
                  href="https://maps.google.com/?q=Tel+Aviv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline mt-1 inline-block"
                >
                  פתח ב-Google Maps
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">שעות פתיחה</p>
                <div className="text-muted-foreground text-sm space-y-1 mt-1">
                  <div className="flex justify-between gap-8">
                    <span>ראשון–חמישי:</span>
                    <span>09:00–20:00</span>
                  </div>
                  <div className="flex justify-between gap-8">
                    <span>שישי:</span>
                    <span>09:00–14:00</span>
                  </div>
                  <div className="flex justify-between gap-8">
                    <span>שבת:</span>
                    <span>סגור</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="text-xl font-bold">הגעה לסניף</h2>

            <div className="flex items-start gap-3">
              <Car className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">ברכב</p>
                <p className="text-sm text-muted-foreground">
                  חניה ציבורית זמינה בסמוך. ניתן להגיע דרך כביש אילון.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Bus className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">בתחבורה ציבורית</p>
                <p className="text-sm text-muted-foreground">
                  קווי אוטובוס: 89, 111, 182<br />
                  תחנת רכבת: תל אביב מרכז (10 דקות הליכה)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

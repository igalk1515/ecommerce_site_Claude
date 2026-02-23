import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'צור קשר',
  description: 'צרו קשר עם צוות זול ספורט — כאן בשבילכם',
};

export default function ContactPage() {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '972501234567';
  const waHref = `https://wa.me/${phone}?text=${encodeURIComponent('שלום, אשמח לקבל עזרה')}`;

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-black mb-8">צור קשר</h1>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
              <Phone className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold">טלפון / WhatsApp</p>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                050-123-4567
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
              <Mail className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold">אימייל</p>
              <a href="mailto:hello@zolsport.co.il" className="text-primary hover:underline">
                hello@zolsport.co.il
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold">כתובת הסניף</p>
              <p className="text-muted-foreground">רחוב הספורט 1, תל אביב</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold">שעות פתיחה</p>
              <p className="text-muted-foreground text-sm">ראשון—חמישי: 09:00–20:00</p>
              <p className="text-muted-foreground text-sm">שישי: 09:00–14:00</p>
              <p className="text-muted-foreground text-sm">שבת: סגור</p>
            </div>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white hover:bg-[#1da851] transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            דברו איתנו בוואטסאפ
          </a>
        </div>

        <div className="rounded-xl bg-gray-50 p-6 text-center text-muted-foreground">
          <MapPin className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <p className="font-medium">מפה מלאה</p>
          <p className="text-sm mt-1">בקרו בדף "איך להגיע" שלנו</p>
          <a href="/how-to-get-here" className="mt-3 inline-block text-primary text-sm hover:underline">
            לחצו כאן לניווט
          </a>
        </div>
      </div>
    </div>
  );
}

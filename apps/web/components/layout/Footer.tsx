import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-gray-50 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="text-xl font-black text-primary">
              ⚡ זול ספורט
            </Link>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              ציוד ספורט איכותי במחירים שלא תמצאו בשום מקום אחר.
              המותגים המובילים, בסניפנו ובאונליין.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-700">
              קנייה
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-primary transition-colors">כל המוצרים</Link></li>
              <li><Link href="/products?category=bnei-gvarim" className="hover:text-primary transition-colors">גברים</Link></li>
              <li><Link href="/products?category=nashim" className="hover:text-primary transition-colors">נשים</Link></li>
              <li><Link href="/products?category=yeladim" className="hover:text-primary transition-colors">ילדים</Link></li>
              <li><Link href="/products?category=naalayim" className="hover:text-primary transition-colors">נעליים</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-700">
              מידע
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">אודותינו</Link></li>
              <li><Link href="/shipping-returns" className="hover:text-primary transition-colors">משלוחים והחזרות</Link></li>
              <li><Link href="/faq" className="hover:text-primary transition-colors">שאלות נפוצות</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">מדיניות פרטיות</Link></li>
              <li><Link href="/how-to-get-here" className="hover:text-primary transition-colors">איך להגיע</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-700">
              צור קשר
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-primary transition-colors">פנה אלינו</Link></li>
              <li>
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '972501234567'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              <li className="mt-4 text-xs">
                <p>שעות פתיחה:</p>
                <p>א׳-ה׳: 09:00–20:00</p>
                <p>ו׳: 09:00–14:00</p>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} זול ספורט. כל הזכויות שמורות.</p>
          <p>פותח בישראל 🇮🇱</p>
        </div>
      </div>
    </footer>
  );
}

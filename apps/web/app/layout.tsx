import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MiniCart } from '@/components/cart/MiniCart';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zolsport.co.il';
const SITE_NAME = 'זול ספורט';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} - ציוד ספורט במחירים הטובים`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'חנות ציוד ספורט מקוונת עם מותגים מובילים: Adidas, Nike, Puma, Under Armour ועוד. משלוח מהיר לכל הארץ!',
  keywords: ['ספורט', 'נעליים', 'בגדי ספורט', 'adidas', 'nike', 'puma'],
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} - ציוד ספורט במחירים הטובים`,
    description: 'חנות ציוד ספורט מקוונת עם מותגים מובילים',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Assistant:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        {/* GA4 Analytics — only if NEXT_PUBLIC_GA4_ID is set */}
        {GA4_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
              strategy="afterInteractive"
            />
            <Script id="gtag-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA4_ID}');
              `}
            </Script>
          </>
        )}

        {/* Header is always rendered (with cart badge) */}
        <Header />

        {/* Mini-cart Sheet (rendered once at root, accessible from any page) */}
        <MiniCart />

        {/* Main content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <Footer />

        {/* Floating WhatsApp button */}
        <WhatsAppButton />
      </body>
    </html>
  );
}

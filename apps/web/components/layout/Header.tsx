'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Search } from 'lucide-react';
import { CartBadge } from '@/components/cart/CartBadge';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/products', label: 'חנות' },
  { href: '/products?category=bnei-gvarim', label: 'גברים' },
  { href: '/products?category=nashim', label: 'נשים' },
  { href: '/products?category=yeladim', label: 'ילדים' },
  { href: '/products?category=naalayim', label: 'נעליים' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex-shrink-0 text-xl font-black tracking-tight text-primary hover:text-primary/80 transition-colors"
            aria-label="זול ספורט - עמוד הבית"
          >
            ⚡ זול ספורט
          </Link>

          {/* Desktop Nav */}
          <nav
            className="hidden md:flex items-center gap-6"
            aria-label="ניווט ראשי"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary',
                  pathname === link.href
                    ? 'text-primary font-semibold'
                    : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <Link
              href="/products"
              className="rounded-full p-2 hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="חיפוש מוצרים"
            >
              <Search className="h-5 w-5" />
            </Link>

            {/* Cart badge — ALWAYS visible on ALL pages */}
            <CartBadge />

            {/* Mobile menu button */}
            <button
              className="rounded-full p-2 hover:bg-accent transition-colors md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'סגור תפריט' : 'פתח תפריט'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <nav
            id="mobile-menu"
            className="border-t py-4 md:hidden"
            aria-label="ניווט נייד"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent',
                    pathname === link.href
                      ? 'bg-accent text-primary font-semibold'
                      : 'text-muted-foreground'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent transition-colors"
              >
                אודות
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent transition-colors"
              >
                צור קשר
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

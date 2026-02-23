'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Star,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'לוח בקרה', exact: true },
  { href: '/admin/products', icon: Package, label: 'מוצרים' },
  { href: '/admin/orders', icon: ShoppingBag, label: 'הזמנות' },
  { href: '/admin/categories', icon: Tag, label: 'קטגוריות' },
  { href: '/admin/brands', icon: Star, label: 'מותגים' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage) {
      api.getMe()
        .then((res) => setUser(res.data))
        .catch(() => router.push('/admin/login'));
    }
  }, [isLoginPage, router]);

  const handleLogout = async () => {
    await api.adminLogout().catch(console.error);
    router.push('/admin/login');
  };

  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50" dir="rtl">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 right-0 z-30 flex h-full w-64 flex-col bg-blue-900 text-white transition-transform duration-300 lg:sticky lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
        aria-label="ניווט ממשק ניהול"
      >
        <div className="flex items-center justify-between p-6 border-b border-blue-800">
          <Link href="/admin" className="text-xl font-black">⚡ זול ספורט</Link>
          <button
            className="lg:hidden text-white/70 hover:text-white"
            onClick={() => setSidebarOpen(false)}
            aria-label="סגור תפריט"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label="תפריט ניהול">
          {navItems.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'text-blue-200 hover:bg-white/10 hover:text-white'
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-800">
          {user && (
            <div className="mb-3 px-3 py-2 text-sm text-blue-200">
              <p className="font-medium text-white">{user.name}</p>
              <p className="text-xs truncate">{user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="h-5 w-5" />
            יציאה
          </button>
          <Link
            href="/"
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            ← צפה בחנות
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-white px-6 shadow-sm">
          <button
            className="lg:hidden rounded-md p-2 hover:bg-accent"
            onClick={() => setSidebarOpen(true)}
            aria-label="פתח תפריט"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold flex-1">
            {navItems.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)))?.label ?? 'ממשק ניהול'}
          </h1>
        </header>

        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

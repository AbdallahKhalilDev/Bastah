'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleUserRound, Headphones, House, Menu, Package, ReceiptText, Store, Tags, X } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function MobileNavigation({ lang }: { lang: string }) {
  const ar = lang === 'ar';
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const role = useAuthStore(s => s.user?.role);
  const account = role === 'admin' ? 'admin/dashboard' : role === 'seller' ? 'seller/profile' : role ? 'profile' : 'auth';
  const orders = role === 'admin' ? 'admin/dashboard?section=orders' : role === 'seller' ? 'seller/orders' : 'orders';
  const links = [
    ['', ar ? 'الرئيسية' : 'Home', House],
    ['products', ar ? 'المنتجات' : 'Products', Package],
    ['shops', ar ? 'المتاجر' : 'Shops', Store],
    ['offers', ar ? 'العروض' : 'Offers', Tags],
    [account, ar ? 'حسابي' : 'Account', CircleUserRound],
    [orders, role && role !== 'customer' ? (ar ? 'الطلبات' : 'Orders') : (ar ? 'طلباتي' : 'My orders'), ReceiptText],
    ['support', ar ? 'الدعم' : 'Support', Headphones],
  ] as const;

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return <>
    <button type="button" aria-label={ar ? 'فتح القائمة' : 'Open menu'} aria-controls="market-menu"
      aria-expanded={open} aria-haspopup="dialog" className="grid size-12 shrink-0 place-items-center rounded-xl border border-slate-200 text-primary hover:bg-slate-50"
      onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
      <Menu aria-hidden="true"/>
    </button>
    <dialog id="market-menu" ref={dialog} aria-labelledby="market-menu-title" onClose={() => setOpen(false)}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      className="fixed inset-y-0 start-0 m-0 h-dvh max-h-dvh w-80 max-w-[86vw] overscroll-contain bg-white text-primary shadow-xl backdrop:bg-slate-950/45">
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3">
          <h2 id="market-menu-title" className="text-xl font-extrabold">{ar ? 'القائمة' : 'Menu'}</h2>
          <button type="button" aria-label={ar ? 'إغلاق القائمة' : 'Close menu'} onClick={() => dialog.current?.close()}
            className="grid size-11 place-items-center rounded-xl bg-slate-50 hover:bg-slate-100"><X size={21}/></button>
        </div>
        <nav aria-label={ar ? 'التنقل الرئيسي' : 'Main navigation'} className="space-y-1 p-3">
          {links.map(([path, label, Icon]) => {
            const href = '/' + lang + (path ? '/' + path : '');
            const active = pathname === href || (path && pathname.startsWith(href + '/'));
            return <Link key={path} href={href} onClick={() => dialog.current?.close()} aria-current={active ? 'page' : undefined}
              className={'flex min-h-12 items-center gap-3 rounded-xl px-4 font-bold transition-colors ' + (active ? 'bg-primary text-white' : 'hover:bg-slate-50')}>
              <Icon aria-hidden="true" size={19} className={active ? 'text-amber-300' : 'text-slate-500'}/>{label}
            </Link>;
          })}
        </nav>
        {!role && <div className="mt-auto p-4">
          <Link href={'/' + lang + '/seller/login'} onClick={() => dialog.current?.close()}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold hover:bg-slate-50">
            <Store size={18}/>{ar ? 'دخول التاجر' : 'Seller sign-in'}
          </Link>
        </div>}
      </div>
    </dialog>
  </>;
}

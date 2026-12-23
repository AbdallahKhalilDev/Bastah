'use client';

import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import type { Dictionary } from '@/types/dictionary';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingButton from './FloatingButton';

export default function MarketplaceFrame({ lang, dict, children }: {
  lang: string; dict: Dictionary; children: ReactNode;
}) {
  const path = usePathname();
  const loadUser = useAuthStore(state => state.loadUser);
  useEffect(() => { void loadUser(); }, [loadUser]);

  if (path.startsWith('/' + lang + '/admin/')) {
    return <main className="flex-1 bg-[#f4f7fb]">{children}</main>;
  }
  return <>
    <Navbar dict={dict} lang={lang} />
    <main className="marketplace-background flex-1">{children}</main>
    <Footer dict={dict} lang={lang} />
    <FloatingButton dict={dict} lang={lang} />
  </>;
}

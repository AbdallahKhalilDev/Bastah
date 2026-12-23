import type { Dictionary } from '@/types/dictionary';
import { Banknote, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function Footer({ dict, lang = 'ar' }: { dict: Dictionary; lang?: string }) {
  const ar = lang === 'ar';
  const { description, quickLinks, legal, copyright } = dict.footer;
  const groups = [
    { title: quickLinks.title, links: [
      ['support', quickLinks.about],
      ['support?tab=contact', quickLinks.contact],
      ['shops', quickLinks.stores],
      ['offers', quickLinks.offers],
    ] },
    { title: ar ? 'الدعم والسياسات' : 'Help & policies', links: [
      ['support?tab=policies#privacy', legal.privacy],
      ['support?tab=policies#terms', legal.terms],
      ['support', legal.help],
      ['support?tab=faq', legal.faq],
    ] },
  ];

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white text-primary">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 py-7 sm:gap-8 md:grid-cols-[1.6fr_1fr_1fr] md:py-10">
          <div className="col-span-full md:col-span-1">
            <Link href={'/' + lang} className="inline-flex items-center gap-2 text-2xl font-extrabold">
              <ShoppingBag className="size-6 text-green-600" aria-hidden="true"/>
              {ar ? 'بسطة' : 'Bastah'}
            </Link>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">{description}</p>
            <p className="mt-4 flex items-center gap-2 text-sm font-medium">
              <Banknote size={19} className="shrink-0 text-green-700" aria-hidden="true"/>
              {ar ? 'الدفع نقدًا عند الاستلام' : 'Cash on delivery only'}
            </p>
          </div>
          {groups.map(({title, links}) => (
            <section key={title}>
              <h3 className="mb-2 flex min-h-10 items-center text-sm font-extrabold sm:text-base">{title}</h3>
              <ul className="text-sm text-slate-600">
                {links.map(([path, label]) => <li key={path}>
                  <Link href={'/' + lang + '/' + path} className="inline-flex min-h-10 items-center py-1 hover:text-primary hover:underline">{label}</Link>
                </li>)}
              </ul>
            </section>
          ))}
        </div>
        <p className="flex min-h-24 items-center border-t border-slate-200 pe-20 text-xs leading-5 text-slate-500 sm:text-sm">{copyright}</p>
      </div>
    </footer>
  );
}

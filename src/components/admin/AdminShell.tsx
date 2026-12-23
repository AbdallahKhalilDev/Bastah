'use client';

import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import {
  LayoutDashboard, ChartColumn, Users, Store, Package, Layers, Boxes, MapPin,
  Star, ShoppingBag, TicketPercent, Megaphone, ShieldCheck, LogOut, Menu,
  Languages, X, ExternalLink, ClipboardList,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

const sections = {
  stats: ['نظرة عامة','Overview', LayoutDashboard],
  reports: ['التقرير المالي','Financial report', ChartColumn],
  orders: ['الطلبات','Orders', ClipboardList],
  users: ['الحسابات','Accounts', Users],
  shops: ['المتاجر','Shops', Store],
  products: ['المنتجات','Products', Package],
  listings: ['الأسعار والمخزون','Price & stock', Boxes],
  categories: ['الفئات','Categories', Layers],
  areas: ['مناطق التوصيل','Delivery areas', MapPin],
  reviews: ['التقييمات','Reviews', Star],
  offers: ['الحملات','Promotions', TicketPercent],
  announcements: ['إرسال إعلان','Announcements', Megaphone],
  security: ['أمان الحساب','Account security', ShieldCheck],
} as const;

export type Section = keyof typeof sections;
export function getSection(value?:string): Section {
  return value && Object.hasOwn(sections,value) ? value as Section : 'stats';
}
const groups: [string,string,Section[]][] = [
  ['الرئيسية','Dashboard',['stats','orders','reports']],
  ['إدارة المنصة','Marketplace',['users','shops','products','listings','categories','areas']],
  ['التواصل','Engagement',['reviews','offers','announcements']],
  ['الإعدادات','Settings',['security']],
];

export default function AdminShell({lang,section,children}:{
  lang:string; section:Section; children:ReactNode;
}) {
  const ar=lang==='ar', i=ar?0:1;
  const drawer=useRef<HTMLDialogElement>(null);
  const { user, logout }=useAuthStore();
  const menu=<div className="flex min-h-full flex-col bg-[#132f52] px-4 py-5 text-white">
    <div className="flex items-center gap-2 px-3 pb-4">
      <ShoppingBag className="text-amber-300"/>
      <span className="text-2xl font-extrabold">{ar?'بسطة':'Bastah'}</span>
      <span className="rounded-md bg-white/10 px-2 py-1 text-xs text-blue-100">{ar?'الإدارة':'Admin'}</span>
      <button aria-label={ar?'إغلاق':'Close'} className="ms-auto p-1 lg:hidden" onClick={()=>drawer.current?.close()}><X size={20}/></button>
    </div>
    <nav className="flex-1" aria-label={ar?'أقسام الإدارة':'Admin sections'}>
      {groups.map(([arabic,english,ids])=><div key={english} className="mb-3">
        <p className="px-3 py-2 text-xs font-semibold text-[#a0bad8]">{ar?arabic:english}</p>
        {ids.map(id=>{
          const Icon=sections[id][2],active=id===section;
          return <Link key={id} href={'/'+lang+'/admin/dashboard?section='+id} prefetch={false}
            onClick={()=>{drawer.current?.close(); window.scrollTo(0,0);}}
            aria-current={active?'page':undefined}
            className={'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors '+(active?'bg-[#29517e] text-white':'text-blue-50 hover:bg-white/10')}>
            <Icon size={18} className={active?'text-amber-300':'text-blue-200'}/>{sections[id][i]}
            {active&&<span className="ms-auto size-1.5 rounded-full bg-amber-300"/>}
          </Link>;
        })}
      </div>)}
    </nav>
    <button onClick={()=>{logout();window.location.replace('/'+lang+'/auth?mode=login');}} className="flex items-center gap-3 border-t border-white/15 px-3 pt-4 text-sm hover:text-amber-200"><LogOut size={18}/>{ar?'تسجيل الخروج':'Sign out'}</button>
  </div>;

  return <div className="min-h-dvh text-primary tabular-nums lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
    <aside className="sticky top-0 hidden h-dvh overflow-y-auto lg:block">{menu}</aside>
    <dialog ref={drawer} className="fixed inset-y-0 start-0 m-0 h-dvh max-h-dvh w-72 bg-[#132f52] backdrop:bg-slate-950/45"
      aria-label={ar?'قائمة الإدارة':'Admin menu'} onClick={e=>{if(e.target===e.currentTarget)drawer.current?.close();}}>{menu}</dialog>
    <div>
      <header className="flex min-h-17 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:gap-5 sm:px-8">
        <button className="p-1 lg:hidden" aria-label={ar?'فتح القائمة':'Open menu'} onClick={()=>drawer.current?.showModal()}><Menu/></button>
        <h1 className="text-lg font-extrabold sm:text-xl">{sections[section][i]}</h1>
        <Link href={'/'+lang} aria-label={ar?'زيارة المتجر':'View marketplace'} className="ms-auto flex items-center gap-2 text-sm hover:underline"><ExternalLink size={17}/><span className="hidden sm:inline">{ar?'زيارة المتجر':'View marketplace'}</span></Link>
        <Link href={'/'+(ar?'en':'ar')+'/admin/dashboard?section='+section} aria-label={ar?'English':'العربية'} className="flex items-center gap-2 text-sm hover:underline"><Languages size={19}/><span className="hidden md:inline">{ar?'English':'العربية'}</span></Link>
        <div className="flex items-center gap-2 border-s border-slate-200 ps-3 sm:ps-5">
          <span className="grid size-9 place-items-center rounded-full bg-blue-100 font-bold">{user?.name?.slice(0,1).toUpperCase()||'A'}</span>
          <div className="hidden md:block"><p className="max-w-44 truncate text-sm font-bold">{user?.name}</p><p className="text-xs text-slate-500">{ar?'مدير المنصة':'Administrator'}</p></div>
        </div>
      </header>
      <div className="mx-auto max-w-[1500px] space-y-5 p-4 sm:p-6 xl:p-8">{children}</div>
    </div>
  </div>;
}

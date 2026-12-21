import type { Shop } from '@/types';
import type { Dictionary } from '@/types/dictionary';
import { productImageSrc } from '@/lib/product-images';
import { ArrowRight, BadgeCheck, MapPin, Star, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function ShopCard({shop, dict, lang}: {shop: Shop; dict: Dictionary; lang: string}) {
  const ar = lang === 'ar';
  const category = typeof shop.category === 'object' && shop.category;
  return (
    <article className="h-full">
      <Link href={`/${lang}/shops/${shop._id}`} className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white text-primary shadow-sm transition duration-300 hover:border-blue-200 hover:shadow-lg motion-safe:hover:-translate-y-1">
        <div className="relative flex h-24 items-start justify-end bg-linear-to-br from-[#102d52] via-[#174b83] to-[#3688bf] p-4">
          <svg aria-hidden="true" viewBox="0 0 440 96" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full ltr:-scale-x-100">
            <path d="M0 68C125 112 220 4 330 32S411 76 440 68V96H0Z" fill="#93ceff" fillOpacity=".15"/>
            <path d="M0 88C122 20 191 121 315 60S409 14 440 8V96H0Z" fill="#d9efff" fillOpacity=".13"/>
            <path d="M0 78C140 24 215 115 338 47Q399 12 440 20" fill="none" stroke="#d9efff" strokeOpacity=".36"/>
          </svg>
          <span className="relative flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold">
            <Star size={14} className="fill-amber-400 text-amber-500" aria-hidden/>
            {shop.ratingCount ? <bdi>{shop.ratingAvg?.toFixed(1)} ({shop.ratingCount})</bdi> : (ar ? 'لم يُقيّم بعد' : 'Not yet rated')}
          </span>
          <span className="absolute start-5 -bottom-6 grid size-20 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-slate-50 text-3xl font-extrabold shadow-md" aria-hidden>
            {shop.logoUrl ? <Image unoptimized src={productImageSrc({imageUrl:shop.logoUrl})} alt="" fill className="object-contain"/> : shop.name.trim().charAt(0)}
          </span>
        </div>
        <div className="flex flex-1 flex-col px-5 pb-4 pt-10">
          <h3 className="flex items-center gap-2 text-xl font-extrabold">
            <bdi>{shop.name}</bdi>
            {shop.isVerified && <BadgeCheck className="shrink-0 text-emerald-700" size={20} aria-label={ar ? 'متجر موثق' : 'Verified shop'}/>}
          </h3>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-600">
            {shop.area && <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden/>{shop.area}</span>}
            {category && <span className="inline-flex items-center gap-1"><Store size={15} aria-hidden/>{ar ? category.nameAr || category.name : category.name}</span>}
          </div>
          {shop.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{shop.description}</p>}
          <div className="mt-auto pt-5">
            <span className="flex items-center justify-between border-t border-slate-100 pt-3 font-bold">
              {dict.shopsPage?.visitShop || (ar ? 'زيارة المتجر' : 'Visit shop')}
              <span className="grid size-9 place-items-center rounded-xl bg-amber-100 transition-colors group-hover:bg-[#ffb527]"><ArrowRight className="rtl:rotate-180" size={18}/></span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

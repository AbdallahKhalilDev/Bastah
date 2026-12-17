'use client';
import {productImageSrc} from '@/lib/product-images';
import { MapPin,Star } from 'lucide-react';
import Image from 'next/image';

interface ShopDetailsHeaderProps {
  shop: {
    name: string;
    description?: string;
    coverImage?: string;
    logoUrl?: string;
    ratingAvg: number;
    ratingCount: number;
    tags?: string[];
    address?: string;
    area?: string;
  };
  dict?: Record<string, unknown>;
  lang: string;
}

export default function ShopDetailsHeader({ shop, lang }: ShopDetailsHeaderProps) {
  const isAr = lang === 'ar';

  return (
    <header className="container mx-auto mt-5 mb-5 px-4 md:px-8">
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 border-s-4 border-s-primary bg-white px-4 py-5 shadow-sm sm:gap-6 sm:p-7">
        <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary text-3xl font-bold text-white sm:size-24">
          {shop.logoUrl ? <Image unoptimized src={productImageSrc({imageUrl:shop.logoUrl})} alt="" fill sizes="96px" className="object-contain bg-white"/> : shop.name.charAt(0)}
        </div>
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-extrabold text-primary sm:text-4xl">{shop.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
            {(shop.address || shop.area) && <span className="inline-flex items-center gap-1.5"><MapPin size={16} aria-hidden/>{shop.address || shop.area}</span>}
            <span className="inline-flex items-center gap-1.5"><Star size={16} className="text-amber-600" aria-hidden/>{shop.ratingCount ? shop.ratingAvg + ' (' + shop.ratingCount + ')' : (isAr?'لم يُقيّم بعد':'Not yet rated')}</span>
          </div>
        </div>
      </div>
    </header>  );
}

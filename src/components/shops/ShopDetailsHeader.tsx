'use client';
import {productImageSrc} from '@/lib/product-images';
import Link from 'next/link';
import { MapPin,Star,Store } from 'lucide-react';
import Image from 'next/image';

interface ShopDetailsHeaderProps {
  shop: {
    name: string;
    owner?: string | { _id: string };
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
    <header className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary text-2xl font-bold text-white sm:size-18">
          {shop.logoUrl ? <Image unoptimized src={productImageSrc({imageUrl:shop.logoUrl})} alt="" fill sizes="72px" className="object-contain bg-white"/> : shop.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-xl font-extrabold text-primary sm:text-2xl">{shop.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            {(shop.address || shop.area) && <span className="inline-flex items-center gap-1.5 [overflow-wrap:anywhere]"><MapPin size={16} aria-hidden/>{shop.address || shop.area}</span>}
            <span className="inline-flex items-center gap-1.5"><Star size={16} className="text-amber-600" aria-hidden/>{shop.ratingCount ? shop.ratingAvg + ' (' + shop.ratingCount + ')' : (isAr?'لم يُقيّم بعد':'Not yet rated')}</span>
          </div>
        </div>
        {typeof shop.owner === 'object' && shop.owner?._id && (
          <Link href={'/'+lang+'/shops?owner='+shop.owner._id}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 text-sm font-bold text-primary transition-colors hover:bg-blue-100 sm:w-auto">
            <Store size={16} aria-hidden/>{isAr ? 'متاجر هذا التاجر' : 'Shops by this seller'}
          </Link>
        )}
      </div>
    </header>
  );
}

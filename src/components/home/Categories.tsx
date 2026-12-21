'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, Lamp } from 'lucide-react';
import { getCategories } from '@/lib/api';
import type { Category } from '@/types';
import type { Dictionary } from '@/types/dictionary';

const tiles = [
  /electronic|إلكترون|الكترون/i, /\bmen\b|رجال|fashion|أزياء/i,
  /kid|child|أطفال|اطفال/i, /sport|رياض/i,
  /women|نساء|beauty|عناية/i, /health|صح[ةي]/i,
];

function CategoryArt({name}: {name: string}) {
  const tile = tiles.findIndex(pattern => pattern.test(name));
  const Icon = /home|منزل/i.test(name) ? Lamp : LayoutGrid;
  return <span aria-hidden className="grid size-[clamp(4rem,10vw,8rem)] place-items-center rounded-full bg-[#eef3f9] transition-transform motion-safe:group-hover:scale-105"
    style={tile < 0 ? undefined : {
      backgroundImage: 'url(/images/categories.webp)', backgroundSize: '300% 200%',
      backgroundPosition: (tile % 3) * 50 + '% ' + Math.floor(tile / 3) * 100 + '%',
    }}>
    {tile < 0 && <Icon className="size-2/5" strokeWidth={1.5}/>}
  </span>;
}

export default function Categories({dict,lang}:{dict:Dictionary;lang:string}) {
  const [categories,setCategories] = useState<Category[]>([]);
  useEffect(() => {
    let active = true;
    getCategories().then(data => { if (active) setCategories(data); }).catch(() => {});
    return () => { active = false; };
  }, []);
  if (!categories.length) return null;
  return <nav aria-label={dict.categories.title} className="container mx-auto px-4 md:px-8">
    <div className="grid grid-cols-3 gap-y-4 sm:flex sm:justify-between sm:gap-4 sm:overflow-x-auto border-b border-slate-200 px-1 py-5 text-primary sm:px-4">
      {categories.map(category => (
        <Link key={category._id} href={`/${lang}/search?category=${encodeURIComponent(category._id)}`}
          className="group flex shrink-0 flex-col items-center gap-2 rounded-xl text-center text-sm font-bold lg:text-lg">
          <CategoryArt name={category.name + ' ' + category.nameAr}/>
          <span className="max-w-32">{lang === 'ar' ? category.nameAr || category.name : category.name}</span>
        </Link>
      ))}
    </div>
  </nav>;
}

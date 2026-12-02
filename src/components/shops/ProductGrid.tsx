'use client';
import type { Dictionary } from '@/types/dictionary';
import { AnimatePresence,motion } from 'framer-motion';
import { PackageOpen, Search, X } from 'lucide-react';
import { useMemo,useRef,useState } from 'react';
import ProductCard,{ Product } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  dict: Dictionary;
  lang: string;
}

export default function ProductGrid({ products, dict, lang }: ProductGridProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const input = useRef<HTMLInputElement>(null);
  const ar = lang === 'ar';
  const filteredProducts = useMemo(() => {
    const normalize = (value: string) => value.normalize('NFKD').replace(/[\u0640\p{M}]/gu, '').toLowerCase().trim();
    const terms = normalize(searchQuery).split(/\s+/).filter(Boolean);
    if (!terms.length) return products;
    return products.filter(product => {
      const text = normalize([product.original.name, product.original.nameAr, product.category, product.description].join(' '));
      return terms.every(term => text.includes(term));
    });
  }, [products, searchQuery]);
  function clear() {
    setSearchQuery('');
    input.current?.focus();
  }
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-xl">
          <label htmlFor="shop-product-search" className="mb-2 block text-lg font-bold text-primary">{ar ? 'ابحث في منتجات المتجر' : 'Search this shop'}</label>
          <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-blue-100">
            <Search size={19} aria-hidden className="shrink-0 text-slate-500"/>
            <input id="shop-product-search" ref={input} value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape') clear();}} placeholder={ar ? 'اسم المنتج أو الفئة…' : 'Product name or category…'} className="min-w-0 flex-1 bg-transparent py-3 outline-none focus-visible:outline-none"/>
            {searchQuery && <button type="button" onClick={clear} aria-label={ar?'مسح البحث':'Clear search'} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18}/></button>}
          </div>
        </div>
        <p role="status" className="text-sm text-slate-600">{ar?'عدد النتائج':'Results'} · {filteredProducts.length.toLocaleString(lang)}</p>
      </div>      {/* Grid */}
      {filteredProducts.length > 0 ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence>
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} dict={dict} lang={lang} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 bg-white rounded-3xl border border-gray-100 border-dashed">
          <PackageOpen className="w-16 h-16 mb-4 text-gray-300" />
          <h3 className="text-xl font-bold text-[#1a365d] mb-2">{dict?.shopsPage?.noResults || 'No products found'}</h3>
        </div>
      )}
    </div>
  );
}

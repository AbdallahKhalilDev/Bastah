'use client';
import type { Shop } from '@/types';
import type { Dictionary } from '@/types/dictionary';
import { AnimatePresence,motion } from 'framer-motion';
import { MapPin, Store } from 'lucide-react';
import { useState } from 'react';
import { Product } from './ProductCard';
import ShopReviews from './ShopReviews';
import ProductGrid from './ProductGrid';

interface ShopTabsProps {
  reviewsInitiallyOpen?: boolean;
  productsError?: boolean;
  shop: Shop;
  products: Product[];
  dict: Dictionary;
  lang: string;
}

export default function ShopTabs({ shop, products, dict, lang, reviewsInitiallyOpen, productsError }: ShopTabsProps) {
  const isAr = lang === 'ar';
  
  // Tabs: 'overview' | 'products' | 'reviews'
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'reviews'>(reviewsInitiallyOpen ? 'reviews' : 'products');

  const tabs = [
    { id: 'overview', label: dict?.shopsPage?.shopDetails?.overview || (isAr ? 'نظرة عامة' : 'Overview') },
    { id: 'products', label: dict?.shopsPage?.shopDetails?.products || (isAr ? 'المنتجات' : 'Products') },
    { id: 'reviews', label: dict?.shopsPage?.shopDetails?.reviews || (isAr ? 'التقييمات' : 'Reviews') },
  ];

  return (
    <div className="w-full">
      {/* Section Tabs */}
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-white p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as 'overview' | 'products' | 'reviews')}
            className={`min-h-11 rounded-xl px-1 transition-colors ${
              activeTab === tab.id 
                ? 'bg-primary text-white font-bold'
                : 'text-slate-600 hover:bg-blue-50 font-bold'
            }`}
          >
            <span className="text-sm sm:text-base">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'overview' && (
            <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-primary">
                  <Store size={19} aria-hidden/>{isAr ? 'عن المتجر' : 'About the shop'}
                </h2>
                <p className="whitespace-pre-line leading-7 text-slate-700">
                  {shop.description?.trim() || (isAr ? 'لم يضف المتجر وصفًا بعد.' : 'No description yet.')}
                </p>
              </section>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-primary">
                  <MapPin size={19} aria-hidden/>{isAr ? 'الموقع الجغرافي' : 'Location'}
                </h2>
                <p className="leading-7 text-slate-700">
                  {shop.address || shop.area || (isAr ? 'لم يحدد المتجر موقعه' : 'Location not provided')}
                </p>
              </section>
            </div>
          )}

          {activeTab === 'products' && (
            productsError ? <div role="alert" className="rounded-xl bg-amber-50 p-4">{isAr ? 'تعذّر تحميل منتجات المتجر.' : 'Store items could not be loaded.'} <button className="underline" onClick={() => window.location.reload()}>{isAr ? 'إعادة المحاولة' : 'Retry'}</button></div> : <ProductGrid products={products} dict={dict} lang={lang} />
          )}

          {activeTab === 'reviews' && <ShopReviews shop={shop._id} name={shop.name} lang={lang}/>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

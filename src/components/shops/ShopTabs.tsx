'use client';
import type { Shop } from '@/types';
import type { Dictionary } from '@/types/dictionary';
import { AnimatePresence,motion } from 'framer-motion';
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
      <div className="mb-6 flex flex-wrap items-center gap-x-4 border-b border-gray-200 sm:gap-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as 'overview' | 'products' | 'reviews')}
            className={`pb-4 px-2 transition-colors relative ${
              activeTab === tab.id 
                ? 'text-[#1a365d] font-extrabold border-b-4 border-[#1a365d]' 
                : 'text-slate-600 hover:text-gray-800 font-bold'
            }`}
          >
            <span className="text-base sm:text-xl">{tab.label}</span>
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
            <div className={`bg-white rounded-3xl p-8 border border-gray-100 shadow-sm ${isAr ? 'text-right' : 'text-left'}`}>
              <h3 className="text-2xl font-bold text-[#1a365d] mb-4">
                {isAr ? 'عن المحل' : 'About the Shop'}
              </h3>
              <p className="text-gray-700 text-lg leading-relaxed mb-6">
                {shop.description}
              </p>
              
              <h3 className="text-xl font-bold text-[#1a365d] mb-4">
                {isAr ? 'الموقع الجغرافي' : 'Location'}
              </h3>
              <p className="text-gray-700 text-lg">
                {shop.address || shop.area || (isAr ? 'لم يحدد المتجر موقعه' : 'Location not provided')}
              </p>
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

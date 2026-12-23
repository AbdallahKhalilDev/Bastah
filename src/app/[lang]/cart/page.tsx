'use client';
import { confirmAction } from '@/components/ActionDialog';
import { useMounted } from '@/hooks/useMounted';

import { hasCartListing, useCartStore } from '@/store/useCartStore';
import { AnimatePresence,motion } from 'framer-motion';
import { ArrowLeft,ArrowRight,Minus,Plus,ShoppingBag,Trash2,Truck } from 'lucide-react';
import ProductImage from '@/components/products/ProductImage';
import Link from 'next/link';
import { use } from 'react';

export default function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const resolvedParams = use(params);
  const lang = resolvedParams.lang as 'en' | 'ar';
  const isAr = lang === 'ar';

  const mounted = useMounted();
  const { items, cartChangedOnReload, removeItem, updateQuantity, getTotalPrice, isLoading, error, clearCart } = useCartStore();


  if (!mounted) return <div className="min-h-screen pt-20" />;

  const subtotal = getTotalPrice();
  const groups = new Map<string, typeof items>();
  for (const item of items) {
    const key = item.listing?.shop?._id || '';
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }

  return (
    <div className="pt-6 pb-10 sm:pt-10 sm:pb-16">
      <div className="container mx-auto px-4 md:px-8">
        
        <div className="flex items-center gap-3 mb-8">
          <ShoppingBag className="w-8 h-8 text-[#1a365d]" />
          <h1 className="text-3xl font-extrabold text-[#1a365d]">
            {isAr ? 'سلة التسوق' : 'Shopping Cart'}
          </h1>
        </div>

        <button disabled={isLoading} className="underline mb-4" onClick={async ()=>{if(await confirmAction(isAr, isAr?'إفراغ السلة؟':'Clear cart?', {remove:true, action:isAr?'إفراغ السلة':'Clear cart'}))void clearCart().catch(()=>{});}}>{isAr?'إفراغ السلة':'Clear cart'}</button>
        {cartChangedOnReload && <p role="status" className="mb-4 rounded-lg bg-amber-50 p-3">{isAr ? 'تغيّرت السلة وأُزيل عرض منها.' : 'Your cart changed and a listing was removed.'}</p>}
        {error && <p role="alert" className="text-red-700 p-4">{error}</p>}
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-5 sm:p-12 text-center shadow-sm border border-gray-100 flex flex-col items-center">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="w-12 h-12 text-gray-300" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {isAr ? 'سلتك فارغة' : 'Your cart is empty'}
            </h2>
            <p className="text-gray-500 mb-8 max-w-md">
              {isAr 
                ? 'يبدو أنك لم تضف أي منتجات إلى سلتك بعد. اكتشف أحدث العروض والمنتجات المميزة.' 
                : 'Looks like you haven\'t added any products to your cart yet. Discover our latest offers and featured products.'}
            </p>
            <Link href={`/${lang}/products`} className="bg-[#1a365d] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#2b4c7e] transition-colors shadow-md">
                {isAr ? 'تسوق الآن' : 'Shop Now'}
              </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-5 xl:gap-8">
            {/* Cart Items */}
            <div className="flex-1">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 sm:p-6">
                  {Array.from(groups, ([shopId, lines]) => <section key={shopId} className="mb-5 last:mb-0">
                  <h2 className="font-bold text-[#1a365d]">{lines[0]?.listing?.shop?.name || (isAr ? 'عروض غير متاحة' : 'Unavailable listings')}</h2>
                  <AnimatePresence>
                    {lines.map((item, index) => {
                      const listing = item.listing;
                      if (!hasCartListing(item) || !listing) {
                        const id = listing?._id || item.listingId;
                        return <div key={item._id || id || index} className="rounded-xl bg-amber-50 p-4">
                          <p>{isAr ? 'عرض محذوف أو غير متاح' : 'Removed or unavailable listing'} × {item.quantity}</p>
                          {id ? <button disabled={isLoading} className="underline" onClick={() => void removeItem(id).catch(()=>{})}>{isAr ? 'إزالة المنتج' : 'Remove item'}</button>
                           : <p>{isAr ? 'لا يوجد معرّف لهذا العرض. يمكنك إفراغ السلة كاملة من الزر أعلاه.' : 'This listing has no ID. You can clear the entire cart using the button above.'}</p>}
                        </div>;
                      }
                      return (
                      <motion.div 
                        key={listing._id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        className="flex flex-col sm:flex-row items-center gap-6 py-6 border-b border-gray-100 last:border-0"
                      >
                        {/* Image */}
                        <Link href={`/${lang}/products/${listing.product._id}?listing=${listing._id}#listing-${listing._id}`}>
                          <div className="w-24 h-24 rounded-2xl bg-gray-50 flex-shrink-0 overflow-hidden border border-gray-100 relative">
                            <ProductImage
                              product={listing.product}
                              alt={isAr ? listing.product.nameAr : listing.product.name}
                              className="object-cover"
                              sizes="96px"
                            />
                          </div>
                        </Link>

                        {/* Details */}
                        <div className="flex-1 w-full text-center sm:text-start">
                          {(!listing.inStock || listing.product.isActive === false) && <p className="font-bold text-red-700">{isAr ? 'غير متاح للشراء · أزل المنتج للمتابعة' : 'Unavailable · Remove this item to continue'}</p>}
                          <Link href={`/${lang}/products/${listing.product._id}?listing=${listing._id}#listing-${listing._id}`}>
                            <h3 className="font-bold text-gray-800 text-lg hover:text-[#1a365d] transition-colors line-clamp-2">
                              {isAr ? listing.product.nameAr : listing.product.name}
                            </h3>
                          </Link>
                          <p className="mt-2 text-sm text-slate-600">{listing.shop?.name}</p>
                          <p className="text-[#846b2b] font-bold">
                            {listing.price} ₪
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end">
                          <button 
                            disabled={isLoading} onClick={() => { void removeItem(listing._id).catch(()=>{}); }}
                            className="grid size-11 place-items-center text-gray-500 hover:text-red-500 transition-colors"
                            title={isAr ? 'حذف' : 'Remove'}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          
                          <div className="flex items-center justify-between sm:justify-start gap-2 bg-gray-50 rounded-xl p-1 border border-gray-200">
                            <button 
                              aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'} onClick={() => { void updateQuantity(listing._id, item.quantity - 1).catch(()=>{}); }}
                              disabled={isLoading || item.quantity <= 1}
                              className="size-11 flex items-center justify-center rounded-lg bg-white text-gray-600 shadow-sm disabled:opacity-50 hover:bg-gray-100 transition-colors"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-bold text-gray-800 w-6 text-center">
                              {item.quantity}
                            </span>
                            <button 
                              aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'} disabled={isLoading} onClick={() => { void updateQuantity(listing._id, item.quantity + 1).catch(()=>{}); }}
                              className="size-11 flex items-center justify-center rounded-lg bg-white text-gray-600 shadow-sm hover:bg-gray-100 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );})}
                  </AnimatePresence></section>)}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:w-[320px] xl:w-[380px]">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 cart-summary lg:sticky lg:top-40">
                <h3 className="text-xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-100">
                  {isAr ? 'ملخص الطلب' : 'Order Summary'}
                </h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>{isAr ? 'قيمة المنتجات قبل التوصيل' : 'Items before delivery'}</span>
                    <span className="font-bold text-gray-800">{subtotal} ₪</span>
                  </div>
                  <p className="flex items-start gap-2.5 rounded-lg bg-blue-50 px-3 py-2.5 text-start text-sm leading-6 text-slate-700">
                    <Truck size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    <span>{isAr
                      ? 'اختر منطقتك عند إتمام الطلب لتظهر رسوم التوصيل لكل متجر.'
                      : 'Choose your area at checkout to see the delivery fee for each shop.'}</span>
                  </p>
                </div>
                
                <Link href={`/${lang}/checkout`} className="w-full bg-[#1a365d] text-white px-6 py-4 rounded-xl font-bold text-lg hover:bg-[#2b4c7e] transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center gap-2 group">
                    <span>{isAr ? 'إتمام الطلب' : 'Proceed to Checkout'}</span>
                    {isAr ? (
                      <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    ) : (
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    )}
                  </Link>

                <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                  <Link href={`/${lang}/products`} className="text-[#2b4c7e] font-bold hover:underline text-sm">
                    {isAr ? 'متابعة التسوق' : 'Continue Shopping'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

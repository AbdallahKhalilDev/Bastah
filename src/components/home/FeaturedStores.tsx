'use client';
import {productImageSrc} from '@/lib/product-images';
import { getTopShops } from '@/lib/api';
import { Shop } from '@/types';
import type { Dictionary } from '@/types/dictionary';
import { motion } from 'framer-motion';
import { ArrowLeft,ArrowRight,BadgeCheck,Store as StoreIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect,useState } from 'react';

export default function FeaturedStores({ dict, lang }: { dict: Dictionary, lang: string }) {
  const [stores, setStores] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed,setFailed]=useState(false);
  const [retry,setRetry]=useState(0);

  useEffect(() => {
    let active=true;
    getTopShops(3).then((data) => {
      if(!active)return;
      setStores(data);
      setLoading(false);
    }).catch(()=>{if(active)setFailed(true);}).finally(() => {if(active)setLoading(false);});
    return ()=>{active=false;};
  }, [retry]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants: import('framer-motion').Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  if(failed)return <div role="alert" className="container mx-auto px-4 py-8"><p>{lang==='ar'?'تعذر تحميل هذا القسم':'Unable to load this section'}</p><button onClick={()=>{setFailed(false);setLoading(true);setRetry(n=>n+1);}}>{lang==='ar'?'إعادة المحاولة':'Retry'}</button></div>;
  if (loading) {
    return <div className="container mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1a365d]"></div></div>;
  }

  if (stores.length === 0) return null;

  return (
    <section className="container mx-auto px-4 md:px-8 py-12">
      <div className="bg-[#eaf1f8] rounded-[2rem] p-4 sm:p-6 xl:p-12 relative overflow-hidden">
        
        <div className={`absolute top-0 ${lang === 'ar' ? 'right-0 -translate-y-1/2 translate-x-1/4' : 'left-0 -translate-y-1/2 -translate-x-1/4'} w-64 h-64 bg-white/40 blur-3xl rounded-full`}></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
            <h2 className="text-3xl font-extrabold text-[#1a365d] mb-2">{dict.stores.title}</h2>
            <p className="text-[#1a365d]/70 font-medium">{dict.stores.subtitle}</p>
          </div>
          <Link href={`/${lang}/shops`} className="self-start bg-white text-[#1a365d] font-bold px-6 py-3 rounded-xl shadow-sm border border-white hover:border-[#1a365d]/20 hover:shadow-md transition-all">
              {dict.stores.browseAll}
          </Link>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xl:gap-6 relative z-10"
        >
          {stores.map((store) => (
            <Link href={`/${lang}/shops/${store._id}`} key={store._id}>
              <motion.div variants={itemVariants} className="bg-white rounded-3xl p-4 xl:p-6 flex flex-col shadow-sm hover:shadow-md transition-shadow h-full cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0 break-words">
                    <h3 className="font-extrabold text-lg text-[#1a365d] mb-1">{store.name}</h3>
                    {store.isVerified && (
                      <div className="flex items-center gap-1 text-xs font-bold text-[#846b2b]">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        {dict.stores.verified}
                      </div>
                    )}
                  </div>
                  <div className={`w-14 h-14 rounded-2xl overflow-hidden border border-gray-100 flex-shrink-0 bg-gray-50 flex items-center justify-center text-gray-400 relative ${lang === 'ar' ? 'mr-4' : 'ml-4'}`}>
                    {store.logoUrl ? (
                      <Image unoptimized src={productImageSrc({imageUrl:store.logoUrl})} alt={store.name} fill className="object-cover" sizes="56px" />
                    ) : (
                      <StoreIcon className="w-6 h-6" />
                    )}
                  </div>
                </div>
                
                <p className="text-gray-500 text-sm leading-relaxed mb-8 flex-1 min-w-0 break-words">
                  {store.description || (lang === 'ar' ? 'متجر مميز يقدم منتجات رائعة.' : 'A featured store offering great products.')}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                  <div className="flex items-center gap-2 text-[#2b4c7e] font-bold text-sm group-hover:text-[#1a365d] transition-colors group">
                    {dict.stores.visit}
                    {lang === 'ar' ? (
                      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    ) : (
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                    {store.ratingAvg > 0 ? `★ ${store.ratingAvg.toFixed(1)}` : (lang === 'ar' ? 'جديد' : 'New')}
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

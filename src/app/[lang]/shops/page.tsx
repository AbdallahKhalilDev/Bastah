import ShopCard from '@/components/shops/ShopCard';
import { getDictionary } from '@/i18n/dictionaries';
import api, { getShops } from '@/lib/api';
import Link from 'next/link';
import DeliveryAreaFilter from '@/components/shops/DeliveryAreaFilter';
import DirectoryHeader from '@/components/DirectoryHeader';

export default async function ShopsPage({
  params, searchParams,
}: {
  searchParams: Promise<{owner?:string;deliversTo?:string;page?:string}>;
  params: Promise<{ lang: string }>;
}) {
  const resolvedParams = await params;
  const lang = resolvedParams.lang as 'en' | 'ar';
  const dict = await getDictionary(lang);
  const isAr = lang === 'ar';

  const {owner,deliversTo,page: requestedPage}=await searchParams;
  const [shops,areaData]=await Promise.all([getShops({owner,deliversTo}).catch(() => null),api.get<{areas:{_id:string;name:string;nameAr:string}[]}>('/areas').catch(()=>null)]);

  const pageSize = 12;
  const pages = Math.max(1, Math.ceil((shops?.length || 0) / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(requestedPage)) || 1));
  function pageLink(number: number) {
    const query = new URLSearchParams({page: String(number)});
    if (owner) query.set('owner', owner);
    if (deliversTo) query.set('deliversTo', deliversTo);
    return '/' + lang + '/shops?' + query;
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="mx-auto max-w-[1680px] px-3 pt-4 sm:px-6 lg:px-8">
        <DirectoryHeader section="shops" lang={lang}/>
        <div className="flex flex-wrap items-center justify-between gap-3 py-5">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            {shops && <span>{isAr ? 'عدد المتاجر' : 'Shops'} <strong className="text-primary">{shops.length}</strong></span>}
          </div>
          {areaData && <DeliveryAreaFilter areas={areaData.data.areas} selected={deliversTo || ''} lang={lang} owner={owner}/>}
        </div>
        {shops === null ? (
          <div role="alert" className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <h2 className="text-lg font-bold text-[#1a365d]">{isAr ? 'تعذّر تحميل دليل المتاجر' : 'Unable to load the shop directory'}</h2>
            <form method="get" className="mt-4">
                {owner && <input type="hidden" name="owner" value={owner}/>}
              {deliversTo && <input type="hidden" name="deliversTo" value={deliversTo}/>}
              <button className="rounded-lg bg-[#1a365d] px-5 py-2 text-white">{isAr ? 'إعادة المحاولة' : 'Retry'}</button>
            </form>
          </div>
        ) : shops.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            {isAr ? 'لا توجد متاجر مطابقة.' : 'No matching shops.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {shops.slice((page - 1) * pageSize, page * pageSize).map((shop) => (
              <ShopCard key={shop._id} shop={shop} dict={dict} lang={lang} />
            ))}
          </div>
        )}
        {pages > 1 && <nav aria-label={isAr ? 'صفحات المتاجر' : 'Shop pages'} className="mt-8 flex items-center justify-center gap-5">
          {page > 1 && <Link href={pageLink(page - 1)}>{isAr ? 'السابق' : 'Previous'}</Link>}
          <span>{page} / {pages}</span>
          {page < pages && <Link href={pageLink(page + 1)}>{isAr ? 'التالي' : 'Next'}</Link>}
        </nav>}
      </div>
    </div>
  );
}

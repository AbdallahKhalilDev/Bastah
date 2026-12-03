'use client';
import AccountGate from '@/components/auth/AccountGate';
import { useAuthStore } from '@/store/useAuthStore';
import type { ManagedShop } from './ShopSettings';
import api, { getCategories, getProductListings, searchProducts } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import type { Category, Product } from '@/types';
import Link from 'next/link';
import { useEffect, useState } from 'react';
export default function CreateProduct({ lang, shop }: {
    shop?: string;
    lang: string;
}) {
    const account = useAuthStore(state => state.user?.id || state.user?._id);
    return <AccountGate lang={lang} seller><ProductForm key={account} lang={lang} initialShop={shop}/></AccountGate>;
}
function ProductForm({ lang, initialShop }: {
    initialShop?: string;
    lang: string;
}) {
    const ar = lang === 'ar';
    const [shops, setShops] = useState<ManagedShop[]>([]);
    const [shop, setShop] = useState('');
    const [ready, setReady] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [setupError, setSetupError] = useState('');
    const userId = useAuthStore(state => state.user?.id || state.user?._id);
    const draftKey = 'bastah-product-draft-' + userId;
    const [published, setPublished] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]), [error, setError] = useState(''), [busy, setBusy] = useState(false), [created, setCreated] = useState<Product | null>(null);
    const [form, setForm] = useState({ name: '', nameAr: '', category: '', unit: '', description: '' });
    useEffect(() => {
        let active = true;
        async function load() {
            const { data } = await api.get<{shops: ManagedShop[]}>('/seller/shops');
            const own = data.shops.filter(item => item.isActive && !item.lock);
            const query = new URLSearchParams(window.location.search);
            const requested = query.get('shop') || initialShop;
            const selected = own.find(item => item._id === requested)?._id || (!requested && own.length === 1 ? own[0]._id : '');
            const productId = query.get('product');
            let savedId = '';
            try { savedId = sessionStorage.getItem(draftKey) || ''; } catch { /* Session storage is optional. */ }
            const previous = productId && productId === savedId && /^[a-f0-9]{24}$/i.test(productId)
                ? await getProductListings(productId) : null;
            if (!active) return;
            setShops(own);
            setShop(selected);
            if (previous) {
                setCreated(previous.product);
                setPublished(previous.listings.some(listing => listing.shop?._id === selected));
            }
            setSetupError('');
            setReady(true);
        }
        load().catch(e => { if (active) setSetupError(errorMessage(e)); });
        return () => { active = false; };
    }, [draftKey, initialShop, attempt]);

    function updateLocation(shopId: string, productId?: string) {
        const url = new URL(window.location.href);
        url.searchParams.set('shop', shopId);
        if (productId) url.searchParams.set('product', productId);
        window.history.replaceState(window.history.state, '', url);
    }

    useEffect(() => { let active = true; getCategories().then(data => { if (active)
        setCategories(data); }).catch(e => { if (active)
        setError(errorMessage(e)); }); return () => { active = false; }; }, []);
    if (!ready) return <div className="mx-auto max-w-2xl p-6">{setupError
        ? <p role="alert">{setupError} <button className="underline" onClick={() => setAttempt(n => n + 1)}>{ar ? 'إعادة المحاولة' : 'Retry'}</button></p>
        : <p role="status">{ar ? 'جارٍ تحميل متاجرك…' : 'Loading your shops…'}</p>}</div>;
    return <div className="container mx-auto max-w-2xl px-4 py-10"><h1 className="text-3xl font-bold mb-6">{ar ? 'إضافة منتج للكتالوج' : 'Create catalog product'}</h1>
 <label className="mb-4 block font-bold">{ar ? 'المتجر الذي سيبيع المنتج' : 'Shop selling this product'}
   <select className="mt-2 block w-full rounded-xl border bg-white p-3" disabled={busy || !!(created && shop)} value={shop}
     onChange={e => {setShop(e.target.value); updateLocation(e.target.value);}}>
     <option value="">{ar ? 'اختر متجرًا مفتوحًا' : 'Choose an open shop'}</option>
     {shops.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
   </select>
 </label>
 {!shops.length && <Link className="underline" href={'/' + lang + '/seller/dashboard?tab=settings'}>{ar ? 'إدارة متاجري' : 'Manage my shops'}</Link>}
 {created ? <section className="space-y-4 rounded-xl border bg-white p-5">
  <p role="status">{created.nameAr || created.name} · {published ? (ar ? 'تم نشر العرض' : 'Listing published') : (ar ? 'المنتج جاهز لإضافة السعر' : 'Product ready for pricing')}</p>
  {published ? <Link className="underline" href={'/'+lang+'/products/'+created._id}>{ar ? 'عرض المنتج في المتجر' : 'View public product'}</Link>
  : shop && <form className="space-y-3" onSubmit={async e => {
    e.preventDefault();
    if (busy) return;
    const price = Number(new FormData(e.currentTarget).get('price'));
    setBusy(true); setError('');
    try {
      await api.post('/shops/'+shop+'/listings',{product:created._id,price,inStock:true});
      setPublished(true);
    } catch (failure) { setError(errorMessage(failure)); }
    finally { setBusy(false); }
  }}>
    <label>{ar ? 'سعر البيع في المتجر المحدد (₪)' : 'Price in the selected shop (₪)'}<input className="block rounded-lg border p-2" required name="price" type="number" min="0" step=".01"/></label>
    <button disabled={busy} className="rounded-lg bg-[#1a365d] px-4 py-2 text-white disabled:opacity-50">{ar ? 'نشر العرض كمتوفر' : 'Publish in stock'}</button>
  </form>}
  {error && <p role="alert">{error}</p>}
  <Link className="block underline" href={'/'+lang+'/seller/dashboard'}>{ar ? 'إدارة عروض المتجر' : 'Manage store listings'}</Link>
 </section> : <form className="bg-white border rounded-2xl p-6 space-y-5" onSubmit={async (e) => { e.preventDefault(); if (busy)
            return; setBusy(true); setError(''); try {
            const normalize = (value?: string) => (value || '').trim().replace(/\s+/g, ' ').toLowerCase();
            const results = await searchProducts(form.nameAr.trim(), form.category, 'relevance');
            const existing = results.products.find(p => normalize(p.nameAr) === normalize(form.nameAr)
                && normalize(p.name) === normalize(form.name) && normalize(p.unit) === normalize(form.unit));
            if (existing) {
                if (!window.confirm(ar ? 'وجدنا منتجًا مطابقًا في الكتالوج. هل تريد إضافة سعر متجرك إليه؟' : 'A matching catalog product exists. Add your shop price to it?')) return;
                const result = await getProductListings(existing._id);
                setPublished(result.listings.some(listing => listing.shop?._id === shop));
                setCreated(result.product);
                updateLocation(shop, existing._id);
                try { sessionStorage.setItem(draftKey, existing._id); } catch { /* Storage is optional. */ }
                return;
            }
            const { data } = await api.post<{
                product: Product;
            }>('/products', form);
            setCreated(data.product);
            updateLocation(shop, data.product._id);
            try { sessionStorage.setItem(draftKey, data.product._id); } catch { /* Keep publishing available without storage. */ }
        }
        catch (error) {
            setError(errorMessage(error));
        }
        finally {
            setBusy(false);
        } }}>
 {error && <p role="alert">{error}</p>}
 {(['name', 'nameAr', 'unit', 'description'] as const).map(key => <label className="block" key={key}>{({ name: ar ? 'الاسم بالإنجليزية' : 'English name', nameAr: ar ? 'الاسم بالعربية' : 'Arabic name', unit: ar ? 'الوحدة' : 'Unit', description: ar ? 'الوصف' : 'Description' })[key]}<input required={key === 'name' || key === 'nameAr'} type="text" maxLength={key === 'description' ? 3000 : 500} className="block border rounded-xl p-3 w-full" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}/></label>)}
 <label className="block">{ar ? 'التصنيف' : 'Category'}<select required className="block border rounded-xl p-3 w-full" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">{ar ? 'اختر التصنيف' : 'Choose category'}</option>{categories.map(c => <option key={c._id} value={c._id}>{ar ? c.nameAr : c.name}</option>)}</select></label>
 <button disabled={busy || !shop || !categories.length} className="bg-[#1a365d] text-white rounded-xl p-3">{busy ? (ar ? 'جاري الحفظ…' : 'Saving…') : (ar ? 'إنشاء المنتج' : 'Create product')}</button>
 </form>}</div>;
}

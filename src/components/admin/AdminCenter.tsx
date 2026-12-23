'use client';
import { ask, confirmAction } from '@/components/ActionDialog';
import PeriodReport from '@/components/orders/PeriodReport';
import MediaEditor from '@/components/shops/MediaEditor';
import { useEffect, useState, type ReactNode, type FormEvent } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/useAuthStore';
import { ShopReply } from '@/components/shops/ShopReviews';
import type { ReviewReply } from '@/types';
import OrdersView from '@/components/orders/OrdersView';
import OfferList from '@/components/offers/OfferList';
import AccountSecurity from '@/components/auth/AccountSecurity';

import AdminShell, {getSection} from './AdminShell';
import Overview from './Overview';

type Resource = 'shops'|'products'|'categories'|'areas'|'listings'|'reviews';
interface Entry {
  _id:string; logoUrl?:string; imageUrl?:string; name?:string; nameAr?:string; isVerified?:boolean; lock?:{reason:string}; isActive?:boolean; isFeatured?:boolean;
  product?:{name:string;nameAr:string}; shop?:{name:string}; price?:number; inStock?:boolean; rating?:number; comment?:string;
  reply?: ReviewReply | null;
  author?:{name:string}; owner?:{name:string}; productCount?:number; shopCount?:number;
}
const button='rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium transition hover:bg-blue-50 disabled:opacity-50';
function usePage<T>(url:string, page:number, revision:number) {
  const [result,setResult]=useState<{key:string;data?:T;error?:string}>();
  const key=[url,page,revision].join(':');
  useEffect(()=>{
    const c=new AbortController();
    api.get<T>(url,{params:{page,limit:20},signal:c.signal}).then(({data})=>{
      if(!c.signal.aborted)setResult({key,data});
    }).catch(e=>{if(!c.signal.aborted)setResult({key,error:errorMessage(e)});});
    return ()=>c.abort();
  },[key,url,page,revision]);
  return result?.key===key ? result : undefined;
}

export default function AdminCenter({lang,children,initialSection}:{lang:string;children:ReactNode;initialSection?:string}) {
  const ar=lang==='ar', {user,token,isLoading,error,loadUser}=useAuthStore();
  const section=getSection(initialSection);
  if(isLoading)return <p role="status" className="p-8">{ar?'جارٍ التحميل…':'Loading…'}</p>;
  if(!token || user?.role!=='admin')return <div className="mx-auto mt-24 max-w-md space-y-5 rounded-2xl bg-white p-8 text-center">
    <h1 className="text-xl font-bold">{ar?'هذه الصفحة مخصّصة لمديري بسطة':'This page requires a Bastah administrator account'}</h1>
    {token && error && <p role="alert">{error} <button onClick={()=>loadUser()} className={button}>{ar?'إعادة المحاولة':'Retry'}</button></p>}
    <Link className="inline-block rounded-xl bg-primary px-5 py-3 text-white" href={'/'+lang+'/auth?mode=login'}>{ar?'دخول الإدارة':'Admin sign-in'}</Link>
  </div>;
  return <AdminShell lang={lang} section={section}>
    <section key={token+section} className="space-y-4">
      {section==='reports'?<PeriodReport lang={lang} role="admin"/>:
       section==='users'?children:
       section==='stats'?<Overview lang={lang}/>:
       section==='security'?<AccountSecurity ar={ar} saving={false}/>:
       section==='orders'?<OrdersView lang={lang} seller/>:
       section==='offers'?<OfferList lang={lang} mode="admin"/>:
       section==='announcements'?<Announcement ar={ar}/>:
       <Resources section={section} lang={lang}/>}
    </section>
  </AdminShell>;
}
function Resources({section,lang}:{section:Resource;lang:string}) {
  const ar=lang==='ar', base='/admin/'+section;
  const [page,setPage]=useState(1),[v,setV]=useState(0),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const [editing,setEditing]=useState<Entry|'new'|null>(null), [shop,setShop]=useState('');
  const [search,setSearch]=useState('');
  const path=search?base+'?q='+encodeURIComponent(search):base;
  const r=usePage<Partial<Record<Resource,Entry[]>> & {total?:number}>(path,page,v);
  const tax=section==='categories'||section==='areas';
  async function mutate(action:()=>Promise<unknown>) {
    if(busy)return;
    setBusy(true);setError('');
    try{await action();setEditing(null);setV(x=>x+1);}catch(e){setError(errorMessage(e));}finally{setBusy(false);}
  }
  function names(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=new FormData(e.currentTarget),data={name:form.get('name'),nameAr:form.get('nameAr')};
    if(editing==='new')void mutate(()=>api.post(base,data));
    else if(editing)void mutate(()=>api.patch((section==='products'?'/products':base)+'/'+editing._id,data));
  }
  return <>
    {section==='shops' && <form className="flex flex-wrap items-center gap-2" onSubmit={event=>{
      event.preventDefault();
      setSearch(String(new FormData(event.currentTarget).get('query')||'').trim());
      setPage(1);setShop('');
    }} onReset={()=>{setSearch('');setPage(1);setShop('');}}>
      <input className={button+' grow'} type="search" name="query" aria-label={ar?'البحث عن متجر':'Find shop'} placeholder={ar?'ابحث باسم المتجر':'Search by shop name'}/>
      <button className="rounded-lg bg-primary px-5 py-2 text-sm font-bold text-white">{ar?'بحث':'Search'}</button>
      {search&&<button type="reset" className={button}>{ar?'مسح':'Clear'}</button>}
    </form>}
    {tax && <button className="rounded-lg bg-primary px-5 py-2 text-sm font-bold text-white" onClick={()=>setEditing('new')}>{ar?'إضافة':'Add'}</button>}
    {editing && <form key={editing==='new'?'new':editing._id} onSubmit={names} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      {(['name','nameAr'] as const).map((k,i)=><label key={k} className="grid gap-1">{i?'العربية':'English'}<input className={button} required name={k} defaultValue={editing==='new'?'':editing[k]}/></label>)}
      <button disabled={busy} className={button}>{ar?'حفظ':'Save'}</button><button type="button" onClick={()=>setEditing(null)}>{ar?'إلغاء':'Cancel'}</button></form>}
    {error && <p role="alert">{error}</p>}{r?.error && <p role="alert">{r.error} <button onClick={()=>setV(v+1)}>{ar?'إعادة المحاولة':'Retry'}</button></p>}
    {!r && <p role="status">{ar?'جارٍ التحميل…':'Loading…'}</p>}
    {r?.data?.[section]?.map(row=><article key={row._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
      <div><strong>{(ar && row.nameAr) || row.name || (ar && row.product?.nameAr) || row.product?.name || row.author?.name}</strong>
        <div className="mt-1 flex flex-wrap gap-2 text-xs font-medium">
          {row.isActive!=null&&<span className={'rounded-full px-2 py-1 '+(row.isActive?'bg-emerald-50 text-emerald-800':'bg-slate-100 text-slate-600')}>{row.isActive?(ar?'نشط':'Active'):(ar?'غير نشط':'Inactive')}</span>}
          {row.isVerified&&<span className="rounded-full bg-blue-50 px-2 py-1 text-blue-800">{ar?'موثّق':'Verified'}</span>}
          {row.isFeatured&&<span className="rounded-full bg-amber-50 px-2 py-1 text-amber-800">{ar?'مميز':'Featured'}</span>}
          {row.lock&&<span className="rounded-full bg-red-50 px-2 py-1 text-red-800">{ar?'مقفل':'Locked'}</span>}
        </div>
        <p className="mt-1 text-sm text-slate-600">{row.owner?.name || row.shop?.name} {row.rating!=null && row.rating+'/5'} {row.comment}</p>
        {section==='reviews' && row.reply && <ShopReply reply={row.reply} name={row.shop?.name} lang={lang}/>}
        {row.price!=null && <p>{row.price} ₪ · {row.inStock?(ar?'متوفر':'Available'):(ar?'غير متوفر':'Out of stock')}</p>}
        {row.lock && <p>{row.lock.reason}</p>}
        {tax && <small>{ar?'عدد الاستخدامات':'Usage count'} · {row.productCount ?? row.shopCount}</small>}
      </div><fieldset disabled={busy} className="flex flex-wrap items-center gap-2">
      {(section==='shops'||section==='products') && <MediaEditor ar={ar} endpoint={'/'+section+'/'+row._id+(section==='shops'?'/logo':'/image')} value={section==='shops'?row.logoUrl:row.imageUrl} onChange={()=>setV(x=>x+1)}/>}
      {(tax || section==='products') && <><button className={button} onClick={()=>{setEditing(row);window.scrollTo(0,0);}}>{ar?'تعديل الاسم':'Rename'}</button>
        <button className={button} onClick={async ()=>{if(await confirmAction(ar, ar?'تأكيد تغيير الظهور؟':'Change visibility?'))void mutate(()=>api.patch(base+'/'+row._id+(tax?'':'/active'),{isActive:!row.isActive}));}}>{row.isActive?(ar?'إخفاء':'Hide'):(ar?'إظهار':'Show')}</button></>}
      {section==='products' && <button className={button} onClick={()=>void mutate(()=>api.patch('/products/'+row._id+'/feature',{isFeatured:!row.isFeatured}))}>{row.isFeatured?(ar?'إلغاء التمييز':'Unfeature'):(ar?'تمييز':'Feature')}</button>}
      {section==='shops' && <><button className={button} onClick={()=>void mutate(()=>api.patch(base+'/'+row._id+'/verify',{isVerified:!row.isVerified}))}>{row.isVerified?(ar?'إلغاء التوثيق':'Unverify'):(ar?'توثيق':'Verify')}</button>
        <button className={button} onClick={async ()=>{
          const reason=row.lock?undefined:(await ask(ar, ar?'سبب القفل':'Lock reason', {input: 'required', danger: true}))?.trim();
          if(row.lock?!await confirmAction(ar, ar?'فك قفل المتجر؟':'Unlock shop?'):!reason)return;
          void mutate(()=>api.patch(base+'/'+row._id+'/lock',{locked:!row.lock,reason}));
        }}>{row.lock?(ar?'فك القفل':'Unlock'):(ar?'قفل':'Lock')}</button>
        {row.isActive && <button className={button} onClick={()=>setShop(shop===row._id?'':row._id)}>{shop===row._id?(ar?'إغلاق الحملات':'Close promotions'):(ar?'حملات المتجر':'Shop promotions')}</button>}</>}
      {section==='reviews' && row.reply && <button className={button} onClick={async ()=>{if(await confirmAction(ar, ar?'حذف ردّ المتجر؟':'Remove shop reply?', {remove:true}))void mutate(()=>api.delete('/reviews/'+row._id+'/reply'));}}>{ar?'حذف الرد':'Remove reply'}</button>}
      {section==='reviews' && <button className={button} onClick={async ()=>{if(await confirmAction(ar, ar?'حذف التقييم؟':'Delete review?', {remove:true}))void mutate(()=>api.delete('/reviews/'+row._id));}}>{ar?'حذف':'Delete'}</button>}
      </fieldset>
      {shop===row._id&&<div className="w-full"><OfferList key={shop} mode="admin" shop={shop} lang={lang} allowCreate/></div>}
    </article>)}
    {r?.data?.[section]?.length===0 && <p className="rounded-xl bg-white p-10 text-center text-slate-500">{ar?'لا توجد نتائج':'No results'}</p>}

    {((r?.data?.total ?? 0)>20 || page>1) && <nav className="flex gap-3"><button disabled={page===1} onClick={()=>setPage(page-1)}>{ar?'السابق':'Previous'}</button>{page}<button disabled={page*20>=(r?.data?.total ?? 0)} onClick={()=>setPage(page+1)}>{ar?'التالي':'Next'}</button></nav>}
  </>;
}
function Announcement({ar}:{ar:boolean}){
  const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function send(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); const form=e.currentTarget;
    const data=Object.fromEntries(new FormData(form));
    if(busy || !await confirmAction(ar, (ar?'إرسال إعلان نهائي إلى الجمهور المحدد؟ ':'Send permanently to the selected audience? ')+data.audience))return;
    setBusy(true);setMessage('');
    try{const {data:result}=await api.post('/admin/announcements',data);setMessage((ar?'عدد المستلمين: ':'Recipients: ')+result.sent);form.reset();}
    catch(err){setMessage(errorMessage(err));}finally{setBusy(false);}
  }
  return <form onSubmit={send} className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
    {(['titleAr','title','bodyAr','body'] as const).map((name,i)=><label key={name} className="font-medium">{(ar?['العنوان بالعربية','العنوان بالإنجليزية','النص بالعربية','النص بالإنجليزية']:['Arabic title','English title','Arabic message','English message'])[i]}
      <textarea required dir={i%2?'ltr':'rtl'} rows={i<2?1:6} maxLength={i<2?100:1000} name={name} className="mt-2 block w-full rounded-lg border border-slate-200 bg-slate-50 p-3"/></label>)}
    <label>{ar?'الجمهور':'Audience'} <select className={button} name="audience">{['all','customers','sellers'].map((v,i)=><option key={v} value={v}>{ar?['الجميع','الزبائن','التجار'][i]:v}</option>)}</select></label>
    <button disabled={busy} className="rounded-xl bg-primary px-4 py-3 font-bold text-white hover:bg-[#29517e]">{ar?'إرسال الإعلان':'Send announcement'}</button>{message && <p role="status">{message}</p>}
  </form>;
}

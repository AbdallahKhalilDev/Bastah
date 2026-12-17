'use client';
import {useEffect,useState} from 'react';
import ProductImage from '@/components/products/ProductImage';
import api from '@/lib/api';
import {errorMessage} from '@/lib/errors';
import type {Product} from '@/types';
export type CatalogMatch=Product & {listing:string|null;shopCount:number;alreadyListed:boolean};
export default function CatalogPicker({shop,ar,choose,create}:{shop:string;ar:boolean;choose:(p:CatalogMatch)=>void;create:()=>void}) {
 const [query,setQuery]=useState(''),[page,setPage]=useState(1),[retry,setRetry]=useState(0);
 const key=JSON.stringify([shop,query,page,retry]);
 const [state,setState]=useState<{key:string;products?:CatalogMatch[];total?:number;error?:string}>();
 useEffect(()=>{const c=new AbortController();const timer=setTimeout(()=>api.get('/seller/products/search',{params:{shop,q:query,page,limit:20},signal:c.signal})
 .then(({data})=>{if(!c.signal.aborted)setState({key,products:data.products,total:data.total});}).catch(e=>{if(!c.signal.aborted)setState({key,error:errorMessage(e)});}),200);
 return ()=>{clearTimeout(timer);c.abort();};},[key,shop,query,page]);
 const current=state?.key===key?state:undefined;
 return <section className="space-y-3 rounded-xl bg-white p-5"><label>{ar?'ابحث أولًا في الكتالوج':'Search the catalog first'}<input className="block w-full rounded-xl border p-3" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label>
 {!current?<p role="status">{ar?'جارٍ البحث…':'Searching…'}</p>:current.error?<button onClick={()=>setRetry(n=>n+1)}>{current.error} · {ar?'إعادة المحاولة':'Retry'}</button>:<>
 {current.products?.map(p=><div className="flex flex-wrap items-center justify-between gap-2 border-b py-2" key={p._id}><span className="flex items-center gap-2"><span className="relative size-12 overflow-hidden rounded-lg"><ProductImage product={p} alt="" sizes="48px"/></span>{ar?p.nameAr:p.name} · {p.unit} · {p.shopCount} {ar?'متاجر':'shops'}</span><button className="underline" onClick={()=>choose(p)}>{p.alreadyListed?(ar?'تعديل السعر':'Edit price'):(ar?'إضافة سعر متجري':'Add my price')}</button></div>)}
 {!current.products?.length&&<p>{ar?'لا توجد منتجات مطابقة':'No matching products'}</p>}
 {(current.total||0)>20&&<nav><button disabled={page===1} onClick={()=>setPage(page-1)}>{ar?'السابق':'Previous'}</button> {page} <button disabled={page*20>=(current.total||0)} onClick={()=>setPage(page+1)}>{ar?'التالي':'Next'}</button></nav>}
 <button className="rounded-lg border p-2" onClick={create}>{ar?'لم أجد المنتج، إنشاء منتج جديد':'Product missing? Create a product'}</button></>}</section>;
}
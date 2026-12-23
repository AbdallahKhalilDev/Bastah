'use client';
import { useParams } from 'next/navigation';
export default function Loading() {
  const ar = useParams().lang === 'ar';
  return <div aria-busy="true" role="status" aria-label={ar ? 'جارٍ تحميل المنتجات' : 'Loading products'} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-pulse"><div className="h-5 w-32 rounded bg-slate-200 mb-9"/><div className="mb-12"><div className="h-3 w-32 rounded bg-slate-200 mb-5"/><div className="h-14 w-72 max-w-full rounded-xl bg-slate-200"/><div className="h-4 w-96 max-w-full rounded bg-slate-100 mt-5"/></div><div className="grid grid-cols-1 min-[375px]:grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{Array.from({length:8},(_,index)=><div key={index} className="rounded-2xl bg-white overflow-hidden ring-1 ring-[#1a365d]/[0.06]"><div className="aspect-square bg-slate-100"/><div className="p-3.5 sm:p-5"><div className="h-3 w-16 rounded bg-slate-100"/><div className="mt-3 h-5 w-3/4 rounded bg-slate-200"/><div className="mt-5 h-12 rounded-full bg-[#e8eff7]"/></div></div>)}</div></div>;
}

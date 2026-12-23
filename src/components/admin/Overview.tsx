'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CalendarDays, ClipboardList, Package, RefreshCw, Store, Users, Wallet } from 'lucide-react';
import api from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { orderStatus } from '@/lib/orders';
import type { Order } from '@/types';

type Stats = {
  users:{total:number}; shops:{total:number}; products:{total:number};
  orders:{today:number}; completedValue:{today:number};
};
type Report = {
  timeline:{date:string; placed:number}[];
  orders:{byStatus:Record<string,number>};
};

const panel='rounded-2xl border border-slate-200 bg-white p-5';
const zone='Asia/Gaza';

function useOverviewData<T>(path:string, revision:number) {
  const key=path+'#'+revision;
  const [response,setResponse]=useState<{key:string;data?:T;error?:string}>();
  useEffect(()=>{
    const controller=new AbortController();
    api.get<T>(path,{signal:controller.signal}).then(({data})=>{
      if(!controller.signal.aborted)setResponse({key,data});
    }).catch(e=>{
      if(!controller.signal.aborted)setResponse({key,error:errorMessage(e)});
    });
    return ()=>controller.abort();
  },[key,path]);
  return response?.key===key?response:undefined;
}

function Status({error,ar,retry}:{error?:string;ar:boolean;retry:()=>void}){
  return error?<div role="alert" className={panel+' text-sm text-red-800'}>{error}
    <button className="ms-3 font-bold underline" onClick={retry}>{ar?'إعادة المحاولة':'Retry'}</button>
  </div>:<div role="status" className="h-28 animate-pulse rounded-2xl bg-slate-200">
    <span className="sr-only">{ar?'جارٍ التحميل…':'Loading…'}</span>
  </div>;
}

export default function Overview({lang}:{lang:string}) {
  const ar=lang==='ar';
  const [version,setVersion]=useState(0);
  const [days,setDays]=useState(7);
  const refresh=()=>setVersion(v=>v+1);
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const dates=Array.from({length:days},(_,i)=>new Date(Date.parse(today+'T00:00:00Z')-(days-i-1)*86400000).toISOString().slice(0,10));
  const stats=useOverviewData<Stats>('/admin/stats',version);
  const report=useOverviewData<Report>('/admin/reports?from='+dates[0]+'&to='+today,version);
  const recent=useOverviewData<{orders:Order[]}>('/orders/incoming?page=1&limit=5',version);
  const d=stats?.data;
  const cards=d?[
    [ar?'طلبات اليوم':'Orders today', d.orders.today, ClipboardList,'orders','bg-blue-50 text-blue-700'],
    [ar?'قيمة الطلبات المكتملة اليوم':'Completed today', d.completedValue.today, Wallet,'reports','bg-emerald-50 text-emerald-700'],
    [ar?'المتاجر':'Shops', d.shops.total, Store,'shops','bg-amber-50 text-amber-700'],
    [ar?'المنتجات':'Products', d.products.total, Package,'products','bg-indigo-50 text-indigo-700'],
    [ar?'الحسابات':'Accounts', d.users.total, Users,'users','bg-cyan-50 text-cyan-700'],
  ] as const:[];
  const numbers=new Intl.NumberFormat('en',{maximumFractionDigits:2});
  const dayLabel=new Intl.DateTimeFormat(ar?'ar-PS-u-nu-latn':'en',{day:'numeric',month:'short',timeZone:'UTC'});
  const values=new Map(report?.data?.timeline.map(row=>[row.date.slice(0,10),row.placed]));
  const max=Math.max(1,...values.values());
  const segments=Object.entries(report?.data?.orders.byStatus??{}).filter(([,n])=>n>0);
  const total=segments.reduce((sum,[,n])=>sum+n,0);
  const colors:Record<string,string>={completed:'#168979',pending:'#e9a638',cancelled:'#db6471',accepted:'#28588d',ready:'#8182c2',delivering:'#509edf'};
  const ring=segments.map(([key,n],i)=>{
    const start=segments.slice(0,i).reduce((sum,[,v])=>sum+v,0);
    return (colors[key]||'#8394a9')+' '+(100*start/total)+'% '+(100*(start+n)/total)+'%';
  });
  const href=(section:string)=>'/'+lang+'/admin/dashboard?section='+section;
  const status=(key:string)=>key==='completed'?(ar?'مكتمل':'Completed'):key==='ready'?(ar?'جاهز':'Ready'):orderStatus(key,ar);

  return <>
    <div className="relative isolate flex min-h-36 items-center overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#214e80,#132f52)] px-5 py-5 text-white sm:px-8">
      <div className="absolute inset-0 -z-10 bg-[url('/images/weave.svg')] opacity-10"/>
      <div className="absolute inset-y-1 end-3 -z-10 hidden w-2/5 bg-[url('/images/admin-market.svg')] bg-contain bg-center bg-no-repeat sm:block"/>
      <div>
        <p className="mb-2 flex items-center gap-2 text-sm text-blue-100"><CalendarDays size={16}/>{new Intl.DateTimeFormat(ar?'ar-PS-u-nu-latn':'en',{dateStyle:'long',timeZone:zone}).format(new Date())}</p>
        <h2 className="text-2xl font-extrabold sm:text-3xl">{ar?'أداء منصة ':'Marketplace '}<span className="text-amber-300">{ar?'بسطة':'overview'}</span></h2>
        <button onClick={refresh} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20">
          <RefreshCw size={14} className={!stats||!report||!recent?'animate-spin':''}/>{ar?'تحديث البيانات':'Refresh data'}
        </button>
      </div>
    </div>
    {d?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {cards.map(([label,value,Icon,id,color])=><Link key={id} href={href(id)} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm max-sm:last:col-span-2">
        <div className="flex min-h-10 items-center justify-between gap-1 text-sm font-medium text-slate-600">{label}<Icon className={'size-8 shrink-0 rounded-lg p-1.5 '+color}/></div>
        <bdi dir="ltr" className={'mt-2 block text-2xl font-extrabold '+(ar?'text-right':'text-left')}>{numbers.format(value)}{id==='reports'?' ₪':''}</bdi>
      </Link>)}
    </div>:<Status ar={ar} error={stats?.error} retry={refresh}/>}
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
      <h2 className="text-lg font-bold">{ar?'نشاط الطلبات':'Order activity'}</h2>
      <select aria-label={ar?'فترة عرض الطلبات':'Order period'} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" value={days} onChange={e=>setDays(Number(e.target.value))}>
        {[7,14,30].map(n=><option key={n} value={n}>{ar?'آخر '+n+(n===7?' أيام':' يومًا'):'Last '+n+' days'}</option>)}
      </select>
    </div>
    {report?.data?<div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
      <figure className={panel}>
        <figcaption className="font-bold">{ar?'الطلبات اليومية':'Daily orders'}</figcaption>
        {values.size?<div dir="ltr" className="mt-4 flex h-44 items-end gap-1 border-b border-slate-200 bg-[linear-gradient(#edf2f7_1px,transparent_1px)] bg-[length:100%_25%] pb-6">
          {dates.map((date,i)=>{
            const count=values.get(date)??0;
            const label=dayLabel.format(new Date(date));
            return <div key={date} tabIndex={0} aria-label={label+' — '+count} className="group relative flex h-full flex-1 items-end justify-center">
              <div className="relative w-3/5 max-w-10 rounded-t-md bg-[#386ca4] transition-colors group-hover:bg-amber-500 group-focus:bg-amber-500" style={{height:Math.max(1,82*count/max)+'%'}}>
                {days===7&&<span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-xs font-bold">{count}</span>}
              </div>
              <span className={'absolute bottom-full z-10 hidden whitespace-nowrap rounded bg-primary p-1.5 text-xs text-white group-hover:block group-focus:block '+(i<days/4?'left-0':i>days*.75?'right-0':'left-1/2 -translate-x-1/2')}>{label} · {count}</span>
              {i%Math.ceil(days/7)===0&&<span className="absolute -bottom-5 whitespace-nowrap text-[10px] text-slate-500 sm:text-xs">{date.slice(8)+'/'+date.slice(5,7)}</span>}
            </div>;
          })}
        </div>:<p className="py-14 text-center text-slate-500">{ar?'لا توجد طلبات خلال الفترة':'No orders in this period'}</p>}
      </figure>
      <section className={panel}>
        <h3 className="font-bold">{ar?'حالات الطلبات':'Order status'}</h3>
        <div className="mt-4 flex min-h-44 flex-wrap items-center justify-center gap-5">
          <div className="grid size-32 place-items-center rounded-full bg-slate-100" style={{background:total?'conic-gradient('+ring.join(',')+')':undefined}}>
            <div className="grid size-24 place-content-center rounded-full bg-white text-center"><strong className="text-2xl">{total}</strong><span className="text-xs text-slate-500">{ar?'إجمالي الطلبات':'Total orders'}</span></div>
          </div>
          <ul className="min-w-32 flex-1 space-y-2 text-sm">{segments.map(([key,n])=><li className="flex items-center gap-2" key={key}><span className="size-2.5 shrink-0 rounded-full" style={{background:colors[key]||'#8394a9'}}/>{status(key)}<strong className="ms-auto">{n}</strong></li>)}</ul>
        </div>
      </section>
    </div>:<Status ar={ar} error={report?.error} retry={refresh}/>}
    <section className={panel}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">{ar?'أحدث الطلبات':'Recent orders'}</h2>
        <Link className="flex items-center gap-2 text-sm font-bold text-blue-700 hover:underline" href={href('orders')}>{ar?'كل الطلبات':'All orders'}<ArrowLeft className="ltr:rotate-180" size={15}/></Link>
      </div>
      {!recent?.data?<Status ar={ar} error={recent?.error} retry={refresh}/>:recent.data.orders.length?
      <div className="overflow-x-auto"><table className="w-full text-start text-sm">
        <thead className="bg-slate-50 text-slate-600"><tr>{(ar?['الطلب','المتجر','التاريخ','القيمة','الحالة']:['Order','Shop','Date','Total','Status']).map(x=><th key={x} className="whitespace-nowrap p-3 text-start">{x}</th>)}</tr></thead>
        <tbody>{recent.data.orders.slice(0,5).map(o=><tr key={o._id} className="border-t border-slate-100">
          <td className="p-3"><bdi dir="ltr">#{o._id.slice(-6)}</bdi></td><td className="p-3">{o.shop?.name||'—'}</td>
          <td className="whitespace-nowrap p-3">{new Date(o.createdAt).toLocaleDateString(lang,{timeZone:zone})}</td>
          <td className="whitespace-nowrap p-3">{numbers.format(o.total)} ₪</td>
          <td className="whitespace-nowrap p-3"><span className="me-2 inline-block size-2 rounded-full" style={{background:colors[o.status]||'#8394a9'}}/>{status(o.status)}</td>
        </tr>)}</tbody>
      </table></div>:<p className="py-6 text-center text-slate-500">{ar?'لا توجد طلبات حتى الآن':'No orders yet'}</p>}
    </section>
  </>;
}

'use client';
import {useEffect,useState} from 'react';
import api from '@/lib/api';
import {errorMessage} from '@/lib/errors';
import {orderStatus} from '@/lib/orders';
import {useAuthStore} from '@/store/useAuthStore';

type Shop={_id:string;name:string};
interface Report {
 period:{from:string;to:string;groupBy:string};generatedAt:string;shop?:Shop;
 orders:{placed:number;pickup:number;delivery:number;byStatus:Record<string,number>};
 completed:{orders:number;itemsValue:number;deliveryFees:number;total:number;averageOrder:number};
 cancelled:{byCustomer:number;bySeller:number;byAdmin:number;unknown:number};
 timeline:{date:string;placed:number;completed:number;completedTotal:number}[];
 products:{productName:string;productNameAr:string;quantity:number;unit?:string;value:number}[];
 deliveryAreas?:{area:{name:string;nameAr:string}|null;orders:number;fees:number}[];
 customers?:{total:number;returning:number};shops?:{shop:Shop|null;orders:number;completedTotal:number}[];
}
function Table({title,columns,rows}:{title:string;columns:string[];rows:(string|number)[][]}) {
 if(!rows.length)return null;
 return <section><h3 className="my-2 font-bold">{title}</h3><div className="overflow-x-auto"><table className="w-full text-start text-sm"><thead><tr>{columns.map(c=><th className="border-b p-2 text-start" key={c}>{c}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j} className="border-b p-2">{v}</td>)}</tr>)}</tbody></table></div></section>;
}
export default function PeriodReport({lang,role}:{lang:string;role:'customer'|'seller'|'admin'}) {
 const ar=lang==='ar',t=(a:string,b:string)=>ar?a:b;
 const title=role==='customer'?t('تقرير طلباتي','My orders report'):role==='admin'?t('التقرير المالي للمنصة','Marketplace financial report'):t('تقرير مبيعات المتجر','Shop sales report');
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Gaza',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const [from,setFrom]=useState(today.slice(0,8)+'01'),[to,setTo]=useState(today),[shop,setShop]=useState(''),[shops,setShops]=useState<Shop[]>([]);
 const [search,setSearch]=useState(''),[shopError,setShopError]=useState(''),[attempt,retry]=useState(0);
 const token=useAuthStore(s=>s.token),user=useAuthStore(s=>s.user);
 const days=(Date.parse(to+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000;
 const valid=Number.isFinite(days)&&days>=0&&days<=365&&to<=today;
 const key=JSON.stringify([role,token,from,to,shop,attempt]);
 const [response,setResponse]=useState<{key:string;data?:Report;error?:string}>();
 useEffect(()=>{if(role==='customer'||user?.role!==role)return;
   const c=new AbortController();const timer=setTimeout(()=>api.get('/'+role+'/shops',{params:role==='admin'?{q:search,limit:50}:undefined,signal:c.signal}).then(r=>{setShops(r.data.shops);setShopError('');}).catch(e=>{if(!c.signal.aborted)setShopError(errorMessage(e));}),180);
   return ()=>{clearTimeout(timer);c.abort();};
 },[role,user?.role,search,attempt]);
 useEffect(()=>{if(user?.role!==role||!valid)return;
   const c=new AbortController();api.get<Report>(role==='customer'?'/orders/report':'/'+role+'/reports',{params:{from,to,shop:shop||undefined},signal:c.signal})
    .then(r=>{if(!c.signal.aborted)setResponse({key,data:r.data});}).catch(e=>{if(!c.signal.aborted)setResponse({key,error:errorMessage(e)});});return ()=>c.abort();
 },[key,user?.role,role,from,to,shop,valid]);
 if(user?.role!==role)return null;
 const data=response?.key===key?response.data:undefined,error=response?.key===key?response.error:'';
 const maximum=Math.max(1,...(data?.timeline || []).map(row=>row.placed));
 const money=(n:number)=>new Intl.NumberFormat(lang,{style:'currency',currency:'ILS'}).format(n);
 function preset(previous:boolean){const date=new Date(today+'T12:00:00Z');date.setUTCDate(1);if(previous){date.setUTCDate(0);setTo(date.toISOString().slice(0,10));}else setTo(today);setFrom(date.toISOString().slice(0,7)+'-01');}
 function print(){const old=document.title;document.title=title+' '+from+' '+to;window.addEventListener('afterprint',()=>{document.title=old;},{once:true});window.print();}
 return <article className="period-report space-y-5 rounded-xl bg-white p-5" dir={ar?'rtl':'ltr'}>
 <h2 className="text-2xl font-bold">{title}</h2><div className="report-controls flex flex-wrap items-end gap-3">
 <button onClick={()=>preset(false)}>{t('هذا الشهر','This month')}</button><button onClick={()=>preset(true)}>{t('الشهر السابق','Last month')}</button>
 <label>{t('من','From')} <input type="date" value={from} max={to||today} onChange={e=>setFrom(e.target.value)}/></label>
 <label>{t('إلى','To')} <input type="date" value={to} min={from} max={today} onChange={e=>setTo(e.target.value)}/></label>
 {role==='admin'&&<label>{t('ابحث عن متجر','Find shop')} <input value={search} onChange={e=>setSearch(e.target.value)}/></label>}
 {role!=='customer'&&<label>{t('المتجر','Shop')} <select value={shop} onChange={e=>setShop(e.target.value)}><option value="">{t('جميع المتاجر','All shops')}</option>{shops.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></label>}
 <button disabled={!data} onClick={print} className="rounded-lg bg-primary px-4 py-2 text-white">{t('طباعة / حفظ PDF','Print / Save PDF')}</button></div>
 {(error||shopError)&&<p role="alert">{error||shopError} <button onClick={()=>retry(n=>n+1)}>{t('إعادة المحاولة','Retry')}</button></p>}
 {!valid?<p role="alert">{t('اختر فترة صحيحة حتى سنة تنتهي اليوم أو قبله.','Choose a valid period of up to one year ending today or earlier.')}</p>:!data&&!error?<p role="status">{t('جارٍ تحميل التقرير…','Loading report…')}</p>:null}
 {data&&<><p>{data.shop?.name || (role==='customer'?user.name:t('جميع المتاجر','All shops'))} · <bdi>{data.period.from} — {data.period.to}</bdi> · {t('بتوقيت غزة','Gaza time')}</p>
 <p>{t('الفترة حسب تاريخ إنشاء الطلب. تُحتسب القيمة للطلبات المكتملة فقط.','The period uses the order placement date. Only completed orders contribute to the total.')}</p><p>{t('تاريخ الإصدار','Generated')} · {new Date(data.generatedAt).toLocaleString(lang,{timeZone:'Asia/Gaza'})}</p>
 {!data.orders.placed?<p>{t('لا توجد طلبات في هذه الفترة','No orders in this period')}</p>:<>
 <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[
 [t('الطلبات','Orders placed'),data.orders.placed],[t('قيمة المنتجات','Items value'),money(data.completed.itemsValue)],[t('رسوم التوصيل','Delivery fees'),money(data.completed.deliveryFees)],[t('مجموع الطلبات المكتملة','Completed order total'),money(data.completed.total)],
 [t('متوسط الطلب المكتمل','Average completed order'),money(data.completed.averageOrder)],[t('استلام','Pickup'),data.orders.pickup],[t('توصيل','Delivery'),data.orders.delivery],
 ...(data.customers?[[t('الزبائن','Customers'),data.customers.total],[t('طلبوا أكثر من مرة','Returning customers'),data.customers.returning]]:[])].map(([label,v])=><div key={label} className="rounded-lg bg-slate-50 p-3"><dt>{label}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
 <Table title={t('حالات الطلبات','Order statuses')} columns={[t('الحالة','Status'),t('العدد','Count')]} rows={Object.entries(data.orders.byStatus).map(([s,n])=>[s==='completed'?t('مكتمل','Completed'):s==='ready'?t('جاهز','Ready'):orderStatus(s,ar),n])}/>
 <Table title={t('الإلغاءات','Cancellations')} columns={[t('الجهة','By'),t('العدد','Count')]} rows={[[t('الزبون','Customer'),data.cancelled.byCustomer],[t('المتجر','Shop'),data.cancelled.bySeller],[t('الإدارة','Admin'),data.cancelled.byAdmin],[t('غير مسجل','Unknown'),data.cancelled.unknown]]}/>
 <figure><figcaption>{t('عدد الطلبات خلال الفترة','Orders placed during the period')}</figcaption>
 <svg viewBox="0 0 640 92" className="w-full max-h-40" aria-hidden="true">{data.timeline.map((row,i)=>{
 const width=640/data.timeline.length,height=84*row.placed/maximum;
 return <rect key={row.date} x={i*width} y={88-height} width={width*.8} height={height} fill="#244a78"/>;
 })}</svg></figure>
 <Table title={t('الطلبات حسب تاريخ إنشائها','Orders by placement date')} columns={[t('الفترة','Period'),t('الطلبات','Placed'),t('مكتملة','Completed'),t('المجموع','Completed total')]} rows={data.timeline.map(r=>[r.date,r.placed,r.completed,money(r.completedTotal)])}/>
 <Table title={role==='customer'?t('ما اشتريته','Products I bought'):t('المنتجات المباعة','Products sold')} columns={[t('المنتج','Product'),t('الكمية','Quantity'),t('الوحدة','Unit'),t('القيمة','Value')]} rows={data.products.map(p=>[ar?p.productNameAr||p.productName:p.productName,p.quantity,p.unit||'—',money(p.value)])}/>
 <Table title={t('التوصيلات حسب المنطقة','Deliveries by area')} columns={[t('المنطقة','Area'),t('الطلبات','Orders'),t('الرسوم','Fees')]} rows={(data.deliveryAreas||[]).map(a=>[(ar?a.area?.nameAr:a.area?.name)||'—',a.orders,money(a.fees)])}/>
 <Table title={role==='customer'?t('أين أتسوق','Where I buy'):t('المتاجر الأكثر نشاطًا','Top shops')} columns={[t('المتجر','Shop'),t('الطلبات','Orders'),t('قيمة المكتملة','Completed total')]} rows={(data.shops||[]).map(s=>[s.shop?.name||'—',s.orders,money(s.completedTotal)])}/></>}</>}</article>;
}
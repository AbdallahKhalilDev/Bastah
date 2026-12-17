'use client';
import {useEffect,useState} from 'react';
import api from '@/lib/api';
import {errorMessage} from '@/lib/errors';

export function readZones(form: FormData) {
  const fees=form.getAll('zoneFee');
  return form.getAll('zoneArea').map((area,i)=>({area:String(area),fee:Number(fees[i])}));
}
export default function DeliveryZonesInput({ar}:{ar:boolean}) {
  const [areas,setAreas]=useState<{_id:string;name:string;nameAr:string}[]>([]);
  const [rows,setRows]=useState<{area:string;fee:string}[]>([]), [error,setError]=useState(''), [attempt,retry]=useState(0);
  useEffect(()=>{const controller=new AbortController();
    api.get('/areas',{signal:controller.signal}).then(r=>{setAreas(r.data.areas);setError('');}).catch(e=>{if(!controller.signal.aborted)setError(errorMessage(e));});
    return ()=>controller.abort();
  },[attempt]);
  return <fieldset className="col-span-full space-y-2"><legend className="font-bold">{ar?'التوصيل':'Delivery'}</legend>
    {!rows.length && <p>{ar?'استلام من المتجر فقط':'Pickup only'}</p>}
    {error && <button type="button" onClick={()=>retry(n=>n+1)}>{error} · {ar?'إعادة المحاولة':'Retry'}</button>}
    {rows.map(({area,fee},i)=><div key={i} className="flex flex-wrap gap-2"><select name="zoneArea" aria-label={ar?'المنطقة':'Area'} required value={area} onChange={e=>setRows(rows.map((v,j)=>i===j?{...v,area:e.target.value}:v))}>
      <option value="">—</option>{areas.map(a=><option disabled={rows.some(r=>r.area===a._id)&&area!==a._id} value={a._id} key={a._id}>{ar?a.nameAr:a.name}</option>)}</select>
      <label>{ar?'الرسوم ₪':'Fee ₪'} <input className="w-20 rounded border" name="zoneFee" type="number" min="0" required step=".01" value={fee} onChange={e=>setRows(rows.map((r,j)=>j===i?{...r,fee:e.target.value}:r))}/></label>
      <button type="button" onClick={()=>setRows(rows.filter((_,j)=>j!==i))}>{ar?'إزالة':'Remove'}</button></div>)}
    <button type="button" className="underline" disabled={rows.length>=Math.min(60,areas.length)} onClick={()=>setRows([...rows,{area:'',fee:'0'}])}>{ar?'إضافة منطقة توصيل':'Add delivery area'}</button></fieldset>;
}
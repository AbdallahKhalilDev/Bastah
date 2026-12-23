'use client';
import {useEffect, useState} from 'react';
import {Plus, Trash2} from 'lucide-react';
import api from '@/lib/api';
import {errorMessage} from '@/lib/errors';

export function readZones(form: FormData) {
  const fees=form.getAll('zoneFee');
  return form.getAll('zoneArea').map((area,i)=>({area:String(area),fee:Number(fees[i])}));
}

type Area = { _id: string; name: string; nameAr: string };
type Zone = { area: string; fee: string };

export default function DeliveryZonesInput({ar, disabled = false}: {ar: boolean; disabled?: boolean}) {
  const [areas, setAreas] = useState<Area[]>();
  const [rows, setRows] = useState<Zone[]>([]);
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.get<{areas: Area[]}>('/areas', {signal: controller.signal}).then(({data}) => {
      if (!controller.signal.aborted) setAreas(data.areas);
    }).catch(e => {
      if (!controller.signal.aborted) setError(errorMessage(e));
    });
    return () => controller.abort();
  }, [attempt]);

  function update(index: number, changes: Partial<Zone>) {
    setRows(current => current.map((row, i) => i === index ? {...row, ...changes} : row));
  }

  const field = 'mt-1.5 block h-11 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3 text-base text-slate-900 transition-colors focus:border-primary focus:bg-white';
  return <fieldset disabled={disabled} className="col-span-full min-w-0 border-t border-slate-200 pt-3 text-primary">
    <legend className="pe-3 text-lg font-bold">{ar ? 'التوصيل' : 'Delivery'}</legend>
    <div className="@container space-y-4">
      {!rows.length && <p className="text-sm text-slate-600">
        {ar ? 'الاستلام من المتجر فقط. لتوفير التوصيل، أضف منطقة وحدّد رسومها.' : 'Pickup only. To offer delivery, add an area and its fee.'}
      </p>}
      {error ? <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
        {error} <button type="button" className="font-bold underline" onClick={() => {setError(''); retry(n => n + 1);}}>
          {ar ? 'إعادة المحاولة' : 'Retry'}
        </button>
      </div> : !areas ? <p role="status" className="text-sm text-slate-500">{ar ? 'جارٍ تحميل المناطق…' : 'Loading areas…'}</p>
      : areas.length === 0 ? <p className="text-sm text-slate-500">{ar ? 'لا توجد مناطق توصيل متاحة حاليًا.' : 'No delivery areas are available yet.'}</p>
      : <>
        {rows.map(({area, fee}, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 border-b border-slate-100 pb-4 @min-[26rem]:grid-cols-[minmax(0,1fr)_9rem_auto]">
            <label className="col-span-full text-sm font-medium @min-[26rem]:col-span-1">
              {ar ? 'منطقة التوصيل' : 'Delivery area'}
              <select className={field} name="zoneArea" required value={area} onChange={e => update(i, {area: e.target.value})}>
                <option value="" disabled>{ar ? 'اختر المنطقة' : 'Select an area'}</option>
                {areas.map(a => <option key={a._id} value={a._id} disabled={area !== a._id && rows.some(r => r.area === a._id)}>
                  {ar ? a.nameAr || a.name : a.name || a.nameAr}
                </option>)}
              </select>
            </label>
            <label className="text-sm font-medium">
              {ar ? 'رسوم التوصيل (₪)' : 'Delivery fee (₪)'}
              <input className={field} name="zoneFee" type="number" inputMode="decimal" required min="0" step="0.01" value={fee} onChange={e => update(i, {fee: e.target.value})}/>
            </label>
            <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))}
              aria-label={(ar ? 'إزالة منطقة التوصيل ' : 'Remove delivery area ') + (i + 1)}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-red-100 px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-50">
              <Trash2 size={16} aria-hidden="true"/>{ar ? 'إزالة' : 'Remove'}
            </button>
          </div>
        ))}
        {rows.length < Math.min(60, areas.length) && <button type="button" onClick={() => setRows([...rows, {area: '', fee: '0'}])}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-blue-50/60 px-4 py-2 text-sm font-bold transition-colors hover:bg-blue-100">
          <Plus size={17} aria-hidden="true"/>{ar ? 'إضافة منطقة توصيل' : 'Add delivery area'}
        </button>}
      </>}
    </div>
  </fieldset>;
}

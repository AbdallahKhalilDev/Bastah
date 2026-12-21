'use client';

import { useRouter } from 'next/navigation';

interface Props {
  areas: { _id: string; name: string; nameAr: string }[];
  selected: string;
  lang: string;
  owner?: string;
}

export default function DeliveryAreaFilter({ areas, selected, lang, owner }: Props) {
  const router = useRouter();
  const ar = lang === 'ar';

  function selectArea(area: string) {
    const query = new URLSearchParams();
    if (owner) query.set('owner', owner);
    if (area) query.set('deliversTo', area);
    router.push('/' + lang + '/shops' + (query.size ? '?' + query : ''), { scroll: false });
  }

  return (
    <label className="flex flex-wrap items-center gap-3 text-sm text-primary">
      {ar ? 'منطقة التوصيل' : 'Delivery area'}
      <select key={selected} defaultValue={selected} onChange={event => selectArea(event.target.value)}
        className="min-h-11 max-w-full rounded-xl border border-slate-200 font-bold bg-white px-3">
        <option value="">{ar ? 'جميع المناطق' : 'All areas'}</option>
        {areas.map(area => <option key={area._id} value={area._id}>{ar ? area.nameAr : area.name}</option>)}
      </select>
    </label>
  );
}

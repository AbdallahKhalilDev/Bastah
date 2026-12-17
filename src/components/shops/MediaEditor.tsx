'use client';
import { confirmAction } from '@/components/ActionDialog';
import {useState} from 'react';
import Image from 'next/image';
import axios from 'axios';
import api from '@/lib/api';
import {errorMessage} from '@/lib/errors';
import {productImageSrc} from '@/lib/product-images';
export default function MediaEditor({ar,endpoint,value,locked,firstOnly,onChange}:{ar:boolean;endpoint:string;value?:string|null;locked?:boolean;firstOnly?:boolean;onChange:(url:string|null)=>void}) {
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const logo=endpoint.endsWith('/logo'), present=!!value && value!=='/images/products/default.jpg';
  if(firstOnly && present)return null;
  async function change(file?:File) {
    if(busy)return;
    if(file && (!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)){setMessage(ar?'اختر صورة JPG أو PNG أو WebP بحجم أقصاه 5 ميغابايت.':'Choose JPG, PNG or WebP up to 5 MB.');return;}
    setBusy(true);setMessage('');
    try {
      const body=new FormData();
      if(file)body.append('image',file);
      const {data}=file?await api.post(endpoint,body,{headers:{'Content-Type':undefined}}):await api.delete(endpoint);
      onChange(logo?data.shop.logoUrl:data.product.imageUrl);
    } catch(e){
      const wait=axios.isAxiosError(e)?Number(e.response?.headers['retry-after']):0;
      setMessage(errorMessage(e)+(wait>0?' · '+Math.ceil(wait/60)+(ar?' دقيقة':' min'):''));
      if(axios.isAxiosError(e)&&e.response?.data?.code==='image_changed'){
        try {const path=endpoint.slice(0,endpoint.lastIndexOf('/'));const {data}=await api.get(logo?path:path+'/listings');onChange(logo?data.shop.logoUrl:data.product.imageUrl);}catch{/* Keep the original error visible. */}
      }
    }finally{setBusy(false);}
  }
  return <div className="my-2 flex flex-wrap items-center gap-3 text-sm" aria-busy={busy}>
    {present && <Image unoptimized width={56} height={56} className="size-14 rounded-lg object-contain" src={productImageSrc({imageUrl:value})} alt={logo?(ar?'شعار المتجر':'Shop logo'):(ar?'صورة المنتج':'Product photo')}/>}
    <label>{logo?(ar?'شعار المتجر':'Shop logo'):(ar?'صورة المنتج':'Product photo')} <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||locked} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void change(file);}}/></label>
    {present && !firstOnly && <button type="button" disabled={busy} onClick={async ()=>{if(await confirmAction(ar, ar?'إزالة الصورة؟':'Remove this image?', {remove:true}))void change();}}>{ar?'إزالة':'Remove'}</button>}
    {busy && <span role="status">{ar?'جارٍ الحفظ…':'Saving…'}</span>}{message && <span role="alert">{message}</span>}</div>;
}
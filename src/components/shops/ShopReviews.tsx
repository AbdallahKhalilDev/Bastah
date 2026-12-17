'use client';
import { confirmAction } from '@/components/ActionDialog';

import api from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/useAuthStore';
import type { Review, ReviewReply } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';

export function ShopReply({reply, name, lang}: {reply: ReviewReply; name?: string; lang: string}) {
    const ar = lang === 'ar';
    return <blockquote className="mt-3 border-s-2 border-slate-300 bg-slate-50 p-3">
        <strong>{ar ? 'ردّ المتجر' : 'Store reply'} {name}</strong>
        <p className="whitespace-pre-wrap break-words">{reply.text}</p>
        <small>{new Date(reply.createdAt).toLocaleDateString(lang)}
            {reply.updatedAt !== reply.createdAt && (ar ? ' · معدّل' : ' · edited')}</small>
    </blockquote>;
}

interface Props { shop: string; name: string; lang: string; manage?: boolean; lockReason?: string }
interface Mine { eligible: boolean; review: Review | null }
const button = 'rounded-lg border px-3 py-2 text-sm font-bold';
export default function ShopReviews(props: Props) {
    const token = useAuthStore(state => state.token);
    return <Reviews key={[props.shop,token,props.manage].join(':')} {...props}/>;
}

function Reviews({shop, name, lang, manage, lockReason}: Props) {
    const ar = lang === 'ar';
    const role = useAuthStore(state => state.user?.role);
    const router = useRouter();
    const [mine,setMine] = useState<Mine | null>(null);
    const [mineError,setMineError] = useState('');
    const [list,setList] = useState<{reviews:Review[]; total:number} | null>(null);
    const [page,setPage] = useState(1), [revision,refresh] = useState(0);
    const [listError,setListError] = useState(''), [error,setError] = useState('');
    const [editing,setEditing] = useState<string | null>(null), [busy,setBusy] = useState(false);
    const endpoint = '/shops/' + shop + '/reviews';
    useEffect(() => {
        const controller = new AbortController();
        api.get(endpoint,{params:{page,limit:20},signal:controller.signal})
            .then(({data})=>{if (!controller.signal.aborted) {setList(data);setListError('');}})
            .catch(e=>{if (!controller.signal.aborted) setListError(errorMessage(e));});
        return () => controller.abort();
    },[endpoint,page,revision]);
    useEffect(() => {
        if (manage || role !== 'customer') return;
        const controller = new AbortController();
        api.get<Mine>(endpoint + '/mine',{signal:controller.signal})
            .then(({data})=>{if (!controller.signal.aborted) {setMine(data);setMineError('');}})
            .catch(e=>{if (!controller.signal.aborted) setMineError(errorMessage(e));});
        return () => controller.abort();
    },[endpoint,manage,role,revision]);

    async function change(action: () => Promise<unknown>) {
        if (busy) return;
        setBusy(true); setError('');
        try {
            await action();
            setEditing(null); setMine(null); setList(null); setPage(1); refresh(v=>v+1);
            router.refresh();
        } catch (failure) {
            setError(errorMessage(failure));
            if (axios.isAxiosError(failure) && failure.response?.data?.code === 'review_not_allowed') setMine({eligible:false,review:null});
            if (axios.isAxiosError(failure) && [404,409].includes(failure.response?.status ?? 0)) refresh(v=>v+1);
        } finally {setBusy(false);}
    }
    async function remove(id: string, reply = false) {
        const question = reply ? (ar ? 'حذف ردّ المتجر؟' : 'Delete shop reply?') : (ar ? 'حذف التقييم؟' : 'Delete review?');
        if (await confirmAction(ar, question, {remove:true})) void change(()=>api.delete('/reviews/'+id+(reply?'/reply':'')));
    }
    function saveReview(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        const body = {rating:Number(fields.get('rating')),comment:String(fields.get('comment') || '').trim()};
        void change(()=>mine?.review ? api.patch('/reviews/'+mine.review._id,body) : api.post(endpoint,body));
    }
    function content(review: Review) {
        return <><strong>{review.author?.name}</strong> <time className="text-sm text-muted" dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString(lang)}</time> <span>{review.rating} / 5</span>
            <p className="whitespace-pre-wrap break-words">{review.comment}</p>
            {review.reply && <ShopReply reply={review.reply} name={name} lang={lang}/>}</>;
    }
    const retry = <button className="underline" onClick={()=>refresh(v=>v+1)}>{ar?'إعادة المحاولة':'Retry'}</button>;
    return <section id="reviews" className="space-y-4 rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-bold">{ar ? 'تقييمات المتجر' : 'Shop reviews'}</h2>
        {error && <p role="alert">{error}</p>}
        {manage && lockReason !== undefined && <p role="status">{ar ? 'المتجر مقفل' : 'Shop locked'} · {lockReason}</p>}
        {!manage && !role && <Link className="underline" href={'/'+lang+'/auth?mode=login'}>{ar?'سجّل الدخول لتقييم هذا المتجر':'Sign in to review this shop'}</Link>}
        {!manage && role === 'customer' && <div className="space-y-3 rounded-xl bg-slate-50 p-4">
            {mineError ? <p role="alert">{mineError} {retry}</p> : !mine ? <p role="status">{ar?'جارٍ تحميل تقييمك…':'Loading your review…'}</p> :
            mine.review && editing !== mine.review._id ? <><h3 className="font-bold">{ar?'تقييمك':'Your review'}</h3>{content(mine.review)}
                <button disabled={busy} className={button} onClick={()=>setEditing(mine.review!._id)}>{ar?'تعديل':'Edit'}</button>{' '}
                <button disabled={busy} className={button} onClick={()=>remove(mine.review!._id)}>{ar?'حذف':'Delete'}</button></> :
            mine.eligible || mine.review ? <form key={mine.review?._id || 'new'} className="grid gap-3" onSubmit={saveReview}>
                <label>{ar?'التقييم من ٥':'Rating out of 5'} <select name="rating" required defaultValue={mine.review?.rating ?? ''}>
                    <option value="">{ar?'اختر':'Select'}</option>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>
                <label>{ar?'التعليق (اختياري)':'Comment (optional)'}<textarea name="comment" defaultValue={mine.review?.comment} className="block w-full rounded-lg border p-2"/></label>
                <div><button disabled={busy} className={button}>{ar?'حفظ التقييم':'Save review'}</button>
                    {editing && <button type="button" className="mx-3 underline" onClick={()=>setEditing(null)}>{ar?'تراجع':'Discard'}</button>}</div>
            </form> : <p>{ar?'يمكنك التقييم بعد اكتمال طلب لك من هذا المتجر أو إذا ألغى المتجر طلبك.':'You can review after this shop completes or cancels one of your orders.'}</p>}
        </div>}
        {listError ? <p role="alert">{listError} {retry}</p> : !list ? <p role="status">{ar?'جارٍ تحميل التقييمات…':'Loading reviews…'}</p> :
            <>{!list.reviews.length && <p>{ar?'لا توجد مراجعات منشورة.':'No published reviews.'}</p>}
            {list.reviews.filter(item=>manage || role !== 'customer' || mineError || item._id !== mine?.review?._id).map(item=><article key={item._id} className="space-y-2 border-t py-4">
                {content(item)}
                {(manage || role === 'admin') && <div className="flex flex-wrap items-center gap-3">
                    {manage && !item.reply && <span className="text-sm">{ar?'بانتظار الرد':'Unanswered'}</span>}
                    {manage && lockReason === undefined && <button disabled={busy} className={button} onClick={()=>setEditing(item._id)}>{item.reply ? (ar?'تعديل الرد':'Edit reply') : (ar?'ردّ':'Reply')}</button>}
                    {item.reply && <button disabled={busy} className={button} onClick={()=>remove(item._id,true)}>{ar?'حذف الرد':'Remove reply'}</button>}
                    {role === 'admin' && <button disabled={busy} className={button} onClick={()=>remove(item._id)}>{ar?'حذف التقييم':'Delete review'}</button>}
                </div>}
                {manage && lockReason === undefined && editing === item._id && <ReplyEditor lang={lang} busy={busy} initial={item.reply?.text || ''} cancel={()=>setEditing(null)}
                    save={text=>void change(()=>api.patch('/reviews/'+item._id+'/reply',{text}))}/>}
            </article>)}
            {(page>1 || page*20<list.total) && <nav className="flex items-center gap-4">
                <button disabled={page===1 || busy} onClick={()=>{setList(null);setEditing(null);setPage(page-1);}}>{ar?'السابق':'Previous'}</button>
                <span>{page}</span><button disabled={page*20>=list.total || busy} onClick={()=>{setList(null);setEditing(null);setPage(page+1);}}>{ar?'التالي':'Next'}</button></nav>}</>}
    </section>;
}

function ReplyEditor({lang,busy,initial,save,cancel}:{lang:string;busy:boolean;initial:string;save:(text:string)=>void;cancel:()=>void}) {
    const [text,setText] = useState(initial);
    const ar = lang === 'ar';
    return <form className="grid gap-2" onSubmit={e=>{e.preventDefault(); if(text.trim()) save(text.trim());}}>
        <label>{ar?'ردّ المتجر':'Shop reply'}<textarea className="block w-full rounded border p-2" maxLength={1000} required value={text} onChange={e=>setText(e.target.value)}/></label>
        <small>{text.length} / 1000</small><div><button className={button} disabled={busy || !text.trim()}>{ar?'حفظ الرد':'Save reply'}</button>
        <button type="button" className="mx-3 underline" onClick={cancel}>{ar?'تراجع':'Discard'}</button></div>
    </form>;
}

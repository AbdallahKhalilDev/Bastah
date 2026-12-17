'use client';
import { ask, confirmAction } from '@/components/ActionDialog';
import PeriodReport from './PeriodReport';
import AccountGate from '@/components/auth/AccountGate';
import api from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { actionLabel, orderStatus, orderStatusConflict, receiptIds } from '@/lib/orders';
import { useAuthStore } from '@/store/useAuthStore';
import type { Order } from '@/types';
import Link from 'next/link';
import { CircleCheck, RefreshCw } from 'lucide-react';
import OrderReceipt from './OrderReceipt';
import OrderSummary from './OrderSummary';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useEffect, useRef, useState } from 'react';
type OrderViewProps = {
    lang: string;
    ids?: string;
    shop?: string;
    seller?: boolean;
    confirmation?: boolean;
};

export default function OrdersView(props: OrderViewProps) {
    const {lang, shop, ids, seller = false} = props;
    const token = useAuthStore(s => s.token);
    return <AccountGate lang={lang} seller={seller} customer={!seller}><OrderList key={[token,shop,ids].join(':')} {...props}/></AccountGate>;
}
function OrderList({ lang, ids, shop, seller = false, confirmation = false }: OrderViewProps) {
    const ar = lang === 'ar', token = useAuthStore(s => s.token);
    const isAdmin = useAuthStore(s => s.user?.role === 'admin');
    const [reportOpen,setReportOpen]=useState(false);
    const [page, setPage] = useState(1), [version, setVersion] = useState(0), [busy, setBusy] = useState('');
    const [state, setState] = useState<{
        orders: Order[];
        total: number;
        loading: boolean;
        error: string;
    }>({ orders: [], total: 0, loading: true, error: '' });
    const changing = useRef(false);
    const revision = useRef(0);
    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        let timer: ReturnType<typeof setTimeout> | undefined;
        let tracking = !!ids && !seller && !confirmation;
        let fetching = false;
        function schedule() {
            clearTimeout(timer);
            if (active && tracking && document.visibilityState === 'visible')
                timer = setTimeout(load, 30000);
        }
        function visibilityChanged() {
            clearTimeout(timer);
            if (tracking && document.visibilityState === 'visible') void load();
        }
        const load = async () => {
            if (fetching) return;
            if (changing.current) { schedule(); return; }
            const started = revision.current;
            fetching = true;
            try {
                let orders: Order[], total: number;
                if (ids !== undefined) {
                    const list = receiptIds(ids.split(','));
                    if (!list)
                        throw new Error(ar ? 'تعذّر العثور على الطلب.' : 'Order not found.');
                    const result = await Promise.allSettled(list.map(id => api.get<{
                        order: Order;
                    }>('/orders/' + id, {signal: controller.signal})));
                    const failed = result.find(r => r.status === 'rejected');
                    orders = result.flatMap(r => r.status === 'fulfilled' ? [r.value.data.order] : []);
                    if (failed) {
                        if (!confirmation || !orders.length) throw failed.reason;
                        if (active && started === revision.current) setState({ orders, total: orders.length, loading: false,
                            error: ar ? 'تعذّر تحميل بعض الطلبات. اضغط تحديث لعرضها.' : 'Some orders could not be loaded. Refresh to try again.' });
                        return;
                    }
                    total = orders.length;
                }
                else {
                    const { data } = await api.get<{
                        orders: Order[];
                        total: number;
                    }>(seller ? '/orders/incoming' : '/orders', { signal: controller.signal, params: { page, limit: 20, shop: seller ? shop : undefined } });
                    orders = data.orders;
                    total = data.total;
                }
                if (!active || started !== revision.current) return;
                tracking = tracking && orders.some(order => !['completed', 'cancelled'].includes(order.status));
                if (active)
                    setState({ orders, total, loading: false, error: '' });
            }
            catch (error) {
                if (!active || started !== revision.current) return;
                const status = axios.isAxiosError(error) ? error.response?.status : undefined;
                const retryable = axios.isAxiosError(error) && (!status || status >= 500 || status === 429);
                tracking = tracking && retryable;
                setState(previous => ({
                    orders: tracking ? previous.orders : [], total: tracking ? previous.total : 0,
                    loading: false, error: ids !== undefined && status === 400 ? (ar ? 'تعذّر العثور على الطلب.' : 'Order not found.') : errorMessage(error),
                }));
            } finally {
                fetching = false;
                schedule();
            }
        };
        void load();
        if (tracking) document.addEventListener('visibilitychange', visibilityChanged);
        return () => {
            active = false;
            clearTimeout(timer);
            controller.abort();
            document.removeEventListener('visibilitychange', visibilityChanged);
        };
    }, [ids, page, shop, seller, token, version, ar, confirmation]);
    const refresh = () => { setState(s => ({ ...s, loading: true, error: '' })); setVersion(v => v + 1); };
    const change = async (id: string, status: string) => {
        if (changing.current || !state.orders.find(order => order._id === id)?.nextActions?.includes(status)) return;
        const reason = status === 'cancelled' ? (await ask(ar, ar ? 'سبب إلغاء الطلب (اختياري)' : 'Reason for cancellation (optional)', {input: 'optional', danger: true, action: ar ? 'إلغاء الطلب' : 'Cancel order'})) : '';
        if (reason === null) return;
        if (status !== 'cancelled' && !await confirmAction(ar, ar ? 'تأكيد تغيير حالة الطلب؟' : 'Confirm order status change?'))
            return;
        changing.current = true;
        revision.current += 1;
        setBusy(id);
        try {
            const { data } = await api.patch<{order: Order}>('/orders/' + id + '/status', { status, ...(reason.trim() && {cancelReason: reason.trim()}) });
            setState(s => ({...s, error: '', orders: s.orders.map(order => order._id === id ? data.order : order)}));
        }
        catch (error) {
            if (orderStatusConflict(error) || (axios.isAxiosError(error) && error.response?.status === 403)) {
                toast(ar ? 'تغيّرت حالة الطلب. راجع الحالة الحالية قبل اتخاذ إجراء آخر.' : 'This order changed. Review its current status before taking another action.');
                if (ids !== undefined) {
                    setState(s => ({ ...s, orders: [], loading: true, error: '' }));
                    setVersion(v => v + 1);
                } else {
                    try {
                        const { data } = await api.get<{ order: Order }>('/orders/' + id);
                        setState(s => ({ ...s, orders: s.orders.map(order => order._id === id ? data.order : order), error: '' }));
                    } catch (failure) {
                        setState(s => ({ ...s, orders: s.orders.filter(order => order._id !== id), error: errorMessage(failure) }));
                    }
                }
            } else {
                setState(s => ({ ...s, error: errorMessage(error) }));
            }
        }
        finally {
            changing.current = false;
            setBusy('');
        }
    };
    if (ids !== undefined) {
        return <div className="mx-auto max-w-4xl px-4 py-6 text-[#193658] sm:py-9">
            <Link className="inline-block pb-3 text-sm font-medium text-slate-600 hover:underline" href={'/'+lang+(isAdmin?'/admin/dashboard?section=orders':seller?'/seller/orders':'/orders')}>{ar?'عرض جميع الطلبات':'View all orders'}</Link>
            <div className="mb-5 flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold sm:text-3xl">{confirmation ? (ar ? 'تأكيد الشراء' : 'Order confirmation') : (ar?'تفاصيل الطلب':'Order details')}</h1>
                <button disabled={state.loading || !!busy} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold disabled:opacity-50" onClick={refresh}>
                    <RefreshCw size={15} aria-hidden/>{ar?'تحديث':'Refresh'}
                </button>
            </div>
            {confirmation && state.orders.length > 0 && <p role="status" className="mb-4 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 font-bold text-emerald-900">
                <CircleCheck size={22} aria-hidden/>{ar ? 'تم تسجيل طلبك. يمكنك تتبّع حالة كل طلب من هنا.' : 'Your order was placed. You can track each store order below.'}
            </p>}
            {state.error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-800">{state.error}{!confirmation && state.orders.length > 0 && <span className="block">{ar?'تظهر آخر حالة مؤكدة. اضغط تحديث للتحقق منها.':'Showing the last confirmed status. Refresh to check again.'}</span>}</p>}
            {state.loading ? <p role="status" className="p-5">{ar?'جارٍ تحميل الطلب…':'Loading order…'}</p> :
                <div className="space-y-4">{state.orders.map(order=>confirmation
                    ? <OrderSummary key={order._id} order={order} lang={lang} confirmation/>
                    : <OrderReceipt key={order._id} order={order} lang={lang} seller={seller} busy={!!busy} onChange={change}/>)}</div>}
        </div>;
    }
    return <div className="container mx-auto max-w-5xl px-4 py-10"><h1 className="text-3xl font-bold mb-6">{ar ? 'الطلبات' : 'Orders'}</h1>
 {!seller && <details className="mb-5" onToggle={e=>setReportOpen(e.currentTarget.open)}><summary className="cursor-pointer font-bold">{ar?'تقرير طلباتي':'My orders report'}</summary>{reportOpen && <PeriodReport lang={lang} role="customer"/>}</details>}
 <button className="mb-5 underline" disabled={!!busy || state.loading} onClick={refresh}>{ar ? 'تحديث' : 'Refresh'}</button>
 {state.error && <p role="alert" className="bg-red-50 p-4 rounded-xl mb-6">{state.error}</p>}
 {state.loading ? <p role="status">{ar ? 'جاري التحميل…' : 'Loading…'}</p> : <>
 {!state.orders.length && !state.error && <p>{ar ? 'لا توجد طلبات' : 'No orders'}</p>}
 <div className="space-y-4">{state.orders.map(order => !seller ? <OrderSummary key={order._id} order={order} lang={lang}/> : <article key={order._id} className="bg-white border rounded-2xl p-6">
 <div className="flex flex-wrap justify-between gap-4 mb-5"><h2 className="font-bold">{order.shop?.name} — {order._id.slice(-8)}</h2><strong>{orderStatus(order.status, ar, order.deliveryMethod)}</strong></div>
 <p className="text-sm text-slate-600"><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString(lang)}</time> · {order.deliveryMethod === 'delivery' ? (ar ? 'توصيل' : 'Delivery') : (ar ? 'استلام من المتجر' : 'Store pickup')}</p>
 <p className="mt-2 font-bold">{ar ? 'الإجمالي' : 'Total'} <bdi>{new Intl.NumberFormat(lang,{style:'currency',currency:'ILS'}).format(order.total)}</bdi></p>
 <div className="mt-4 flex flex-wrap items-center gap-3"><Link className="underline" href={'/' + lang + '/seller/orders?id=' + order._id}>{ar ? 'تفاصيل الطلب' : 'Order details'}</Link>
 {(order.nextActions ?? []).map(status => <button key={status} disabled={!!busy} className="border rounded-lg px-3 py-2" onClick={() => change(order._id, status)}>{actionLabel(status, ar, order.deliveryMethod)}</button>)}</div>
 </article>)}</div>
 {!ids && state.total > 20 && <nav className="flex justify-center gap-6 mt-8"><button disabled={!!busy || page <= 1} onClick={() => { setState(s => ({ ...s, loading: true })); setPage(p => p - 1); }}>{ar ? 'السابق' : 'Previous'}</button><span>{page} / {Math.ceil(state.total / 20)}</span><button disabled={!!busy || page >= Math.ceil(state.total / 20)} onClick={() => { setState(s => ({ ...s, loading: true })); setPage(p => p + 1); }}>{ar ? 'التالي' : 'Next'}</button></nav>}
 </>}</div>;
}

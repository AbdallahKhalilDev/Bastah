import Link from 'next/link';
import { orderStatus } from '@/lib/orders';
import type { Order } from '@/types';

export default function OrderSummary({ order, lang, confirmation = false }: { order: Order; lang: string; confirmation?: boolean }) {
    const ar = lang === 'ar';
    const money = new Intl.NumberFormat(ar ? 'ar-PS' : 'en', {
        style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2,
    });
    const tone = order.status === 'cancelled' ? 'bg-red-50 text-red-800' :
        order.status === 'completed' ? 'bg-emerald-50 text-emerald-800' : 'bg-blue-50 text-blue-800';

    return <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-[#193658]">
        <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-lg font-bold">{order.shop?.name || (ar ? 'طلب المتجر' : 'Store order')}</h2>
                <span className={'rounded-full px-3 py-1 text-sm font-bold ' + tone}>{orderStatus(order.status, ar, order.deliveryMethod)}</span>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-slate-600">
                <span>{ar ? 'رقم الطلب' : 'Order'} <bdi dir="ltr">{order._id.slice(-8)}</bdi></span>
                <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString(lang, {dateStyle: 'medium'})}</time>
            </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
            <p className="text-sm">{ar ? 'الإجمالي' : 'Total'} <bdi className="font-bold">{money.format(order.total)}</bdi></p>
            <Link className="rounded-lg bg-[#193658] px-4 py-2 text-sm font-bold text-white hover:underline"
                href={'/' + lang + '/orders?id=' + order._id}>
                {ar ? 'تتبّع الطلب' : 'Track order'}<span className="sr-only"> {order._id.slice(-8)}</span>
            </Link>
        </div>
        {confirmation && <ul className="w-full space-y-2 border-t border-slate-100 pt-3 text-sm">
            {order.items.map((item, index) => <li key={index} className="flex justify-between gap-3">
                <bdi className="break-words">{ar ? item.productNameAr || item.productName : item.productName || item.productNameAr}</bdi>
                <bdi className="shrink-0">{item.quantity} × {money.format(item.priceAtOrder)}</bdi>
            </li>)}
            <li className="flex justify-between gap-3 text-slate-600">
                {order.deliveryMethod === 'pickup' ? (ar ? 'استلام من المتجر' : 'Store pickup') : (ar ? 'رسوم التوصيل' : 'Delivery fee')}
                <bdi>{money.format(order.deliveryFee)}</bdi>
            </li>
        </ul>}
    </article>;
}

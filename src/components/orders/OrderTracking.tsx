import type { Order, OrderActor } from '@/types';
import { orderStatus } from '@/lib/orders';

export default function OrderTracking({order, ar}: {order: Order; ar: boolean}) {
    const history = order.statusHistory || [];
    const placed = ar ? 'تم تقديم الطلب' : 'Order placed';
    const entries = history.length ? history : [{status: 'pending', at: order.createdAt, by: null}];
    const actors: Record<OrderActor, string> = {
        customer: ar ? 'الزبون' : 'Customer', seller: ar ? 'المتجر' : 'Shop', admin: ar ? 'إدارة بسطة' : 'Bastah admin',
    };
    const date = new Intl.DateTimeFormat(ar ? 'ar-PS' : 'en', {dateStyle:'medium', timeStyle:'short', timeZone:'Asia/Gaza'});
    return <section className="border-b border-slate-100 bg-slate-50 px-5 py-5 sm:px-7">
        <h3 className="font-bold">{ar ? 'تتبّع الطلب' : 'Order tracking'}</h3>
        <p className="mt-2 text-sm font-semibold" role="status">{ar ? 'الحالة الحالية' : 'Current status'} · {orderStatus(order.status, ar, order.deliveryMethod)}
            {order.status === 'cancelled' && order.cancelledBy && <> · {actors[order.cancelledBy]}</>}
        </p>
        <ol className="mt-4 space-y-3 border-s-2 border-slate-200 ps-4">
            {entries.map((entry, index) => <li key={index} aria-current={entry.status === order.status ? 'step' : undefined} className="flex flex-wrap items-baseline gap-x-3 text-sm">
                <strong>{entry.status === 'pending' ? placed : orderStatus(entry.status, ar, order.deliveryMethod)}</strong>
                {entry.by && <span>{actors[entry.by]}</span>}
                {Number.isFinite(Date.parse(entry.at)) && <time dateTime={entry.at} className="text-muted">{date.format(new Date(entry.at))}</time>}
            </li>)}
        </ol>
        {order.status === 'cancelled' && order.cancelReason && <p className="mt-3 break-words text-sm">{ar ? 'سبب الإلغاء' : 'Cancellation reason'} · {order.cancelReason}</p>}
    </section>;
}

import Link from 'next/link';
import OrdersView from '@/components/orders/OrdersView';

export default async function OrdersPage({ params, searchParams }: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ id?: string; checkout?: string }>;
}) {
  const [{ lang }, { id, checkout }] = await Promise.all([params, searchParams]);
  const ar = lang === 'ar';
  const reviewOrders = checkout === 'cart_changed' || checkout === 'cart_empty' || checkout === 'check_receipts';
  return <>
    {reviewOrders && <p role="status" className="mx-auto mt-4 max-w-5xl rounded-xl bg-amber-50 p-4">
      {ar ? 'راجع أحدث طلباتك قبل محاولة الشراء مرة أخرى.' : 'Check your latest orders before trying checkout again.'}
      {' '}<Link className="underline" href={'/'+lang+'/cart'}>{ar ? 'مراجعة السلة' : 'Review cart'}</Link>
    </p>}
    <OrdersView lang={lang} ids={typeof id === 'string' ? id : undefined}/>
  </>;
}


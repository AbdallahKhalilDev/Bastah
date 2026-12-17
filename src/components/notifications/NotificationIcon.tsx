import { Bell, CircleCheck, CircleX, ClipboardCheck, MessageCircle, ReceiptText, ShoppingBag, Tag, Truck, type LucideIcon } from 'lucide-react';
import type { NotificationItem } from '@/store/useNotificationStore';
import { createElement } from 'react';

const events = new Map<string, LucideIcon>([
  ['accepted', ClipboardCheck], ['ready', ShoppingBag], ['ready_for_pickup', ShoppingBag],
  ['out_for_delivery', Truck], ['completed', CircleCheck], ['delivered', CircleCheck],
  ['cancelled', CircleX], ['review_reply', MessageCircle], ['new_review', MessageCircle],
  ['price_drop', Tag], ['back_in_stock', ShoppingBag],
]);

export default function NotificationIcon({item}: {item: NotificationItem}) {
  const event = item.event?.toLowerCase().replace(/^order_/, '');
  const Icon = events.get(event) ?? (item.type === 'order' ? ReceiptText : item.type === 'offer' ? Tag : Bell);
  const color = Icon === CircleCheck ? 'text-emerald-700' : Icon === CircleX ? 'text-red-700' : 'text-[#1a365d]';
  return createElement(Icon, { 'aria-hidden': true, size: 18, strokeWidth: 1.8, className: `mt-0.5 shrink-0 ${color}` });
}

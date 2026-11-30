import axios from 'axios';

// The confirmation page reads up to twenty individual receipts from one URL.
export function receiptIds(values: unknown): string[] | null {
    if (!Array.isArray(values) || !values.length || values.some(id => typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id))) return null;
    const ids = [...new Set<string>(values)];
    return ids.length <= 20 ? ids : null;
}

type DeliveryQuote = { state: 'priced'; fee: number } | { state: 'select-area' | 'unverified' | 'outside-zone'; fee: null };

export function deliveryQuote(method: 'pickup' | 'delivery', areaId: string,
    zones?: {area: { _id: string } | null; fee: number}[]): DeliveryQuote {
    if (method === 'pickup') return {state: 'priced', fee: 0};
    if (!areaId) return {state: 'select-area', fee: null};
    if (!zones) return {state: 'unverified', fee: null};
    const zone = zones.find(zone => zone.area?._id === areaId);
    if (!zone) return {state: 'outside-zone', fee: null};
    if (!Number.isFinite(zone.fee) || zone.fee < 0) return {state: 'unverified', fee: null};
    return {state: 'priced', fee: zone.fee};
}

export function checkoutRecovery(error: unknown) {
    if (!axios.isAxiosError<{code?: string}>(error)) return 'none';
    const response = error.response;
    if (!response || response.status >= 500) return 'check-orders';
    const code = response.data?.code;
    if ((response.status === 400 && code === 'cart_empty') || (response.status === 409 && code === 'cart_changed')) return code;
    if (response.status === 409) return 'refresh-cart';
    if (response.status === 400) return 'review-input';
    return 'none';
}

export function orderStatusConflict(error: unknown) {
    return axios.isAxiosError(error) && error.response?.status === 409;
}

export const orderStatus = (status: string, ar: boolean) => ar ? ({ pending: 'قيد الانتظار', accepted: 'تم القبول', ready: 'جاهز', delivering: 'جاري التوصيل', completed: 'مكتمل', cancelled: 'ملغي' } as Record<string, string>)[status] || status : status;
export function nextStatuses(status: string, delivery: boolean): string[] {
    switch (status) {
        case 'pending': return ['accepted', 'cancelled'];
        case 'accepted': return ['ready', 'cancelled'];
        case 'ready': return [delivery ? 'delivering' : 'completed', 'cancelled'];
        case 'delivering': return ['completed', 'cancelled'];
        default: return [];
    }
}

export function orderSteps(delivery: boolean): string[] {
    return delivery ? ['pending', 'accepted', 'ready', 'delivering', 'completed'] : ['pending', 'accepted', 'ready', 'completed'];
}

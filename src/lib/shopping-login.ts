const objectId = /^[a-f0-9]{24}$/i;

export function shoppingLogin(lang: string, product: string, listing?: string) {
    return '/' + lang + '/auth?' + new URLSearchParams({ mode: 'login', product, ...(listing && {listing}) });
}

export function afterCustomerLogin(lang: string, search: string) {
    const params = new URLSearchParams(search);
    const product = params.get('product') || '';
    const listing = params.get('listing') || '';
    const back = params.get('next') || '';
    if (/^\/(?:ai|cart|checkout|orders|notifications|wishlist|profile(?:\/edit)?)(?:\?[^#]*)?$/.test(back)) return '/' + lang + back;
    if (!objectId.test(product)) return '/' + lang;
    if (!objectId.test(listing)) return '/' + lang + '/products/' + product;
    return '/' + lang + '/products/' + product + '?listing=' + listing + '#listing-' + listing;
}

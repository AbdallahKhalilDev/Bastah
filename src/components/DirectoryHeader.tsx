import Link from 'next/link';

type Props = {
  lang: string;
  section: 'products' | 'shops';
};

export default function DirectoryHeader({lang, section}: Props) {
  const ar = lang === 'ar';
  const products = section === 'products';
  const title = products ? (ar ? 'المنتجات' : 'Products') : (ar ? 'المتاجر' : 'Shops');

  if (!products) return (
    <header className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#174275] via-[#103668] to-[#061f40] text-white sm:flex sm:min-h-[clamp(11rem,15vw,14rem)] sm:items-center">
      <div className="px-5 pt-5 sm:w-[48%] sm:py-7 sm:ps-[5%]">
        <nav aria-label={ar ? 'مسار الصفحة' : 'Breadcrumb'} className="mb-3 flex gap-2 text-sm text-blue-100">
          <Link href={'/'+lang} className="transition-colors hover:text-white">{ar ? 'الرئيسية' : 'Home'}</Link>
          <span aria-hidden>/</span><span aria-current="page">{title}</span>
        </nav>
        <h1 className="text-3xl font-extrabold leading-tight md:text-4xl lg:text-5xl">
          {ar ? 'دليل ' : 'Local '}<span className="bg-linear-to-b from-[#ffe4a4] to-[#ffaf26] bg-clip-text text-transparent">{title}</span>
        </h1>
        <p className="mt-2 text-sm text-blue-50 sm:text-base lg:text-lg">{ar ? 'اكتشف المتاجر التي توصل إلى منطقتك.' : 'Find shops that deliver to your area.'}</p>
      </div>
      <div aria-hidden className="pointer-events-none relative -z-10 mt-1 aspect-[3.6] bg-[url('/images/shop-map.svg')] bg-size-[100%_auto] bg-center bg-no-repeat [mask-image:linear-gradient(transparent,black_22%)] sm:absolute sm:inset-y-0 sm:end-0 sm:mt-0 sm:aspect-auto sm:w-[58%] sm:bg-cover sm:[mask-image:linear-gradient(to_right,black_52%,transparent_98%)] ltr:-scale-x-100"/>
    </header>
  );

  return <header className="relative isolate flex flex-col justify-between gap-5 overflow-hidden rounded-3xl bg-linear-to-br from-[#081324] to-[#1a3d66] px-5 py-6 text-white sm:p-8 lg:flex-row lg:items-center lg:px-10">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-[#174275] via-[#103668] to-[#061f40] ltr:-scale-x-100">
      <div className="bg-[url('/images/products-banner.svg')] absolute inset-0 bg-size-[auto_100%] bg-left-bottom bg-no-repeat [mask-image:linear-gradient(to_right,black_25%,transparent_66%)] max-sm:bg-size-[auto_40%] sm:max-lg:bg-size-[auto_78%]"/>
    </div>
    <div className="max-sm:pb-16 sm:max-w-[56%]">
      <nav className="mb-3 flex gap-2 text-sm text-blue-100" aria-label={ar ? 'مسار الصفحة' : 'Breadcrumb'}>
        <Link className="hover:text-amber-300" href={'/'+lang}>{ar ? 'الرئيسية' : 'Home'}</Link>
        <span aria-hidden>/</span><span aria-current="page">{title}</span>
      </nav>
      <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
        {ar ? 'جميع ' : 'All '}
        <span className="bg-linear-to-b from-[#ffe4a4] to-[#ffaf26] bg-clip-text text-transparent">{title}</span>
      </h1>
      <p className="mt-2 text-sm text-blue-50 sm:text-base">{ar ? 'قارن عروض المتاجر واختر السعر الأنسب لك.' : 'Compare offers and find your best price.'}</p>
    </div>
  </header>;
}

import Categories from '@/components/home/Categories';
import OfferList from '@/components/offers/OfferList';
import FeaturedStores from '@/components/home/FeaturedStores';
import Hero from '@/components/home/Hero';
import NewArrivals from '@/components/home/NewArrivals';
import TrendingProducts from '@/components/home/TrendingProducts';
import { getDictionary } from '@/i18n/dictionaries';

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const resolvedParams = await params;
  const lang = resolvedParams.lang as 'en' | 'ar';
  const dict = await getDictionary(lang);

  return (
    <>
      <Hero dict={dict} lang={lang} />
      <Categories dict={dict} lang={lang} />
      <OfferList lang={lang} preview />
      <TrendingProducts dict={dict} lang={lang} />
      <NewArrivals dict={dict} lang={lang} />
      <FeaturedStores dict={dict} lang={lang} />
    </>
  );
}

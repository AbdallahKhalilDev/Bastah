import AuthContainer from '@/components/auth/AuthContainer';
import { getDictionary } from '@/i18n/dictionaries';

export default async function AuthPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ mode?: string; product?:string; listing?:string }> ;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const lang = resolvedParams.lang as 'en' | 'ar';
  const dict = await getDictionary(lang);
  
  const initialMode = resolvedSearchParams.mode === 'signup' ? 'signup' : 'login';

  return (
    <div className="bg-gray-50/50">
      <AuthContainer key={initialMode} dict={dict} lang={lang} initialMode={initialMode} fromProduct={/^[a-f0-9]{24}$/i.test(resolvedSearchParams.product || '') && /^[a-f0-9]{24}$/i.test(resolvedSearchParams.listing || '')} />
    </div>
  );
}

import { redirect } from 'next/navigation';

// Keep previously bookmarked admin links working.
export default async function AdminLoginPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  redirect('/' + lang + '/auth?mode=login');
}

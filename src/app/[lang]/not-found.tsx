'use client';
import { usePathname } from 'next/navigation';

export default function NotFound() {
    const ar = usePathname().split('/')[1] === 'ar';
    return <div className="p-12 text-center"><h1>{ar ? 'الصفحة غير موجودة' : 'Page not found'}</h1></div>;
}

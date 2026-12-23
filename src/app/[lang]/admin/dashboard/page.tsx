'use client';
import { ask, confirmAction } from '@/components/ActionDialog';
import { use, useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import AccountForm from '@/components/admin/AccountForm';
import AdminCenter from '@/components/admin/AdminCenter';
import Link from 'next/link';
import api from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';

type Account = User & { id: string; status: 'active' | 'suspended' };

export default function AdminDashboard({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{section?:string}> }) {
    const { lang } = use(params);
    const {section} = use(searchParams);
    return <AdminCenter initialSection={section} lang={lang}><Accounts lang={lang}/></AdminCenter>;
}
function Accounts({lang}:{lang:string}) {
    const ar = lang === 'ar';
    const { user, isLoading, token } = useAuthStore();
    const [editId,setEditId]=useState('');
    const [users, setUsers] = useState<Account[]>([]);
    const [loaded,setLoaded]=useState('');
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [query, setQuery] = useState('');
    const [role, setRole] = useState('');
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [version, setVersion] = useState(0);
    const request=JSON.stringify([query,role,status,page,version]);
    const loading=loaded!==request;
    useEffect(() => {
        if (!token || user?.role !== 'admin') return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const { data } = await api.get('/admin/users', { params: { q: query || undefined, page, limit:20, role: role || undefined, status: status || undefined }, signal: controller.signal });
                if(controller.signal.aborted)return;
                setUsers(data.users.map((u:User)=>({...u,id:u.id||u._id})));
                setTotal(data.total);
                setError('');
            } catch (e) { if (!controller.signal.aborted) {setUsers([]);setTotal(0);setError(errorMessage(e));} }
            finally { if(!controller.signal.aborted)setLoaded(request); }
        }, 200);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [query, role, status, token, user?.role, page, version, request]);
    if (isLoading) return <p className="p-8">{ar ? 'جارٍ التحميل…' : 'Loading…'}</p>;
    if (user?.role !== 'admin') return <Link className="block p-8 underline" href={'/' + lang + '/auth?mode=login'}>{ar ? 'دخول الإدارة' : 'Admin login'}</Link>;

    async function changeStatus(account: Account) {
        const suspend = account.status === 'active';
        const reason = suspend ? (await ask(ar, ar ? 'سبب تعليق الحساب' : 'Reason for suspension', {input: 'required', danger: true}))?.trim() : undefined;
        if (suspend && !reason) return;
        if (!suspend && !await confirmAction(ar, ar ? 'إعادة تفعيل الحساب؟' : 'Reactivate account?')) return;
        setBusy(true);
        try {
            await api.patch('/admin/users/' + account.id + '/status', { status: suspend ? 'suspended' : 'active', reason });
            setVersion(v => v + 1);
        } catch (e) { setError(errorMessage(e)); }
        finally { setBusy(false); }
    }
    const input = 'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm transition hover:border-blue-300';
    const roles = ar?{admin:'مدير',seller:'تاجر',customer:'زبون'}:{admin:'Admin',seller:'Seller',customer:'Customer'};
    function edit(id:string){setEditId(id);window.scrollTo(0,0);}
    return <section className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{ar?'عدد الحسابات':'Accounts'} <span className="ms-1 text-slate-500">{loading?'…':total}</span></p>
            <button onClick={()=>edit('new')} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-[#29517e]"><UserPlus size={17}/>{ar?'إنشاء حساب':'Create account'}</button>
        </header>
        {editId && <AccountForm key={editId} id={editId} ar={ar} onClose={()=>setEditId('')} onSaved={()=>{setEditId('');setVersion(v=>v+1);}}/>}
        <div className="flex flex-wrap gap-3">
            <input className={input+" grow basis-60"} aria-label={ar ? 'بحث' : 'Search'} placeholder={ar ? 'اسم أو بريد أو هاتف' : 'Name, email or phone'} value={query} onChange={e => {setQuery(e.target.value); setPage(1);}}/>
            <select className={input+" max-sm:grow"} aria-label={ar ? 'نوع الحساب' : 'Role'} value={role} onChange={e => {setRole(e.target.value); setPage(1);}}>
                <option value="">{ar ? 'كل الحسابات' : 'All roles'}</option><option value="customer">{ar ? 'زبون' : 'Customer'}</option><option value="seller">{ar ? 'تاجر' : 'Seller'}</option><option value="admin">{ar ? 'أدمن' : 'Admin'}</option>
            </select>
            <select className={input+" max-sm:grow"} aria-label={ar ? 'الحالة' : 'Status'} value={status} onChange={e => {setStatus(e.target.value); setPage(1);}}>
                <option value="">{ar ? 'كل الحالات' : 'All statuses'}</option><option value="active">{ar ? 'نشط' : 'Active'}</option><option value="suspended">{ar ? 'معلّق' : 'Suspended'}</option>
            </select>
        </div>
        {!loading&&error&&<p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error} <button className="underline" onClick={()=>setVersion(v=>v+1)}>{ar?'إعادة المحاولة':'Retry'}</button></p>}
        {loading?<p role="status" className="animate-pulse rounded-xl bg-white p-8">{ar?'جارٍ التحميل…':'Loading…'}</p>:
        !users.length&&!error?<p className="rounded-xl bg-white p-8 text-center">{ar?'لا توجد حسابات مطابقة':'No matching accounts'}</p>:
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">{users.map(account => <li key={account.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="grow basis-48"><strong>{account.name}</strong><p className="text-sm text-slate-500"><bdi>{account.email}</bdi></p></div>
            <span className="text-sm">{roles[account.role]}</span>
            <span className={'rounded-full px-3 py-1 text-xs font-bold '+(account.status==='active'?'bg-emerald-50 text-emerald-800':'bg-red-50 text-red-800')}>{account.status === 'active' ? (ar ? 'نشط' : 'Active') : (ar ? 'معلّق' : 'Suspended')}</span>
            <button className={input} onClick={()=>edit(account.id)}>{ar?'تفاصيل الحساب':'Account details'}</button>
            {account.id !== (user.id || user._id) && <button disabled={busy} className={input+(account.status==='active'?' text-red-700':' text-emerald-700')} onClick={() => changeStatus(account)}>{account.status === 'active' ? (ar ? 'تعليق الحساب' : 'Suspend') : (ar ? 'إعادة التفعيل' : 'Reactivate')}</button>}
        </li>)}</ul>}
        {(total>20||page>1)&&<nav className="flex items-center justify-center gap-4"><button className={input} disabled={loading||page <= 1} onClick={() => setPage(p => p - 1)}>{ar ? 'السابق' : 'Previous'}</button><span>{page}</span><button className={input} disabled={loading||page * 20 >= total} onClick={() => setPage(p => p + 1)}>{ar ? 'التالي' : 'Next'}</button></nav>}
    </section>;
}

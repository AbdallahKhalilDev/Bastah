'use client';

import { createRoot } from 'react-dom/client';
import { CircleHelp, Trash2, TriangleAlert, X } from 'lucide-react';

type Options = {
    action?: string;
    detail?: string;
    danger?: boolean;
    remove?: boolean;
    input?: 'required' | 'optional';
};

export function ask(ar: boolean, title: string, options: Options = {}): Promise<string | null> {
    const { input, detail, remove, danger = remove } = options;
    const action = options.action ?? (remove ? (ar ? 'حذف' : 'Delete') : (ar ? 'تأكيد' : 'Confirm'));
    const cancel = input ? (ar ? 'رجوع' : 'Back') : (ar ? 'إلغاء' : 'Cancel');
    const Icon = remove ? Trash2 : danger ? TriangleAlert : CircleHelp;
    const dialog = document.createElement('dialog');
    dialog.dir = ar ? 'rtl' : 'ltr';
    dialog.lang = ar ? 'ar' : 'en';
    dialog.className = 'm-auto w-[calc(100%-2rem)] max-w-[420px] rounded-3xl bg-white p-0 text-[#1a365d] shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm';
    dialog.setAttribute('aria-labelledby', 'action-title');
    if (detail) dialog.setAttribute('aria-describedby', 'action-detail');
    document.body.append(dialog);
    const root = createRoot(dialog);
    const path = location.href;
    return new Promise(resolve => {
        let answer: string | null = null;
        const dismiss = () => dialog.close();
        dialog.onclose = () => {
            window.removeEventListener('popstate', dismiss);
            root.unmount();
            dialog.remove();
            resolve(location.href === path ? answer : null);
        };
        window.addEventListener('popstate', dismiss);
        root.render(
            <form className="relative p-6 text-start sm:p-7" ref={form => {
                if (form && !dialog.open) {
                    dialog.showModal();
                    form.querySelector<HTMLElement>('textarea, [data-cancel]')?.focus();
                }
            }} onSubmit={event => {
                event.preventDefault();
                const field = event.currentTarget.querySelector('textarea');
                const value = field?.value.trim() ?? '';
                if (field && input === 'required' && !value) {
                    field.setCustomValidity(ar ? 'اكتب السبب للمتابعة' : 'Enter a reason to continue');
                    field.reportValidity();
                    return;
                }
                answer = value;
                dialog.close();
            }}>
                <button type="button" onClick={dismiss} aria-label={ar ? 'إغلاق' : 'Close'} className="absolute end-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100"><X size={19}/></button>
                <div className={'mb-4 grid size-12 place-items-center rounded-full ' + (danger ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-800')}>
                    <Icon aria-hidden size={24} strokeWidth={1.8}/>
                </div>
                <h2 id="action-title" className="text-lg font-bold leading-8">{title}</h2>
                {detail && <p id="action-detail" className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>}
                {input && <textarea aria-labelledby="action-title" required={input === 'required'} rows={3}
                    onInput={event => event.currentTarget.setCustomValidity('')}
                    className="mt-4 block w-full resize-y rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-700"/>}
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button type="submit" className={'min-h-11 rounded-xl px-2 text-sm font-bold text-white ' + (danger ? 'bg-red-700 hover:bg-red-800' : 'bg-[#1a365d] hover:bg-blue-900')}>{action}</button>
                    <button type="button" data-cancel onClick={dismiss} className="min-h-11 rounded-xl border border-slate-200 text-sm font-bold hover:bg-slate-50">{cancel}</button>
                </div>
            </form>
        );
    });
}

export async function confirmAction(ar: boolean, title: string, options?: Options) {
    return (await ask(ar, title, options)) !== null;
}

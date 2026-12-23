'use client';
import type { Dictionary } from '@/types/dictionary';

import { AnimatePresence,motion } from 'framer-motion';
import {
BadgeCheck,
ChevronDown,
FileText,
HelpCircle,
Mail,
MessageCircle,
RotateCcw,
Search,
ShieldCheck,
X
} from 'lucide-react';
import { useMemo,useState } from 'react';
import Link from 'next/link';

interface SupportViewProps {
  dict: Dictionary;
  lang: string;
  initialTab?: string;
}

export default function SupportView({ dict, lang, initialTab = 'contact' }: SupportViewProps) {
  const isAr = lang === 'ar';
  const t = dict?.support || {};

  const validTabs = ['contact', 'faq', 'policies'];
  const [activeTab, setActiveTab] = useState(() => {
    return validTabs.includes(initialTab) ? initialTab : 'contact';
  });

  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  const contactEmail = supportEmail && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(supportEmail) ? supportEmail : null;

  // FAQ State
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqItems: Array<{ q: string; a: string; category?: string }> = useMemo(() => {
    const rawItems: Array<{ q: string; a: string }> = t.faq?.items || [];
    // Enrich with categories
    return rawItems.map((item, idx) => ({
      ...item,
      category: idx === 1 ? 'payment' : (idx === 0 || idx === 2 || idx === 3 || idx === 4) ? 'orders' : 'merchants'
    }));
  }, [t.faq?.items]);

  const faqCategories = [
    { id: 'all', label: isAr ? 'جميع الأسئلة' : 'All Questions' },
    { id: 'orders', label: isAr ? 'الطلبات والتوصيل' : 'Orders & Delivery' },
    { id: 'payment', label: isAr ? 'الدفع والاستلام' : 'Cash on Delivery' },
    { id: 'merchants', label: isAr ? 'للتجار والبائعين' : 'For Sellers' },
  ];

  const filteredFaqs = useMemo(() => {
    return faqItems.filter(item => {
      const matchesCategory = faqCategory === 'all' || item.category === faqCategory;
      const query = faqSearch.trim().toLowerCase();
      const matchesSearch = !query || item.q.toLowerCase().includes(query) || item.a.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [faqItems, faqCategory, faqSearch]);

  return (
    <div className="min-h-screen pt-12 pb-24 selection:bg-[#1a365d] selection:text-white">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        
        {/* HERO HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-12 relative">
          {/* Eyebrow Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2.5 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full border border-gray-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] mb-5"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-[#1a365d] tracking-wide">
              {isAr ? 'بسطة' : 'Bastah'}
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black text-[#1a365d] tracking-tight leading-tight mb-4"
          >
            {isAr ? 'كيف يمكننا مساعدتك اليوم؟' : 'How can we help you today?'}
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 text-base md:text-lg leading-relaxed max-w-2xl mx-auto font-medium"
          >
            {t.pageSubtitle || (isAr ? 'فريق بسطة هنا للإجابة عن أسئلتك، وحل مشكلاتك، وضمان تجربة تسوق محلية آمنة وموثوقة.' : 'Bastah support is here to answer your questions, resolve issues, and ensure a reliable local shopping experience.')}
          </motion.p>
        </div>

        {/* TABS SWITCHER - Apple-Style Sliding Segmented Pill */}
        <div className="flex justify-center mb-12">
          <div className="bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-[0_4px_20px_rgba(26,54,93,0.06)] border border-gray-100 grid grid-cols-3 gap-1.5 w-full max-w-lg relative">
            <button
              onClick={() => setActiveTab('contact')}
              className={`relative z-10 min-w-0 px-1 py-3 sm:px-4 rounded-xl font-bold text-xs min-[380px]:text-sm transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                activeTab === 'contact' ? 'text-white' : 'text-gray-500 hover:text-[#1a365d]'
              }`}
            >
              {activeTab === 'contact' && (
                <motion.div
                  layoutId="activeSupportTab"
                  className="absolute inset-0 bg-gradient-to-r from-[#1a365d] to-[#2b4c7e] rounded-xl shadow-md -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Mail className="w-4 h-4" strokeWidth={2} />
              <span>{t.contactTab || (isAr ? 'تواصل معنا' : 'Contact Us')}</span>
            </button>

            <button
              onClick={() => setActiveTab('faq')}
              className={`relative z-10 min-w-0 px-1 py-3 sm:px-4 rounded-xl font-bold text-xs min-[380px]:text-sm transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                activeTab === 'faq' ? 'text-white' : 'text-gray-500 hover:text-[#1a365d]'
              }`}
            >
              {activeTab === 'faq' && (
                <motion.div
                  layoutId="activeSupportTab"
                  className="absolute inset-0 bg-gradient-to-r from-[#1a365d] to-[#2b4c7e] rounded-xl shadow-md -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <HelpCircle className="w-4 h-4" strokeWidth={2} />
              <span>{t.faqTab || (isAr ? 'الأسئلة الشائعة' : 'FAQ')}</span>
            </button>

            <button
              onClick={() => setActiveTab('policies')}
              className={`relative z-10 min-w-0 px-1 py-3 sm:px-4 rounded-xl font-bold text-xs min-[380px]:text-sm transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                activeTab === 'policies' ? 'text-white' : 'text-gray-500 hover:text-[#1a365d]'
              }`}
            >
              {activeTab === 'policies' && (
                <motion.div
                  layoutId="activeSupportTab"
                  className="absolute inset-0 bg-gradient-to-r from-[#1a365d] to-[#2b4c7e] rounded-xl shadow-md -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <FileText className="w-4 h-4" strokeWidth={2} />
              <span>{t.policiesTab || (isAr ? 'السياسات' : 'Policies')}</span>
            </button>
          </div>
        </div>

        {activeTab === 'contact' && <section className="mx-auto max-w-3xl space-y-4 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold">{isAr ? 'التواصل واستعادة الحساب' : 'Contact and account recovery'}</h2>
          <p>{isAr ? 'لاستعادة الحساب، تتحقق إدارة بسطة من هويتك قبل إعادة تعيين كلمة المرور. احتفظ بكلمة مرورك ولا ترسلها في الرسالة.' : 'For account recovery, a Bastah administrator verifies your identity before resetting your password. Keep your password private.'}</p>
          {contactEmail ? <a className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 font-bold text-white" href={'mailto:' + contactEmail}><Mail size={18}/><bdi>{contactEmail}</bdi></a>
            : <p className="rounded-xl bg-slate-50 p-3 text-muted">{isAr ? 'لم تُنشر قناة عامة لدعم الحسابات بعد.' : 'A public account support channel has not been published yet.'}</p>}
          <p>{isAr ? 'للاستفسار عن طلب أو إرجاع سلعة، افتح تفاصيل الطلب للعثور على وسيلة اتصال المتجر عند توفرها.' : 'For an order or return inquiry, open the order details to find the store’s contact number when available.'}</p>
          <Link href={'/' + lang + '/orders'} className="inline-block font-bold underline">{isAr ? 'فتح طلباتي' : 'View my orders'}</Link>
        </section>}

        {/* TAB 2: FAQ */}
        {activeTab === 'faq' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl mx-auto space-y-8"
          >
            {/* Search Bar & Categories Filter */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-[0_4px_24px_rgba(26,54,93,0.03)] space-y-4">
              
              {/* Search input with clear button */}
              <div className="relative">
                <Search className={`w-5 h-5 text-gray-400 absolute top-1/2 -translate-y-1/2 ${isAr ? 'right-4' : 'left-4'}`} />
                <input
                  type="text"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث عن إجابة (مثال: الدفع، التوصيل، الإرجاع)...' : 'Search answers (e.g. cash, delivery, returns)...'}
                  className={`w-full bg-[#f8fafc] border border-gray-200/80 rounded-2xl py-3.5 text-gray-800 text-sm font-medium focus:outline-none focus:border-[#1a365d] focus:bg-white focus:ring-4 focus:ring-[#1a365d]/5 transition-all ${
                    isAr ? 'pr-12 pl-10' : 'pl-12 pr-10'
                  }`}
                />
                {faqSearch && (
                  <button
                    onClick={() => setFaqSearch('')}
                    className={`absolute top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 ${isAr ? 'left-3' : 'right-3'}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Category Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {faqCategories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setFaqCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      faqCategory === cat.id
                        ? 'bg-[#1a365d] text-white shadow-sm'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

            </div>

            {/* Questions List */}
            {filteredFaqs.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 text-gray-400 flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="font-extrabold text-[#1a365d] text-lg mb-1">
                  {isAr ? 'لم نجد نتائج مطابقة لبحثك' : 'No matching answers found'}
                </h3>
                <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
                  {isAr ? 'جرب البحث بكلمة مختلفة أو راسل فريق الدعم مباشرة.' : 'Try a different query or get in touch with our team directly.'}
                </p>
                <button
                  onClick={() => setActiveTab('contact')}
                  className="bg-[#1a365d] text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-[#2b4c7e] transition-all shadow-sm"
                >
                  {isAr ? 'تواصل مع الدعم الآن' : 'Contact Support Directly'}
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredFaqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  const itemNumber = (index + 1).toString().padStart(2, '0');

                  return (
                    <div
                      key={index}
                      className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${
                        isOpen 
                          ? 'border-[#1a365d]/20 shadow-[0_10px_30px_rgba(26,54,93,0.06)]' 
                          : 'border-gray-100/90 shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:border-gray-200'
                      }`}
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        className="w-full p-6 text-start flex items-center justify-between gap-4 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <span className={`text-xs font-black px-2.5 py-1 rounded-lg transition-colors ${
                            isOpen ? 'bg-[#1a365d] text-white' : 'bg-gray-100 text-gray-400'
                          }`}>
                            {itemNumber}
                          </span>
                          <span className="font-extrabold text-[#1a365d] text-base sm:text-lg leading-snug">
                            {faq.q}
                          </span>
                        </div>
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                          isOpen ? 'bg-[#1a365d]/5 text-[#1a365d] rotate-180' : 'bg-gray-50 text-gray-400'
                        }`}>
                          <ChevronDown className="w-5 h-5" strokeWidth={2} />
                        </div>
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                          >
                            <div className="px-6 pb-6 pt-1 text-gray-600 text-sm sm:text-base leading-relaxed border-t border-gray-50">
                              {faq.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Help Banner */}
            <div className="bg-gradient-to-r from-[#1a365d] to-[#2b4c7e] text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
              <div className="absolute -top-12 -left-12 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
              <div className="relative z-10 flex items-center gap-4 text-center sm:text-start">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
                  <MessageCircle className="w-7 h-7 text-amber-300" strokeWidth={1.8} />
                </div>
                <div>
                  <h4 className="text-xl font-black mb-1">
                    {isAr ? 'لم تجد الإجابة التي تبحث عنها؟' : "Didn't find what you need?"}
                  </h4>
                  <p className="text-white/80 text-sm font-medium">
                    {isAr ? 'راجع خيارات التواصل المتاحة.' : 'See available contact options.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('contact')}
                className="relative z-10 bg-white text-[#1a365d] hover:bg-[#eaf1f8] font-black px-7 py-3.5 rounded-2xl transition-all shadow-md text-sm shrink-0 hover:scale-105 active:scale-95"
              >
                {isAr ? 'تواصل معنا الآن' : 'Contact Us'}
              </button>
            </div>

          </motion.div>
        )}

        {/* TAB 3: POLICIES */}
        {activeTab === 'policies' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl mx-auto space-y-6"
          >
            {/* Header intro */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-[0_4px_24px_rgba(26,54,93,0.03)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  {isAr ? 'الشفافية والأمان' : 'Transparency & Safety'}
                </span>
                <h3 className="text-2xl font-black text-[#1a365d]">
                  {t.policies?.title || (isAr ? 'سياسات وشروط منصة بسطة' : 'Bastah Platform Policies')}
                </h3>
              </div>
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-200">
                <BadgeCheck className="w-4 h-4 text-emerald-600" />
                <span>{isAr ? 'سياسات المنصة' : 'Platform policies'}</span>
              </div>
            </div>

            {/* Privacy Policy Card */}
            <div id="privacy" className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_4px_24px_rgba(26,54,93,0.03)]">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1a365d] flex items-center justify-center shrink-0 shadow-inner">
                  <ShieldCheck className="w-6 h-6" strokeWidth={1.8} />
                </div>
                <div>
                  <h4 className="text-xl font-black text-[#1a365d]">
                    {t.policies?.privacy?.title || (isAr ? 'سياسة الخصوصية وحماية البيانات' : 'Privacy & Data Protection')}
                  </h4>
                  <span className="text-xs text-gray-400 font-medium">
                    {isAr ? 'وقت القراءة: دقيقتان' : '2 min read'}
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed pt-2 border-t border-gray-50">
                {t.policies?.privacy?.content}
              </p>
            </div>

            {/* Terms of Service Card */}
            <div id="terms" className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_4px_24px_rgba(26,54,93,0.03)]">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 shadow-inner">
                  <FileText className="w-6 h-6" strokeWidth={1.8} />
                </div>
                <div>
                  <h4 className="text-xl font-black text-[#1a365d]">
                    {t.policies?.terms?.title || (isAr ? 'شروط وأحكام الاستخدام' : 'Terms of Service')}
                  </h4>
                  <span className="text-xs text-gray-400 font-medium">
                    {isAr ? 'اتفاقية الاستخدام' : 'User Agreement'}
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed pt-2 border-t border-gray-50">
                {t.policies?.terms?.content || (
                  isAr
                    ? 'باستخدامك لمنصة بسطة، فإنك تقر وتوافق على الالتزام بالقواعد الآتية: تقديم معلومات اتصال صحيحة ودقيقة لضمان وصول الطلب، الالتزام بالدفع نقداً عند استلام الطلبات المؤكدة، واحترام سياسات التجار المحليين. تحتفظ منصة بسطة بالحق في حظر أي حساب يسيء استخدام خدمة الطلبات أو يقدم معلومات وهمية.'
                    : 'By using the Bastah platform, you agree to provide accurate information for deliveries, honor confirmed cash orders, and respect local merchants. Bastah reserves the right to suspend any accounts that abuse the platform or submit fraudulent reservations.'
                )}
              </p>
            </div>

            {/* Returns & Replacements Policy Card */}
            <div id="returns" className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_4px_24px_rgba(26,54,93,0.03)]">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 shadow-inner">
                  <RotateCcw className="w-6 h-6" strokeWidth={1.8} />
                </div>
                <div>
                  <h4 className="text-xl font-black text-[#1a365d]">
                    {t.policies?.returns?.title || (isAr ? 'سياسة الإرجاع والاستبدال للمتاجر' : 'Return & Exchange Policy')}
                  </h4>
                  <span className="text-xs text-gray-400 font-medium">
                    {isAr ? 'حق المشتري عند الاستلام' : 'Buyer protection upon inspection'}
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed pt-2 border-t border-gray-50">
                {t.policies?.returns?.content}
              </p>
            </div>

          </motion.div>
        )}

      </div>
    </div>
  );
}

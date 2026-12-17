'use client';
import ShopAvatar from '@/components/shops/ShopAvatar';
import { useMounted } from '@/hooks/useMounted';
import { getCategories,searchMarketplace, type SearchCounts } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { destination, useNotificationStore } from '@/store/useNotificationStore';
import NotificationIcon from '@/components/notifications/NotificationIcon';
import { useWishlistStore } from '@/store/useWishlistStore';
import { Category, Product } from '@/types';
import ProductImage from '@/components/products/ProductImage';
import type { Dictionary } from '@/types/dictionary';
import { AnimatePresence,motion } from 'framer-motion';
import { Bell,CheckCheck,Globe,Heart,Loader2,Package,Search,ShoppingBag,ShoppingCart,Tag,X } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { errorMessage } from '@/lib/errors';
import { usePathname,useRouter } from 'next/navigation';
import { useEffect,useRef,useState } from 'react';

export default function Navbar({ dict, lang }: { dict: Dictionary, lang: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [liveSuggestions, setLiveSuggestions] = useState<{name:string;type:'product'|'shop'|'category';path:string;logoUrl?:string|null;product?:Product}[]>([]);
  const [counts, setCounts] = useState<SearchCounts | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const mounted = useMounted();

  const totalCartItems = useCartStore((state) => state.getTotalItems());
  const fetchCart = useCartStore((state) => state.fetchCart);
  const totalWishlistItems = useWishlistStore((state) => state.items.length);
  const notifications = useNotificationStore((state) => state.notifications);
  const unreadNotificationsCount = useNotificationStore(state=>state.unreadCount);
  const previewLoading = useNotificationStore(state => state.previewLoading);
  const previewError = useNotificationStore(state => state.error);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated, user, loadUser } = useAuthStore();

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {

    loadUser(); // Load user on mount if token exists
  }, [loadUser]);

  // Fetch cart when authenticated state changes
  useEffect(() => {
    if (isAuthenticated) {
      void fetchCart().catch(()=>{});
    }
  }, [isAuthenticated, fetchCart]);

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      return;
    }
    let active=true;
    const timer = setTimeout(() => {
      setIsSearching(true);
      searchMarketplace(searchQuery)
        .then((data) => {
          if (!active) return;
          setCounts(data.counts);
          setLiveSuggestions([...data.categories.filter(c=>c._id).map(c=>({name:lang==='ar'?c.nameAr:c.name,type:'category' as const,path:'/search?category='+c._id})), ...data.products.map(p=>({name:lang==='ar'?p.nameAr:p.name,type:'product' as const,product:p,path:'/products/'+p._id})), ...data.shops.map(s=>({name:s.name,logoUrl:s.logoUrl,type:'shop' as const,path:'/shops/'+s._id}))]);
        })
        .catch(() => {if(active)setLiveSuggestions([]);})
        .finally(() => {if(active)setIsSearching(false);});
    }, 300);
    return () => {active=false;clearTimeout(timer);};
  }, [searchQuery, lang]);

  const searchInput = useRef<HTMLInputElement>(null);
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchFocused(false);
      router.push(`/${lang}/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  function retainOffer(event: React.MouseEvent<HTMLAnchorElement>, mode: 'login' | 'signup') {
    if (pathname !== '/' + lang + '/auth') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('product') || !params.has('listing')) return;
    event.preventDefault();
    params.set('mode', mode);
    router.push('/' + lang + '/auth?' + params.toString());
  }

  const toggleLanguage = () => {
    const newLang = lang === 'ar' ? 'en' : 'ar';
    const newPathname = pathname.replace(`/${lang}`, `/${newLang}`);
    router.push((newPathname || `/${newLang}`) + window.location.search + window.location.hash);
  };

  const isActive = (path: string) => {
    if (path === `/${lang}`) {
      return pathname === `/${lang}`;
    }
    // Simple check to avoid highlighting home when on /shops
    return pathname.startsWith(path);
  };

  const getLinkClass = (path: string) => {
    return isActive(path)
      ? "text-[#1a365d] border-b-2 border-[#1a365d] pb-1 font-bold"
      : "hover:text-[#1a365d] transition pb-1 border-b-2 border-transparent hover:border-[#1a365d]";
  };

  return (
    <>
      {/* Backdrop for Advanced Search */}
      {isSearchFocused && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
          onClick={() => setIsSearchFocused(false)}
        />
      )}

      <header className="w-full bg-white shadow-sm relative lg:sticky top-0 z-50">
        {/* Top Header */}
        <div className="container mx-auto px-4 lg:px-8 py-3 lg:py-4 flex items-center justify-between gap-2 lg:gap-5">
          {/* Right side: Logo & Search */}
        <div className="flex items-center gap-4 xl:gap-8 flex-1 min-w-0">
          <Link href={`/${lang}`} className="flex items-center gap-2">
            <motion.div whileHover={{ rotate: 10 }} whileTap={{ scale: 0.9 }}>
              <ShoppingBag className="w-6 h-6 text-green-600" />
            </motion.div>
            <span className="text-xl sm:text-3xl font-extrabold text-[#1a365d]">
              {lang === 'ar' ? 'بسطة' : 'Bastah'}
            </span>
          </Link>

          <div className="hidden lg:block flex-1 max-w-2xl relative z-50" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setIsSearchFocused(false); }}
            onKeyDown={e => { if (e.key === 'Escape') { searchInput.current?.focus(); setIsSearchFocused(false); } }}>
            <form onSubmit={handleSearch} className="relative group flex items-center w-full">
              <input
                ref={searchInput} aria-label={dict.common.searchPlaceholder} type="text"
                value={searchQuery}
                onChange={(e) => {setSearchQuery(e.target.value);setLiveSuggestions([]);}}
                onFocus={() => setIsSearchFocused(true)}
                placeholder={dict.common.searchPlaceholder}
                className={`w-full bg-[#f0f4f8] text-sm rounded-full py-3 px-12 outline-none border border-transparent focus:bg-white focus:shadow-md focus:border-[#1a365d] transition-all`}
              />
              <button type="submit" aria-label={lang === 'ar' ? 'بحث' : 'Search'} className={`absolute top-1/2 -translate-y-1/2 ${lang === 'ar' ? 'right-4' : 'left-4'}`}>
                <Search className={`w-5 h-5 transition-colors ${isSearchFocused ? 'text-[#1a365d]' : 'text-gray-400 group-focus-within:text-[#1a365d]'}`} />
              </button>
              {searchQuery && (
                <button 
                  type="button" 
                  aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'} onClick={() => {setSearchQuery('');searchInput.current?.focus();}}
                  className={`absolute top-1/2 -translate-y-1/2 ${lang === 'ar' ? 'left-4' : 'right-4'}`}
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-red-500 transition-colors" />
                </button>
              )}
            </form>

            {/* Advanced Search Dropdown */}
            {isSearchFocused && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`absolute top-full mt-3 w-full bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 ${lang === 'ar' ? 'text-right right-0' : 'text-left left-0'}`}
              >
                {searchQuery.trim() ? (
                  /* Auto-complete suggestions */
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg mb-4">{lang === 'ar' ? 'مقترحات البحث' : 'Search Suggestions'}</h3>
                    {isSearching ? (
                      <div className="flex justify-center p-4">
                        <Loader2 className="w-6 h-6 animate-spin text-[#1a365d]" />
                      </div>
                    ) : liveSuggestions.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {counts && <div className="flex flex-wrap gap-4">{(['products','shops','categories'] as const).filter(type=>counts[type]>0).map(type =>
                          <Link key={type} className="font-semibold underline" href={'/'+lang+'/search?'+new URLSearchParams({type,q:searchQuery})} onClick={()=>setIsSearchFocused(false)}>
                            {lang==='ar' ? {products:'كل المنتجات',shops:'كل المتاجر',categories:'كل الفئات'}[type] : {products:'All products',shops:'All shops',categories:'All categories'}[type]} ({counts[type]})
                          </Link>)}</div>}
                        {liveSuggestions.map((suggestion, idx) => (
                          <button 
                            key={idx}
                            onClick={() => {
                              setSearchQuery(suggestion.name);
                              router.push('/'+lang+suggestion.path);
                              setIsSearchFocused(false);
                            }}
                            className={`flex items-center gap-3 bg-gray-50 hover:bg-gray-100 border border-transparent hover:border-gray-200 p-3 px-4 rounded-xl transition-colors w-full ${lang === 'ar' ? 'flex-row text-right' : 'flex-row text-left'}`}
                          >
                            <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">{suggestion.product ? <ProductImage product={suggestion.product} alt="" sizes="40px"/> : suggestion.type==='shop'?<ShopAvatar name={suggestion.name} logoUrl={suggestion.logoUrl}/>: <Tag className="m-2 size-5"/>}</span>
                            <span className="font-bold text-[#1a365d]">{suggestion.type === 'category' ? (lang==='ar'?'كل ما في ':'Everything in ') : ''}{suggestion.name}</span>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-md shadow-sm ${
                              suggestion.type === 'shop' 
                                ? 'bg-indigo-700 text-white' 
                                : 'bg-[#eab308] text-[#1a365d]'
                            }`}>
                              {suggestion.type === 'category' ? (lang==='ar'?'فئة':'Category') : suggestion.type === 'shop' ? (lang === 'ar' ? 'متجر' : 'Shop') : (lang === 'ar' ? 'منتج' : 'Product')}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                       <p className="text-gray-500 text-sm">{lang === 'ar' ? 'لا يوجد مقترحات لـ' : 'No suggestions for'} &quot;{searchQuery}&quot;</p>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Trending */}
                    <div className="mb-8">
                  <h3 className="font-bold text-gray-800 text-lg mb-4">{lang === 'ar' ? 'الرائج الآن' : 'Trending now'}</h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      lang === 'ar' ? 'واقي شمس' : 'Sunscreen',
                      lang === 'ar' ? 'عطور صيفية' : 'Summer Perfumes',
                      lang === 'ar' ? 'مكملات غذائية' : 'Supplements',
                      lang === 'ar' ? 'ساعات ذكية' : 'Smart Watches',
                      lang === 'ar' ? 'ديكورات منزلية' : 'Home Decor'
                    ].map((term, idx) => (
                      <button 
                        key={idx}
                        onClick={() => {
                          setSearchQuery(term);
                          router.push(`/${lang}/search?q=${encodeURIComponent(term)}`);
                          setIsSearchFocused(false);
                        }}
                        className="bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-bold transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Browse */}
                <div>
                  <h3 className="font-bold text-gray-800 text-lg mb-4">{lang === 'ar' ? 'تصفح الأقسام' : 'Browse Categories'}</h3>
                  {categories.length === 0 ? (
                    <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {categories.map((cat) => (
                        <button 
                          key={cat._id}
                          onClick={() => {
                            setIsSearchFocused(false);
                            router.push(`/${lang}/search?category=${encodeURIComponent(cat._id)}`);
                          }}
                          className={`flex items-center gap-3 bg-gray-50 hover:bg-gray-100 border border-gray-100 p-3.5 rounded-2xl transition-colors ${lang === 'ar' ? 'text-right flex-row' : 'text-left flex-row'}`}
                        >
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100">
                            {cat.icon === 'basket' ? <Package className="w-5 h-5 text-blue-500" /> : <Tag className="w-5 h-5 text-gray-500" />}
                          </span>
                          <span className="font-bold text-sm text-gray-700">{lang === 'ar' ? cat.nameAr : cat.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                  </>
                )}
              </motion.div>
            )}
          </div>
        </div>

        {/* Left side: Auth & Cart */}
        <div className="flex items-center gap-2 sm:gap-4 xl:gap-6">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-[#1a365d] px-2 sm:px-3 py-1.5 rounded-full font-bold text-xs transition"
          >
            <Globe className="hidden min-[380px]:block w-3.5 h-3.5" />
            {lang === 'ar' ? 'English' : 'عربي'}
          </button>
          
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium">
            {mounted && isAuthenticated ? (
              <Link href={`/${lang}/${user?.role === 'seller' ? 'seller/profile' : user?.role === 'customer' ? 'profile' : 'admin/dashboard'}`} className="flex items-center gap-2 hover:bg-gray-50 px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-gray-200 cursor-pointer">
                <div className="w-8 h-8 bg-blue-100 text-[#1a365d] rounded-full flex items-center justify-center font-bold shadow-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-24 truncate font-bold text-gray-700">{user?.name?.split(' ')[0]}</span>
              </Link>
            ) : (
              <>
                <Link href={`/${lang}/auth?mode=login`} onClick={e => retainOffer(e, 'login')} className="text-[#1a365d] hover:text-blue-700 transition font-bold">
                  {dict.common.login}
                </Link>
                <Link href={`/${lang}/auth?mode=signup`} onClick={e => retainOffer(e, 'signup')}>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-[#1a365d] to-[#2b4c7e] text-white px-5 py-2.5 rounded-lg hover:shadow-lg transition cursor-pointer font-bold">
                    {dict.common.register}
                  </motion.div>
                </Link>
              </>
            )}
          </div>
          
          {/* Notifications Bell with Dropdown */}
          {mounted && isAuthenticated && user?.role !== "admin" && <div className="relative" ref={notifDropdownRef}>
            <button
              onClick={() => { if (!isNotificationsOpen) void useNotificationStore.getState().fetchNotifications(); setIsNotificationsOpen(!isNotificationsOpen); }}
              className="relative flex items-center p-1.5 rounded-full hover:bg-gray-100/70 transition-colors cursor-pointer group"
              title={lang === 'ar' ? 'الإشعارات' : 'Notifications'}
              aria-expanded={isNotificationsOpen}
              aria-label={lang === "ar" ? "الإشعارات" : "Notifications"}
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
              >
                <Bell className={`w-6 h-6 transition-colors ${unreadNotificationsCount > 0 ? 'text-[#1a365d]' : 'text-gray-700'} group-hover:text-[#1a365d]`} />
              </motion.div>
              {mounted && unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-md animate-pulse">
                  {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Quick Dropdown Panel */}
            <AnimatePresence>
              {isNotificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`fixed inset-x-4 top-16 mx-auto max-w-96 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain sm:absolute sm:inset-x-auto sm:top-full sm:mt-3 sm:w-96 sm:max-h-[calc(100dvh-7rem)] bg-white rounded-3xl shadow-[0_20px_50px_rgba(26,54,93,0.16)] border border-gray-100 p-4 z-50 ${
                    lang === 'ar' ? 'sm:-left-2' : 'sm:-right-2'
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#1a365d] text-base">
                        {lang === 'ar' ? 'الإشعارات' : 'Notifications'}
                      </span>
                      {unreadNotificationsCount > 0 && (
                        <span className="bg-[#1a365d] text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                          {unreadNotificationsCount}
                        </span>
                      )}
                    </div>

                    {unreadNotificationsCount > 0 && (
                      <button
                        onClick={() => { void markAllAsRead().catch(e => toast.error(errorMessage(e))); }}
                        className="text-xs font-bold text-[#1a365d] hover:text-blue-700 transition flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'قراءة الكل' : 'Mark all read'}</span>
                      </button>
                    )}
                  </div>

                  {/* Dropdown Items List */}
                  <div className="max-h-72 overflow-y-auto space-y-2 py-1 no-scrollbar">
                    {previewLoading && !notifications.length ? <p role="status" className="p-3 text-sm">{lang === "ar" ? "جارٍ التحميل…" : "Loading…"}</p> : previewError ? <button onClick={() => void useNotificationStore.getState().fetchNotifications()} className="p-3 text-sm">{lang === "ar" ? "تعذر تحميل الإشعارات. إعادة المحاولة" : "Could not load notifications. Retry"}</button> : notifications.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        <p className="text-xs font-bold">{lang === 'ar' ? 'لا توجد إشعارات حالياً' : 'No notifications yet'}</p>
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((item) => (
                        <button
                          key={item._id}
                          onClick={() => {
                            if (!item.readAt) void markAsRead(item._id).catch(e => toast.error(errorMessage(e)));
                            const path = destination(item,user?.role === "seller");
                            setIsNotificationsOpen(false);
                            router.push("/" + lang + (path || "/notifications"));
                          }}
                          className={`w-full text-start p-3 rounded-2xl border transition-all cursor-pointer ${
                            !item.readAt
                              ? 'bg-blue-50/50 border-blue-100 hover:bg-blue-50'
                              : 'bg-white border-gray-50 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <NotificationIcon item={item}/>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-bold truncate ${!item.readAt ? 'text-[#1a365d]' : 'text-gray-800'}`}>
                                {lang === "ar" ? item.titleAr || item.title : item.title}
                              </p>
                              <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5 leading-relaxed">
                                {lang === "ar" ? item.bodyAr || item.body : item.body}
                              </p>
                            </div>
                            {!item.readAt && (
                              <span className="w-2 h-2 rounded-full bg-[#1a365d] mt-1 shrink-0" />
                            )}
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {/* Bottom Link to Full Notifications Center */}
                  <div className="pt-3 mt-2 border-t border-gray-100 text-center">
                    <Link
                      href={`/${lang}/notifications`}
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-xs font-extrabold text-[#1a365d] hover:text-blue-700 transition block py-1.5"
                    >
                      {lang === 'ar' ? 'عرض كافة الإشعارات ←' : 'View all notifications →'}
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>}

          <Link aria-label={lang === 'ar' ? 'المفضلة' : 'Wishlist'} href={`/${lang}/wishlist`} className="relative flex items-center group">
            <motion.div whileHover={{ scale: 1.1 }}>
              <Heart className="w-6 h-6 text-gray-700 group-hover:text-red-500 transition-colors" />
            </motion.div>
            {mounted && totalWishlistItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                {totalWishlistItems}
              </span>
            )}
          </Link>

          <Link aria-label={lang === 'ar' ? 'السلة' : 'Cart'} href={`/${lang}/cart`} className="relative flex items-center group">
            <motion.div whileHover={{ scale: 1.1 }}>
              <ShoppingCart className="w-6 h-6 text-gray-700 group-hover:text-[#1a365d] transition-colors" />
            </motion.div>
            {mounted && totalCartItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#a38024] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                {totalCartItems}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="lg:hidden border-t px-4 py-2 space-y-2">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input aria-label={lang === 'ar' ? 'بحث المنتجات' : 'Search products'} value={searchQuery} onChange={e=>{setSearchQuery(e.target.value);setLiveSuggestions([]);}} className="min-w-0 flex-1 rounded-xl bg-slate-100 p-3" placeholder={dict.common.searchPlaceholder}/>
          <button type="submit" className="rounded-xl bg-[#1a365d] text-white px-4">{lang==='ar'?'بحث' : 'Search'}</button>
        </form>
        <nav aria-label={lang==='ar'?'التنقل الرئيسي' : 'Main navigation'} className="flex gap-4 whitespace-nowrap overflow-x-auto py-1 text-sm font-bold">
          <Link href={`/${lang}/products`}>{lang==='ar'?'المنتجات' : 'Products'}</Link>
          <Link href={`/${lang}/shops`}>{lang==='ar'?'المتاجر' : 'Shops'}</Link>
          <Link href={`/${lang}/${isAuthenticated ? user?.role === 'seller' ? 'seller/profile' : user?.role === 'customer' ? 'profile' : 'admin/dashboard' : 'auth'}`}>{lang==='ar'?'حسابي' : 'Account'}</Link>
          {!isAuthenticated && <Link href={`/${lang}/seller/login`}>{lang === 'ar' ? 'دخول التاجر' : 'Seller sign-in'}</Link>}
          <Link href={`/${lang}/orders`}>{lang==='ar'?'طلباتي' : 'Orders'}</Link>
          <Link href={`/${lang}/support`}>{lang==='ar'?'الدعم' : 'Support'}</Link>
        </nav>
      </div>
      {/* Bottom Nav (Categories) */}
      <div className="bg-[#f8fafc] border-t border-gray-100 hidden lg:block">
        <div className="container mx-auto px-4 md:px-8 py-3 flex flex-wrap gap-3 items-center justify-between text-sm font-semibold">
          <nav className="flex items-center gap-6 text-gray-600">
            <Link href={`/${lang}`} className={getLinkClass(`/${lang}`)}>{dict.nav.home}</Link>
            <Link href={`/${lang}/products`} className={getLinkClass(`/${lang}/products`)}>{lang === 'ar' ? 'المنتجات' : 'Products'}</Link>
            <Link href={`/${lang}/shops`} className={getLinkClass(`/${lang}/shops`)}>{dict.nav.featuredStores}</Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <div className="w-px h-5 bg-gray-300"></div>
            <Link href={`/${lang}/seller/login`} className="text-[#846b2b] hover:text-[#a38024] font-bold flex items-center gap-2 group">
              <span className="group-hover:-translate-y-0.5 transition-transform">{dict.nav.sellWithUs}</span>
            </Link>
          </div>
        </div>
      </div>
      </header>
    </>
  );
}

'use client';
import type { Dictionary } from '@/types/dictionary';
import { AnimatePresence,motion } from 'framer-motion';
import { HeadphonesIcon,ShieldCheck,Zap } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import SocialLogin from './SocialLogin';

interface AuthContainerProps {
  dict: Dictionary;
  lang: string;
  fromProduct?: boolean;
  initialMode?: 'login' | 'signup';
}

export default function AuthContainer({ dict, lang, initialMode = 'login', fromProduct }: AuthContainerProps) {
  const isAr = lang === 'ar';
  const [isLogin, setIsLogin] = useState(initialMode === 'login');

  const flexDir = isLogin ? (isAr ? 'lg:flex-row-reverse' : 'lg:flex-row') : (isAr ? 'lg:flex-row' : 'lg:flex-row-reverse');

  return (
    <div className="flex items-center justify-center px-3 py-4 sm:p-6 lg:py-10 relative overflow-clip">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#1a365d]/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#6a9bc3]/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container */}
      <div className={`relative w-full max-w-xl lg:max-w-5xl bg-white rounded-2xl sm:rounded-[2rem] shadow-xl overflow-clip flex flex-col-reverse ${flexDir}`}>
        {/* Blue Info Panel */}
        <div className="w-full lg:w-[40%] bg-gradient-to-b from-[#1a365d] to-[#2b4c7e] p-5 sm:p-7 lg:p-8 xl:p-10 flex flex-col justify-center text-white relative z-10">
          {/* Decorative shapes inside blue panel */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-tr-full pointer-events-none"></div>

          <div className={`relative z-10 ${isAr ? 'text-right' : 'text-left'}`}>
            <h2 className="text-balance text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-extrabold mb-2 lg:mb-5 leading-snug">
              {dict?.auth?.sideTitle}
            </h2>
            <p className="text-sm lg:text-base text-blue-50 font-medium leading-relaxed">
              {dict?.auth?.sideDesc}
            </p>

            <div className="mt-7 hidden space-y-5 lg:block">
              <div className="flex items-center gap-4">
                <div className="size-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-lg">{dict?.auth?.feature1}</span>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="size-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-lg">{dict?.auth?.feature2}</span>
              </div>

              <div className="flex items-center gap-4">
                <div className="size-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
                  <HeadphonesIcon className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-lg">{dict?.auth?.feature3}</span>
              </div>
            </div>
          </div>
        </div>

        {/* White Form Panel */}
        <div className="w-full lg:w-[60%] px-4 py-5 sm:p-8 xl:p-10 flex flex-col justify-center bg-white relative z-0">
          <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className={`mb-5 sm:mb-7 ${isAr ? 'text-right' : 'text-left'}`}>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1a365d] mb-2">
                {isLogin ? dict?.auth?.welcomeBack : dict?.auth?.joinUs}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 font-medium">
                {fromProduct ? (isAr ? 'سجّل الدخول أو أنشئ حسابًا، وسنعيدك إلى عرض المتجر الذي اخترته لإضافته إلى السلة.' : 'Sign in or create an account to return to your selected offer and add it to your cart.') : (isLogin ? dict.auth.welcomeBackDesc : dict.auth.joinUsDesc)}
              </p>
            </div>

            {/* Form */}
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {isLogin ? (
                  <LoginForm dict={dict} isAr={isAr} lang={lang} />
                ) : (
                  <SignupForm dict={dict} isAr={isAr} lang={lang} />
                )}
              </motion.div>
            </AnimatePresence>

            <SocialLogin />

            {/* Toggle Button */}
            <div className="mt-5 sm:mt-7 text-center">
              <p className="text-gray-600 font-medium">
                {isLogin ? dict?.auth?.noAccount : dict?.auth?.alreadyHaveAccount}{' '}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-[#1a365d] font-bold hover:underline">
                  {isLogin ? dict?.auth?.signup : dict?.auth?.login}
                </button>
              </p>
              <Link href={`/${lang}/seller/${isLogin ? 'login' : 'register'}`} className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[#1a365d] hover:underline">
                {isLogin
                  ? (isAr ? 'تسجيل الدخول بحساب تاجر' : 'Sign in as a seller')
                  : (isAr ? 'إنشاء حساب تاجر' : 'Create a seller account')}
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

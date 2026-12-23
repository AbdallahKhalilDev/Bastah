'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { AnimatePresence,motion } from 'framer-motion';
import { Bot,Send,ShoppingBag,Sparkles,User } from 'lucide-react';
import Link from 'next/link';
import { use,useEffect,useRef,useState } from 'react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  text: string;
  destination?: 'products' | 'orders' | 'auth';
}

export default function AIPage({ params }: { params: Promise<{ lang: string }> }) {
  const resolvedParams = use(params);
  const lang = resolvedParams.lang as 'en' | 'ar';
  const isAr = lang === 'ar';

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      text: isAr
        ? 'مرحباً! أساعدك في استخدام بسطة والوصول إلى المنتجات والطلبات. لا أطلع على الأسعار أو المخزون أو بيانات طلباتك مباشرة.'
        : "Hello! I can explain how to use Bastah and find products and orders. I do not have live prices, inventory, or access to your orders."
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const quickActions = isAr ? [
    'أبحث عن حذاء رياضي مريح',
    'كيف أقارن عروض المتاجر؟',
    'أريد هدية لصديقي بحدود 100 شيكل',
    'كيف أتتبع طلبي؟'
  ] : [
    'Looking for comfortable sneakers',
    "How do I compare shop offers?",
    'Need a gift for a friend under 100 NIS',
    'How do I track my order?'
  ];

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const token=useAuthStore.getState().token;
    if(!token){setMessages(prev=>[...prev,{id:crypto.randomUUID(),type:'ai',destination:'auth',text:isAr?'سجل الدخول لاستخدام المساعد':'Please log in to use the assistant'}]);return;}

    const newUserMsg: Message = { id: crypto.randomUUID(), type: 'user', text };
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ message: text, lang }),
        signal: AbortSignal.timeout(35000),
      });

      if (!response.ok) {
        const text=response.status===429?(isAr?'وصلت إلى حد الرسائل. حاول بعد قليل.':'Message limit reached. Try again shortly.'):response.status===401?(isAr?'سجّل الدخول مجددًا.':'Please sign in again.'):(isAr?'المساعد غير متاح مؤقتًا. حاول لاحقًا.':'The assistant is temporarily unavailable. Try again later.');
        setMessages(prev=>[...prev,{id:crypto.randomUUID(),type:'ai',text,destination:response.status===401?'auth':undefined}]);return;
      }

      const data = await response.json();
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        type: 'ai',
        destination: ['products','orders'].includes(data.destination)?data.destination:undefined,
        text: data.text || (isAr ? 'عذراً، لم أفهم طلبك. حاول مرة أخرى.' : 'Sorry, I did not understand. Please try again.'),
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        type: 'ai',
        text: isAr ? 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.' : 'Sorry, something went wrong. Please try again.',
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-8rem)] min-h-[26rem] flex-col py-3 sm:py-5 lg:h-[calc(100dvh-10rem)]">

      <div className="container mx-auto px-4 max-w-4xl flex-1 flex min-h-0 flex-col relative z-10">

        {/* Header */}
        <div className="bg-white rounded-t-3xl p-3 sm:p-5 shadow-sm border border-gray-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-[#1a365d] to-[#2b4c7e] rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
                <Bot className="w-7 h-7 text-white -rotate-3" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1a365d] flex items-center gap-2">
                {isAr ? 'بسطة AI' : 'Bastah AI'}
                <Sparkles className="w-4 h-4 text-yellow-500" />
              </h1>
              <p className="text-sm text-gray-500 font-medium">
                {isAr ? 'مساعد التسوق' : 'Shopping assistant'}
              </p>
            </div>
          </div>
          <Link href={`/${lang}/products`} className="hidden sm:flex items-center gap-2 text-[#2b4c7e] bg-[#eaf1f8] px-4 py-2 rounded-xl font-bold hover:bg-[#d6e4f3] transition-colors">
              <ShoppingBag className="w-4 h-4" />
              {isAr ? 'تصفح المتجر' : 'Browse Store'}
          </Link>
        </div>

        {/* Chat Area */}
        <div className="min-h-0 flex-1 bg-[#f8fbff] border-x border-gray-100 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
          <div className="space-y-6 [overflow-wrap:anywhere]">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] sm:max-w-[70%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                    {msg.type === 'ai' ? (
                      <div className="w-10 h-10 bg-gradient-to-br from-[#1a365d] to-[#2b4c7e] rounded-xl flex items-center justify-center shrink-0 shadow-md">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-gray-200 rounded-xl flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-gray-500" />
                      </div>
                    )}

                    <div className={`p-4 rounded-2xl text-[15px] leading-relaxed shadow-sm ${
                      msg.type === 'user'
                        ? 'bg-[#1a365d] text-white rounded-tl-none rtl:rounded-tl-2xl rtl:rounded-tr-none'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tr-none rtl:rounded-tr-2xl rtl:rounded-tl-none'
                    }`}>
                      {msg.text}
                      {msg.destination && <Link className="mt-2 block font-bold underline" href={'/'+lang+'/'+(msg.destination==='auth'?'auth?mode=login&next=%2Fai':msg.destination)}>{msg.destination==='orders'?(isAr?'طلباتي':'My orders'):msg.destination==='products'?(isAr?'تصفح المنتجات':'Browse products'):(isAr?'تسجيل الدخول':'Sign in')}</Link>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex gap-3 max-w-[85%]">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#1a365d] to-[#2b4c7e] rounded-xl flex items-center justify-center shrink-0 shadow-md">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="p-4 bg-white border border-gray-100 rounded-2xl rounded-tr-none rtl:rounded-tr-2xl rtl:rounded-tl-none flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white rounded-b-3xl p-2 sm:p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.02)] border border-gray-100 shrink-0">

          {/* Quick Actions */}
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(action)}
                className="whitespace-nowrap bg-gray-50 hover:bg-[#eaf1f8] hover:text-[#1a365d] text-gray-600 text-sm font-bold px-4 py-2 rounded-full border border-gray-100 transition-colors"
              >
                {action}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="flex items-center gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-[#1a365d] focus-within:ring-2 focus-within:ring-[#1a365d]/20 transition-all"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000} placeholder={isAr ? 'سؤال عام عن استخدام المنصة...' : 'Ask about using the platform...'}
              aria-label={isAr ? "رسالتك للمساعد" : "Your message"} className="min-w-0 flex-1 bg-transparent px-2 py-2 focus:outline-none text-gray-800"
              disabled={isTyping}
            />
            <button
              type="submit" aria-label={isAr ? "إرسال" : "Send"}
              disabled={!input.trim() || isTyping}
              className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all shadow-md ${
                !input.trim() || isTyping
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#1a365d] text-white hover:bg-[#2b4c7e] hover:scale-105'
              }`}
            >
              <Send className={`w-5 h-5 ${isAr ? 'rotate-180' : ''}`} />
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 mt-2">
            {isAr ? 'بسطة AI قد يخطئ أحياناً، يرجى التأكد من المعلومات.' : 'Bastah AI can make mistakes. Consider verifying important info.'}
          </p>
        </div>

      </div>
    </div>
  );
}

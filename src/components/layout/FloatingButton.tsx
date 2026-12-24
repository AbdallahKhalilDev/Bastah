'use client';
import { useAuthStore } from '@/store/useAuthStore';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot,Send,Sparkles,User,X } from 'lucide-react';
import { useEffect,useRef,useState } from 'react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  text: string;
}

export default function FloatingButton({ lang }: { lang: string }) {
  const isAr = lang === 'ar';
  
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const transcript = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = transcript.current;
    if (isOpen && view) view.scrollTop = view.scrollHeight;
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = dialog.current;
    if (!viewport || !isOpen || !panel) return;
    const fit = () => {
      panel.style.setProperty('--chat-height', viewport.height + 'px');
      panel.style.setProperty('--chat-top', viewport.offsetTop + 'px');
    };
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
    };
  }, [isOpen]);

  const quickActions = isAr ? [
    'أبحث عن حذاء مريح',
    'كيف أقارن عروض المتاجر؟',
  ] : [
    'Comfortable sneakers',
    'How do I compare shop offers?',
  ];

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const token=useAuthStore.getState().token;
    if(!token){setMessages(prev=>[...prev,{id:crypto.randomUUID(),type:'ai',text:isAr?'سجل الدخول لاستخدام المساعد':'Please log in to use the assistant'}]);return;}
    
    const newUserMsg: Message = { id: crypto.randomUUID(), type: 'user', text };
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ message: text, lang }),
        signal: AbortSignal.timeout(35000),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch AI response');
      }

      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        type: 'ai',
        text: data.text
      }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        type: 'ai',
        text: isAr ? 'عذراً، حدث خطأ أثناء الاتصال بالذكاء الاصطناعي. يرجى المحاولة لاحقاً.' : 'Sorry, an error occurred while connecting to the AI. Please try again later.'
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} aria-controls="bastah-chat"
        aria-label={isAr ? 'فتح مساعد بسطة' : 'Open Bastah assistant'}
        onClick={() => {dialog.current?.showModal(); setIsOpen(true);}}
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6b705c] text-sm font-bold text-white hover:bg-[#565b49] sm:px-3
          lg:fixed lg:end-6 lg:bottom-6 lg:z-50 lg:size-14 lg:rounded-full lg:shadow-lg lg:transition lg:active:scale-95
          lg:motion-safe:hover:scale-105 lg:motion-safe:hover:rtl:-rotate-15 lg:motion-safe:hover:ltr:rotate-15
          lg:motion-safe:animate-[assistant-float_2s_ease-in-out_infinite] lg:hover:[animation-play-state:paused] lg:focus-visible:[animation-play-state:paused]">
        <Bot size={21} className="lg:size-6" aria-hidden="true"/>
        <span className="hidden sm:max-lg:inline">{isAr ? 'مساعد بسطة' : 'Bastah AI'}</span>
      </button>
      <dialog id="bastah-chat" ref={dialog} aria-labelledby="chat-title" onClose={() => setIsOpen(false)}
        onClick={e => { if(e.target === e.currentTarget) dialog.current?.close(); }}
        className="m-auto w-[min(26rem,100%_-_1rem)] max-w-none overflow-hidden rounded-2xl bg-white text-primary shadow-2xl backdrop:bg-slate-950/40">
        <div className="flex h-full min-h-0 flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1a365d] to-[#2b4c7e] px-3 py-2 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Bot className="w-6 h-6" />
                </div>
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-[#1a365d]"></span>
                </span>
              </div>
              <div>
                <h3 id="chat-title" className="font-bold flex items-center gap-1 text-sm">
                  {isAr ? 'بسطة AI' : 'Bastah AI'}
                  <Sparkles className="w-3 h-3 text-yellow-300" />
                </h3>
                <p className="chat-hint text-xs text-blue-100">{isAr ? 'إرشاد عام · راجع المتجر للأسعار والتوفر' : 'General guidance · Check the shop for prices and stock'}</p>
              </div>
            </div>
            <button
              aria-label={isAr ? "إغلاق المساعد" : "Close assistant"} onClick={() => dialog.current?.close()}
              className="size-11 shrink-0 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Area */}
          <div ref={transcript} role="log" className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f8fbff] p-3">
            <div className="flex flex-col gap-4">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                    {msg.type === 'ai' ? (
                      <div className="w-8 h-8 bg-gradient-to-br from-[#1a365d] to-[#2b4c7e] rounded-lg flex items-center justify-center shrink-0 shadow-sm">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                    )}

                    <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm [overflow-wrap:anywhere] ${
                      msg.type === 'user'
                        ? 'bg-[#1a365d] text-white rounded-tl-none rtl:rounded-tl-2xl rtl:rounded-tr-none'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tr-none rtl:rounded-tr-2xl rtl:rounded-tl-none'
                    }`}>
                      {msg.text}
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
                <div className="flex gap-2 max-w-[85%]">
                  <div className="w-8 h-8 bg-gradient-to-br from-[#1a365d] to-[#2b4c7e] rounded-lg flex items-center justify-center shrink-0 shadow-sm">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="p-3 bg-white border border-gray-100 rounded-2xl rounded-tr-none rtl:rounded-tr-2xl rtl:rounded-tl-none flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </motion.div>
            )}
            </div>
          </div>

          {/* Input Area */}
          <div className="bg-white p-2 border-t border-gray-100 shrink-0">
            <div className="chat-hint flex flex-wrap gap-1 pb-2">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(action)}
                  className="min-h-10 bg-gray-50 hover:bg-[#eaf1f8] text-gray-600 text-xs font-bold px-3 py-1.5 rounded-full border border-gray-100 transition-colors"
                >
                  {action}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
              className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-200 focus-within:border-[#1a365d] transition-colors"
            >
              <input
                type="text"
                aria-label={isAr ? 'رسالتك للمساعد' : 'Your message'} value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isAr ? 'اكتب رسالتك...' : 'Type a message...'}
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base focus:outline-none text-gray-800"
                disabled={isTyping}
              />
              <button
                type="submit"
                aria-label={isAr ? "إرسال" : "Send"} disabled={!input.trim() || isTyping}
                className={`size-11 shrink-0 flex items-center justify-center rounded-lg transition-all ${
                  !input.trim() || isTyping
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-[#1a365d] text-white hover:bg-[#2b4c7e]'
                }`}
              >
                <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}

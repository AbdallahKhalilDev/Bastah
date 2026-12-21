import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Store } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';

export default function Hero({ dict, lang }: { dict: Dictionary; lang: string }) {
  return (
    <section className="mx-auto max-w-[2048px] px-2 pt-3 sm:px-3 lg:px-4">
      <div className="relative isolate overflow-hidden rounded-3xl bg-[#081324] text-white md:flex md:min-h-[clamp(17rem,24vw,31rem)] md:items-center">
        <div className="relative z-10 px-4 pt-7 text-center md:w-[46%] md:py-8 md:ps-[5%] md:text-start">
          <h1 className="text-[clamp(2rem,4vw,4rem)] font-extrabold leading-[1.18]">
            {dict.hero.title1}<br/><span className="text-[#ffb527]">{dict.hero.title2}</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-100 lg:text-lg">{dict.hero.subtitle}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-start">
            <Link href={`/${lang}/products`} className="inline-flex min-h-11 items-center gap-3 rounded-xl bg-[#ffb527] px-5 py-3 font-extrabold text-[#091b34] transition hover:bg-[#ffc653]">
              {dict.hero.shopNow}<ArrowRight size={19} aria-hidden className="rtl:rotate-180"/>
            </Link>
            <Link href={`/${lang}/shops`} className="group inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors hover:bg-white/10 hover:text-[#ffc653] focus-visible:bg-white/10">
              <Store size={17} aria-hidden className="transition-transform motion-safe:group-hover:-translate-y-0.5"/>
              {dict.hero.discoverMore}
            </Link>
          </div>
        </div>
        <div className="relative aspect-[2.35] md:absolute md:inset-y-0 md:end-0 md:w-[61%] md:aspect-auto md:ltr:-scale-x-100">
          <Image src="/images/hero.webp" alt="" fill priority sizes="(min-width: 768px) 61vw, 100vw" className="object-cover md:object-contain md:[mask-image:linear-gradient(transparent,black_9%,black_91%,transparent)] lg:object-cover lg:[mask-image:none]"/>
          <div className="absolute inset-0 bg-linear-to-b from-[#081324] to-transparent to-15% md:bg-linear-to-l md:to-20%"/>
        </div>
      </div>
    </section>
  );
}

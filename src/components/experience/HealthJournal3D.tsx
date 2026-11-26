"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BookOpen, Check, Clock, Info, X } from "lucide-react";
import {
  PHARMACY_DATA,
  type HealthGuideArticle,
  buildWhatsappHref,
} from "@/data/pharmacy";

const GUIDE_IMAGES = [
  "/images/dermocosmetics-care.png",
  "/images/magistral-compounding.png",
  "/images/maternal-baby-care.png",
  "/images/hero-botanical-pharmacy.png",
];

function SpotlightGuideCard({
  article,
  imageSrc,
  accentHex,
  onOpen,
  horizontalMode,
}: {
  article: HealthGuideArticle;
  imageSrc: string;
  accentHex: string;
  onOpen: (a: HealthGuideArticle) => void;
  horizontalMode?: boolean;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <article
      data-ui-interactive
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={
        horizontalMode
          ? "group relative shrink-0 w-[560px] overflow-hidden rounded-[2rem] border border-[#0F2920]/12 bg-white/88 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(15,41,32,0.16)] transition-colors duration-400 hover:border-[#0F5132]/40"
          : "group relative overflow-hidden rounded-[1.75rem] border border-[#0F2920]/12 bg-white/88 backdrop-blur-xl shadow-[0_18px_45px_-22px_rgba(15,41,32,0.14)] transition-all duration-400 hover:border-[#0F5132]/40"
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, rgba(182, 141, 64, 0.14), transparent 65%)`,
        }}
      />

      <div className="relative grid grid-cols-1 sm:grid-cols-12 h-full">
        <div className="sm:col-span-5 relative min-h-[210px] sm:min-h-[320px] overflow-hidden">
          <Image
            src={imageSrc}
            alt={article.title}
            fill
            className="object-cover scale-105 transition-transform duration-700 group-hover:scale-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-white/85"
          />
        </div>

        <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5 text-[#0F2920]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.14em]">
              <span className="font-semibold" style={{ color: accentHex }}>
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[#466156]">
                <Clock className="w-3 h-3" />
                {article.readTime}
              </span>
            </div>

            <h3 className="font-serif text-2xl font-medium text-[#0F2920] leading-snug">
              {article.title}
            </h3>

            <p className="text-xs sm:text-sm leading-relaxed text-[#466156]">
              {article.summary}
            </p>
          </div>

          <div className="pt-3 border-t border-[#0F2920]/10 flex items-center justify-between">
            <span className="text-[11px] font-mono text-[#466156]">
              {article.season}
            </span>
            <button
              type="button"
              onClick={() => onOpen(article)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-transform hover:scale-[1.02] cursor-pointer"
              style={{ backgroundColor: accentHex }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Rehberi Oku</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function HealthJournal3D({ accentHex }: { accentHex: string }) {
  const [selected, setSelected] = useState<HealthGuideArticle | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const getScrollDist = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 48);

      const tween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(900, getScrollDist())}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="act-5"
      ref={sectionRef}
      className="relative z-10 min-h-screen py-20 lg:py-0 lg:flex lg:flex-col lg:justify-center overflow-hidden"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 space-y-8 lg:space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span
              className="font-mono text-xs uppercase tracking-[0.22em]"
              style={{ color: accentHex }}
            >
              05 · Mevsimsel Sağlık Rehberi
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.05] font-medium text-[#0F2920]">
              Bilimsel
              <span className="italic" style={{ color: accentHex }}>
                {" "}
                Sağlık Okuryazarlığı.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[#466156] leading-relaxed">
            Ankara iklimine uygun cilt bariyerinden takviye zamanlamasına kadar
            özel rehberler. Masaüstünde aşağı kaydırdıkça yatay sinema şeridi
            akar.
          </p>
        </div>
      </div>

      {/* Full-bleed edge-to-edge horizontal track so NO card gets clipped inside max-w-7xl */}
      <div
        ref={trackRef}
        className="hidden lg:flex items-stretch gap-7 mt-10 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-16 w-max"
      >
        {PHARMACY_DATA.healthGuides.map((article, idx) => (
          <SpotlightGuideCard
            key={article.id}
            article={article}
            imageSrc={GUIDE_IMAGES[idx % GUIDE_IMAGES.length]}
            accentHex={accentHex}
            onOpen={setSelected}
            horizontalMode
          />
        ))}
      </div>

      {/* Mobile / Tablet Clean Vertical Grid */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:hidden">
        {PHARMACY_DATA.healthGuides.map((article, idx) => (
          <SpotlightGuideCard
            key={article.id}
            article={article}
            imageSrc={GUIDE_IMAGES[idx % GUIDE_IMAGES.length]}
            accentHex={accentHex}
            onOpen={setSelected}
          />
        ))}
      </div>

      {/* Bright Frosted Ivory Reading Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="journal-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0F2920]/45 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[2rem] border border-[#0F2920]/12 bg-[#FAFBF9] p-6 sm:p-10 text-[#0F2920] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Rehberi kapat"
                className="sticky top-0 float-right inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0F2920]/15 bg-[#EDF4F0] text-[#0F2920] hover:bg-[#0F5132] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-6 pr-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono uppercase tracking-[0.14em]">
                  <span
                    className="rounded-full px-3 py-1 text-white font-semibold"
                    style={{ backgroundColor: accentHex }}
                  >
                    {selected.category}
                  </span>
                  <span className="text-[#466156]">
                    {selected.season} · {selected.readTime}
                  </span>
                </div>

                <h3
                  id="journal-modal-title"
                  className="font-serif text-3xl sm:text-4xl font-medium leading-tight"
                >
                  {selected.title}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-[#466156]">
                  {selected.summary}
                </p>

                <div className="rounded-2xl border border-[#0F2920]/10 bg-[#EDF4F0] p-5 space-y-3">
                  <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#0F5132]">
                    Hızlı Özet
                  </p>
                  <ul className="space-y-2">
                    {selected.keyTakeaways.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2.5 text-sm text-[#0F2920]"
                      >
                        <Check className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-5">
                  {selected.sections.map((sec) => (
                    <div key={sec.heading} className="space-y-1.5">
                      <h4 className="font-serif text-2xl font-medium text-[#0F2920]">
                        {sec.heading}
                      </h4>
                      <p className="text-sm sm:text-base leading-relaxed text-[#466156]">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#B68D40]/35 bg-[#F8F5EE] p-5 space-y-1.5">
                  <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9A5B25]">
                    Eczacı Notu
                  </p>
                  <p className="text-sm leading-relaxed text-[#0F2920]">
                    {selected.pharmacistTip}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-[#0F2920]/10 bg-[#EDF4F0]/70 p-4 text-xs text-[#466156] leading-relaxed">
                  <Info className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  <p>
                    Bu içerik yalnızca genel sağlık okuryazarlığı amacıyla
                    hazırlanmıştır; tıbbi tanı veya tedavi yerine geçmez.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <a
                    href={buildWhatsappHref(
                      `Merhaba Hayal Eczanesi, "${selected.title}" rehberiniz hakkında danışmak istiyorum.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: accentHex }}
                  >
                    <span>Konuyu Eczacımıza Sor</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-full border border-[#0F2920]/20 px-5 py-2.5 text-sm text-[#0F2920] hover:bg-[#EDF4F0] cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

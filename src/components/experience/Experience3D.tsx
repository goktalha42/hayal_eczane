"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  MoveHorizontal,
  Phone,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { VIALS_CONFIG } from "@/lib/scene3d/vialsConfig";
import { PHARMACY_DATA, buildWhatsappHref } from "@/data/pharmacy";
import { usePharmacyStatus } from "@/hooks/usePharmacyStatus";
import { soundEngine } from "@/lib/soundEngine";
import { BotanicalEmblem } from "@/components/BotanicalEmblem";
import { MagneticButton } from "@/components/MagneticButton";
import { WebGLStage, type PaletteOverride } from "./WebGLStage";
import { PreloaderCurtain } from "./PreloaderCurtain";
import { ConsultationWizard3D } from "./ConsultationWizard3D";
import { HealthJournal3D } from "./HealthJournal3D";
import { AccessPortal3D } from "./AccessPortal3D";
import { cn } from "@/lib/utils";

const ANATOMY_PANELS = [
  {
    code: "01",
    label: "BİLİMSEL İÇERİK OKURYAZARLIĞI",
    title: "Aktif Maddeleri Doğru Okumak.",
    body: "Her cilt bariyeri ve her tedavi protokolü özgündür. İçerik çakışmalarını ve yanlış kullanım alışkanlıklarını eczacı süzgecinden geçirerek sadeleştiriyoruz.",
  },
  {
    code: "02",
    label: "KİŞİYE ÖZEL FORMÜLASYON & TAKİP",
    title: "Zamanlama ve Emilim Dengesi.",
    body: "Majistral reçetelerden vitamin ve mineral takviyelerine kadar ilaç-besin etkileşimlerini değerlendirip gün içi kullanım düzeninizi planlıyoruz.",
  },
  {
    code: "03",
    label: "KARŞIYAKA · YENİMAHALLE",
    title: "Mahallenizde Ulaşılabilir Klinik Huzur.",
    body: "521. Cadde No: 8/A adresindeki eczanemizde hem yüz yüze hem 0312 336 15 65 WhatsApp hattımız üzerinden hızlı bilgilendirmeyle yanınızdayız.",
  },
];

const CHAPTERS = [
  { id: "act-1", code: "01", label: "Portal" },
  { id: "act-2", code: "02", label: "3D Vitrin" },
  { id: "act-3", code: "03", label: "Sihirbaz" },
  { id: "act-4", code: "04", label: "Makro" },
  { id: "act-5", code: "05", label: "Rehber" },
  { id: "act-6", code: "06", label: "İletişim" },
];

const MACRO_PINS = [
  {
    code: "A1",
    title: "Hassas Dozaj & Pipet",
    detail: "Kontrollü damlalık ve hijyenik mühür",
  },
  {
    code: "B2",
    title: "Klinik İçerik Analizi",
    detail: "Etkileşim ve cilt uyumu değerlendirmesi",
  },
  {
    code: "C3",
    title: "Biyoaktif Formülasyon",
    detail: "Işık korumalı cam muhafaza ve stabilite",
  },
];

export function Experience3D() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pinElementRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [wizardPalette, setWizardPalette] = useState<PaletteOverride | null>(
    null
  );
  const [activeChapter, setActiveChapter] = useState(0);
  const [hoveringVial, setHoveringVial] = useState(false);
  const [draggingVial, setDraggingVial] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [webglFallback, setWebglFallback] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const { mounted, status } = usePharmacyStatus();
  const activeVial = VIALS_CONFIG[activeIndex] ?? VIALS_CONFIG[0];
  const currentAccentHex = wizardPalette?.accentHex ?? activeVial.accentHex;

  const handleSelectVial = useCallback((idx: number) => {
    soundEngine.playSelectChime(idx);
    setWizardPalette(null);
    setActiveIndex(idx);
  }, []);

  const handleWizardPreview = useCallback(
    (vialIndex: number, palette: PaletteOverride | null) => {
      soundEngine.playSelectChime(vialIndex);
      setActiveIndex(vialIndex);
      setWizardPalette(palette);
    },
    []
  );

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.18,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          setScrollPercent(Math.round(self.progress * 100));

          const p = self.progress;
          const chapterIdx =
            p < 0.14
              ? 0
              : p < 0.34
                ? 1
                : p < 0.52
                  ? 2
                  : p < 0.7
                    ? 3
                    : p < 0.86
                      ? 4
                      : 5;
          setActiveChapter(chapterIdx);
        },
      });

      gsap.from(".hero-stagger", {
        y: 44,
        opacity: 0,
        duration: 1.05,
        delay: 0.65,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.to(".act1-content", {
        y: -70,
        opacity: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: "#act-1",
          start: "center center",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".kinetic-band", {
        xPercent: -24,
        ease: "none",
        scrollTrigger: {
          trigger: "#act-2",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.utils.toArray<HTMLElement>(".anatomy-card").forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.28, x: -24 },
          {
            opacity: 1,
            x: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 75%",
              end: "center 48%",
              scrub: true,
            },
          }
        );
      });
    }, rootRef);

    return () => {
      ctx.revert();
      soundEngine.dispose();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setWizardPalette(null);
        setActiveIndex((prev) => {
          const next = (prev + 1) % VIALS_CONFIG.length;
          soundEngine.playSelectChime(next);
          return next;
        });
      } else if (e.key === "ArrowLeft") {
        setWizardPalette(null);
        setActiveIndex((prev) => {
          const next = (prev - 1 + VIALS_CONFIG.length) % VIALS_CONFIG.length;
          soundEngine.playSelectChime(next);
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reticle = reticleRef.current;
    if (!reticle) return;

    const xTo = gsap.quickTo(reticle, "x", { duration: 0.18, ease: "power3" });
    const yTo = gsap.quickTo(reticle, "y", { duration: 0.18, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const handleStep = (delta: number) => {
    const next =
      (activeIndex + delta + VIALS_CONFIG.length) % VIALS_CONFIG.length;
    handleSelectVial(next);
  };

  const handleToggleSound = () => {
    const next = soundEngine.toggle();
    setSoundEnabled(next);
  };

  const reticleExpanded = hoveringVial || draggingVial;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative min-h-screen text-[#F7F5F0] selection:bg-[#C6A769] selection:text-[#091F18]",
        webglFallback
          ? "bg-gradient-to-b from-[#061410] via-[#091F18] to-[#040D0A]"
          : "bg-[#061410]"
      )}
    >
      <PreloaderCurtain />

      {/* Real-time 3D WebGL + GPU Morph + Slosh + Mirror Floor + Lens FX */}
      {!webglFallback && (
        <WebGLStage
          scrollProgressRef={scrollProgressRef}
          pinElementRefs={pinElementRefs}
          activeIndex={activeIndex}
          overrideColors={wizardPalette}
          onSelectVial={handleSelectVial}
          onHoverVialChange={setHoveringVial}
          onDraggingChange={setDraggingVial}
          onFallback={() => setWebglFallback(true)}
        />
      )}

      {/* 3D->2D Projected Macro Callout Pins (Act 4, zero React re-renders) */}
      <div
        aria-hidden="true"
        className="hidden md:block fixed inset-0 z-20 pointer-events-none overflow-hidden"
      >
        {MACRO_PINS.map((pin, idx) => (
          <div
            key={pin.code}
            ref={(el) => {
              pinElementRefs.current[idx] = el;
            }}
            style={{ opacity: 0, transform: "translate3d(-999px, -999px, 0)" }}
            className="absolute top-0 left-0 -translate-y-1/2 flex items-center gap-2.5 transition-none"
          >
            <span className="relative flex h-3.5 w-3.5 items-center justify-center">
              <span
                className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping"
                style={{ backgroundColor: currentAccentHex }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ backgroundColor: currentAccentHex }}
              />
            </span>
            <div className="h-px w-6 bg-[#F7F5F0]/45" />
            <div className="rounded-xl border border-[#F7F5F0]/18 bg-[#061410]/82 px-3 py-2 backdrop-blur-md shadow-lg">
              <p
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
                style={{ color: currentAccentHex }}
              >
                {pin.code} · {pin.title}
              </p>
              <p className="text-[11px] text-[#F7F5F0]/80 whitespace-nowrap">
                {pin.detail}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Fine-Pointer Reticle Cursor */}
      <div
        ref={reticleRef}
        aria-hidden="true"
        className={cn(
          "hidden md:flex fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 pointer-events-none items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200",
          reticleExpanded
            ? "h-24 w-24 border-[#C6A769] bg-[#C6A769]/15 backdrop-blur-sm"
            : "h-7 w-7 border-[#F7F5F0]/45 bg-transparent"
        )}
      >
        {reticleExpanded && (
          <span className="font-mono text-[9.5px] tracking-[0.18em] text-[#F7F5F0]">
            {draggingVial ? "ÇEVİRİLİYOR" : "İNCELE"}
          </span>
        )}
      </div>

      {/* Fixed Minimalist HUD Header */}
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-4 sm:pt-5 pointer-events-none">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-3">
          <a
            href="#act-1"
            className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-[#F7F5F0]/14 bg-[#061410]/65 px-3.5 py-2 backdrop-blur-md hover:border-[#C6A769]/50 transition-colors"
          >
            <BotanicalEmblem light className="w-7 h-7" />
            <div className="leading-none pr-1">
              <span className="block font-serif text-base sm:text-lg font-semibold tracking-wide text-[#F7F5F0]">
                HAYAL ECZANESİ
              </span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-[#8DA698]">
                Yenimahalle · Ankara
              </span>
            </div>
          </a>

          <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
            {mounted && status && (
              <div className="hidden lg:inline-flex items-center gap-2 rounded-full border border-[#F7F5F0]/14 bg-[#061410]/65 px-3.5 py-2 text-xs backdrop-blur-md">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    status.isOpen
                      ? "bg-emerald-400 animate-pulse"
                      : "bg-[#8DA698]"
                  )}
                />
                <span className="text-[#F7F5F0]/90">{status.badgeText}</span>
                <span className="font-mono text-[#C6A769] pl-1 border-l border-[#F7F5F0]/15">
                  {status.formattedTime}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={
                soundEnabled ? "Ambiyans sesini kapat" : "Ambiyans sesini aç"
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-mono uppercase tracking-[0.12em] backdrop-blur-md transition-colors cursor-pointer",
                soundEnabled
                  ? "border-[#C6A769] bg-[#C6A769]/20 text-[#C6A769]"
                  : "border-[#F7F5F0]/18 bg-[#061410]/65 text-[#F7F5F0]/80 hover:border-[#C6A769]"
              )}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? "Ses Açık" : "Ses"}
              </span>
            </button>

            <MagneticButton>
              <a
                href={buildWhatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[#091F18] transition-all hover:brightness-110"
                style={{ backgroundColor: currentAccentHex }}
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* Right Vertical 6-Chapter Navigator */}
      <nav
        aria-label="Sahne bölümleri"
        className="hidden xl:flex fixed right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
      >
        {CHAPTERS.map((ch, idx) => {
          const isCurrent = activeChapter === idx;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="group flex items-center gap-2.5 py-0.5 cursor-pointer"
            >
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.18em] transition-all",
                  isCurrent
                    ? "text-[#F7F5F0] opacity-100"
                    : "text-[#8DA698] opacity-45 group-hover:opacity-90"
                )}
              >
                {ch.code} · {ch.label}
              </span>
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  isCurrent ? "w-6" : "w-2 bg-[#F7F5F0]/30 group-hover:w-3.5"
                )}
                style={
                  isCurrent ? { backgroundColor: currentAccentHex } : undefined
                }
              />
            </a>
          );
        })}
      </nav>

      {/* Bottom-Left Telemetry Progress */}
      <div
        aria-hidden="true"
        className="hidden lg:flex fixed bottom-7 left-8 z-30 pointer-events-none items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#8DA698]"
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: currentAccentHex }}
        />
        <span>SAHNE AKIŞI</span>
        <span className="text-[#F7F5F0] tabular-nums">
          {String(scrollPercent).padStart(2, "0")}%
        </span>
      </div>

      {/* ACT 1: PORTAL HERO (GPU Cross Particles) */}
      <section
        id="act-1"
        className="relative z-10 min-h-[120vh] flex flex-col justify-between px-4 sm:px-8 pt-28 pb-12 pointer-events-none"
      >
        <div className="act1-content mx-auto w-full max-w-7xl my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-[#F7F5F0]/15 bg-[#061410]/65 px-4 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-[#C6A769] backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>39.96°N · 32.78°E · KARŞIYAKA / YENİMAHALLE</span>
            </div>

            <h1 className="hero-stagger font-serif text-[clamp(3.1rem,7.2vw,6.4rem)] leading-[0.94] tracking-[-0.025em] font-medium text-[#F7F5F0]">
              <span className="block overflow-hidden">Bilimin Zarafeti,</span>
              <span
                className="block italic mt-1 transition-colors duration-500"
                style={{ color: currentAccentHex }}
              >
                Şifanın Huzurlu Hali.
              </span>
            </h1>

            <p className="hero-stagger max-w-lg text-sm sm:text-base leading-relaxed text-[#F7F5F0]/75">
              Hayal Eczanesi&apos;nin 5 uzmanlık dünyasını gerçek zamanlı 3D
              sahnede keşfedin. Kaydırdıkça parçacıklar şekil değiştirir,
              şişeyi sürükledikçe içindeki serum fiziksel olarak çalkalanır.
            </p>

            <div className="hero-stagger pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
              <MagneticButton>
                <a
                  href="#act-2"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#F7F5F0] px-6 py-3.5 text-sm font-semibold text-[#091F18] hover:bg-[#C6A769] transition-colors"
                >
                  <span>3D Vitrini Keşfet</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
              </MagneticButton>
              <MagneticButton>
                <a
                  href="#act-3"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F7F5F0]/22 bg-[#061410]/55 px-5 py-3.5 text-sm font-medium text-[#F7F5F0] hover:border-[#C6A769] backdrop-blur-md transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#C6A769]" />
                  <span>Danışmanlık Sihirbazı</span>
                </a>
              </MagneticButton>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-[#8DA698]">
          <span>KARŞIYAKA MAH. 521. CADDE NO: 8/A</span>
          <span className="inline-flex items-center gap-2">
            <span>KAYDIRIN</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#C6A769]" />
          </span>
        </div>
      </section>

      {/* ACT 2: INTERACTIVE 3D 5-VIAL MIRROR SHOWCASE (DNA Helix Particles) */}
      <section
        id="act-2"
        className="relative z-10 min-h-[155vh] px-4 sm:px-8 py-24 flex flex-col justify-between pointer-events-none overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-0 whitespace-nowrap select-none opacity-[0.045]"
        >
          <p className="kinetic-band font-serif text-[clamp(5rem,13vw,12rem)] uppercase tracking-[0.08em] text-[#F7F5F0]">
            HAYAL ECZANESİ · DERMOKOZMETİK · ANNE &amp; BEBEK · MAJİSTRAL ·
            FİTOTERAPİ ·
          </p>
        </div>

        <div className="sticky top-24 mx-auto w-full max-w-7xl flex flex-col justify-between min-h-[calc(100vh-8rem)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              data-ui-interactive
              className="lg:col-span-5 pointer-events-auto rounded-[1.75rem] border border-[#F7F5F0]/14 bg-[#061410]/74 p-6 sm:p-8 backdrop-blur-xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVial.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs uppercase tracking-[0.2em]"
                      style={{ color: currentAccentHex }}
                    >
                      {activeVial.code} / 05 · {activeVial.subtitle}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8DA698]">
                      <MoveHorizontal className="w-3.5 h-3.5 text-[#C6A769]" />
                      <span>Sürükle &amp; ←/→</span>
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F7F5F0]">
                      {activeVial.title}
                    </h2>
                    <p className="text-sm sm:text-base font-medium text-[#F7F5F0]/90">
                      {activeVial.headline}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-[#F7F5F0]/72">
                    {activeVial.description}
                  </p>

                  <ul className="space-y-2 border-t border-[#F7F5F0]/10 pt-4">
                    {activeVial.specs.map((spec) => (
                      <li
                        key={spec}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F7F5F0]/88"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: currentAccentHex }}
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <MagneticButton>
                      <a
                        href={buildWhatsappHref(activeVial.whatsappPrompt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#091F18] transition-transform hover:scale-[1.02]"
                        style={{ backgroundColor: currentAccentHex }}
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Eczacıya Sor</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </MagneticButton>
                    <a
                      href={PHARMACY_DATA.phone.telHref}
                      className="inline-flex items-center gap-2 rounded-full border border-[#F7F5F0]/18 px-4 py-2.5 text-xs font-mono text-[#F7F5F0]/85 hover:border-[#F7F5F0]/45 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{PHARMACY_DATA.phone.display}</span>
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div
            data-ui-interactive
            className="pointer-events-auto mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F7F5F0]/14 bg-[#061410]/74 p-2.5 backdrop-blur-xl"
          >
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {VIALS_CONFIG.map((vial, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={vial.id}
                    type="button"
                    onClick={() => handleSelectVial(idx)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono uppercase tracking-[0.12em] transition-all cursor-pointer whitespace-nowrap",
                      selected
                        ? "text-[#091F18] font-semibold shadow-sm"
                        : "text-[#F7F5F0]/70 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/8"
                    )}
                    style={
                      selected ? { backgroundColor: vial.accentHex } : undefined
                    }
                  >
                    <span>{vial.code}</span>
                    <span>{vial.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                aria-label="Önceki uzmanlık şişesi"
                onClick={() => handleStep(-1)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7F5F0]/18 text-[#F7F5F0] hover:border-[#C6A769] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Sonraki uzmanlık şişesi"
                onClick={() => handleStep(1)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7F5F0]/18 text-[#F7F5F0] hover:border-[#C6A769] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 3: 3D-REACTIVE CONSULTATION WIZARD */}
      <ConsultationWizard3D
        accentHex={currentAccentHex}
        onPreviewUpdate={handleWizardPreview}
      />

      {/* ACT 4: MACRO EXPLODED-VIEW CLINICAL ANATOMY (Orbital Ring Particles) */}
      <section
        id="act-4"
        className="relative z-10 min-h-[150vh] px-4 sm:px-8 py-28 pointer-events-none"
      >
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-12">
            <div className="space-y-3">
              <span
                className="font-mono text-xs uppercase tracking-[0.22em]"
                style={{ color: currentAccentHex }}
              >
                04 · Yakın Plan Klinik Anatomi
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#F7F5F0] leading-tight">
                Her Detayda
                <span
                  className="italic block"
                  style={{ color: currentAccentHex }}
                >
                  Bilimsel Özen.
                </span>
              </h2>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#8DA698]">
                Kaydırdıkça 3D formülasyon bileşenlerine ayrılır · Sürükleyerek
                sıvıyı çalkalayın
              </p>
            </div>

            <div className="space-y-8">
              {ANATOMY_PANELS.map((panel) => (
                <article
                  key={panel.code}
                  data-ui-interactive
                  className="anatomy-card pointer-events-auto rounded-3xl border border-[#F7F5F0]/14 bg-[#061410]/74 p-6 sm:p-8 backdrop-blur-xl"
                >
                  <span
                    className="font-mono text-xs tracking-[0.2em]"
                    style={{ color: currentAccentHex }}
                  >
                    {panel.code} · {panel.label}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#F7F5F0]">
                    {panel.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#F7F5F0]/75">
                    {panel.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACT 5: HORIZONTAL PINNED HEALTH JOURNAL */}
      <HealthJournal3D accentHex={currentAccentHex} />

      {/* ACT 6: ACCESS PORTAL */}
      <AccessPortal3D accentHex={currentAccentHex} />
    </div>
  );
}

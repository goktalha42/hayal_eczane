"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { buildWhatsappHref } from "@/data/pharmacy";
import { VIALS_CONFIG } from "@/lib/scene3d/vialsConfig";
import { MagneticButton } from "@/components/MagneticButton";
import type { PaletteOverride } from "./WebGLStage";

interface WizardOption {
  id: string;
  label: string;
  hint: string;
  vialIndex: number;
  palette: PaletteOverride;
}

const STEP_1_FOCUS: WizardOption[] = [
  {
    id: "cilt-bariyeri",
    label: "Cilt Bariyeri & Kuruluk",
    hint: "Nem dengesi, hassasiyet ve leke/güneş koruması",
    vialIndex: 0,
    palette: {
      bgHex: "#EDF4F0",
      accentHex: "#0F5132",
      liquidHex: "#10B981",
    },
  },
  {
    id: "anne-bebek",
    label: "Anne & Bebek Bakımı",
    hint: "Yenidoğan hassasiyeti, pişik ve gebelik dönemi",
    vialIndex: 1,
    palette: {
      bgHex: "#F7EFE8",
      accentHex: "#9A5B25",
      liquidHex: "#F59E0B",
    },
  },
  {
    id: "takviye-direnc",
    label: "Mevsimsel Direnç & Takviye",
    hint: "Vitamin/mineral zamanlaması ve fitoterapi uyumu",
    vialIndex: 3,
    palette: {
      bgHex: "#EEF5EC",
      accentHex: "#166534",
      liquidHex: "#22C55E",
    },
  },
  {
    id: "duzenli-takip",
    label: "Reçete & Kronik Takip",
    hint: "Majistral formülasyon ve ölçüm cihazı eğitimi",
    vialIndex: 2,
    palette: {
      bgHex: "#EBF3F8",
      accentHex: "#0C4A6E",
      liquidHex: "#0EA5E9",
    },
  },
];

const STEP_2_CONTEXT = [
  {
    id: "ankara-kuru",
    label: "Ankara Kuru İklimi & Isıtıcılar",
    hint: "Düşük nem ve rüzgâra bağlı kuruluk / gerginlik",
  },
  {
    id: "gunes-dis-mekan",
    label: "Yoğun Gün Işığı & Dış Mekân",
    hint: "UV hassasiyeti ve gün boyu koruma ihtiyacı",
  },
  {
    id: "hassas-donem",
    label: "Hassas Dönem / Alerjik Eğilim",
    hint: "Parfümsüz, kısa ve sade içerik önceliği",
  },
  {
    id: "yogun-tempo",
    label: "Yoğun İş & Günlük Tempo",
    hint: "Pratik, tek bakışta takip edilebilir rutin",
  },
];

const STEP_3_GOAL = [
  {
    id: "onarim",
    label: "Bariyer Onarımı & Nazik Bakım",
    guidance:
      "pH dengeli nazik temizleyici, seramid/panthenol içerikli bariyer destek ve düzenli UV koruma adımları ön planda değerlendirilir.",
  },
  {
    id: "icerik-guvenligi",
    label: "Sade İçerik & Uyum Kontrolü",
    guidance:
      "Mevcut bakım veya reçeteli ürünlerinizin içerik listesi birlikte incelenerek gereksiz çakışmalar sadeleştirilir.",
  },
  {
    id: "zamanlama",
    label: "Etkileşim & Doğru Zamanlama Planı",
    guidance:
      "Kullandığınız düzenli ilaçlarla takviyelerinizin aç/tok ve saat aralıkları eczacımız tarafından düzenlenir.",
  },
  {
    id: "yuz-yuze",
    label: "Karşıyaka Eczanemizde Birebir Görüşme",
    guidance:
      "Hafta içi 08:30–19:00 ve Cumartesi 09:30–17:00 saatlerinde eczanemizde yüz yüze detaylı bilgilendirme alabilirsiniz.",
  },
];

interface ConsultationWizard3DProps {
  accentHex: string;
  onPreviewUpdate: (vialIndex: number, palette: PaletteOverride | null) => void;
}

export function ConsultationWizard3D({
  accentHex,
  onPreviewUpdate,
}: ConsultationWizard3DProps) {
  const [step, setStep] = useState(0);
  const [focusOpt, setFocusOpt] = useState<WizardOption | null>(null);
  const [contextOpt, setContextOpt] = useState<
    (typeof STEP_2_CONTEXT)[number] | null
  >(null);
  const [goalOpt, setGoalOpt] = useState<(typeof STEP_3_GOAL)[number] | null>(
    null
  );

  const handleSelectFocus = (opt: WizardOption) => {
    setFocusOpt(opt);
    onPreviewUpdate(opt.vialIndex, opt.palette);
    setStep(1);
  };

  const handleSelectContext = (opt: (typeof STEP_2_CONTEXT)[number]) => {
    setContextOpt(opt);
    setStep(2);
  };

  const handleSelectGoal = (opt: (typeof STEP_3_GOAL)[number]) => {
    setGoalOpt(opt);
    setStep(3);
  };

  const handleReset = () => {
    setStep(0);
    setFocusOpt(null);
    setContextOpt(null);
    setGoalOpt(null);
    onPreviewUpdate(0, null);
  };

  const linkedVial =
    VIALS_CONFIG[focusOpt?.vialIndex ?? 0] ?? VIALS_CONFIG[0];

  const whatsappSummary = `Merhaba Hayal Eczanesi, 3D danışmanlık rehberiniz üzerinden bir profil oluşturdum:\n• Odak: ${focusOpt?.label ?? "-"}\n• Koşul: ${contextOpt?.label ?? "-"}\n• Öncelik: ${goalOpt?.label ?? "-"}\nBu konuda eczacınızdan ön bilgi alabilir miyim?`;

  return (
    <section
      id="act-3"
      className="relative z-10 min-h-screen px-4 sm:px-8 py-24 flex items-center pointer-events-none"
    >
      <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div
          data-ui-interactive
          className="lg:col-span-6 pointer-events-auto rounded-[2rem] border border-[#0F2920]/12 bg-white/80 p-6 sm:p-9 backdrop-blur-2xl shadow-[0_24px_70px_-22px_rgba(15,41,32,0.16)] space-y-6 text-[#0F2920]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" style={{ color: accentHex }} />
              <span style={{ color: accentHex }}>
                03 · 3D Tepkili Danışmanlık Sihirbazı
              </span>
            </div>
            <span className="font-mono text-xs text-[#466156]">
              {step < 3 ? `Adım 0${step + 1} / 03` : "Profil Hazır"}
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0F2920] leading-tight">
              İhtiyacınızı Seçin,
              <span className="italic" style={{ color: accentHex }}>
                {" "}
                3D Sahne Yanıt Versin.
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#466156]">
              Seçimlerinize göre sağdaki 3D cam formülasyon canlı renklenir;
              sonunda eczacımıza iletebileceğiniz bilgilendirme özeti oluşur.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-1.5 rounded-full bg-[#0F2920]/10 overflow-hidden"
              >
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: step > i ? "100%" : step === i ? "55%" : "0%",
                    backgroundColor: accentHex,
                  }}
                />
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="wiz-step-0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                <p className="text-sm font-medium text-[#0F2920]">
                  1. Hangi alanda eczacı rehberliği arıyorsunuz?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STEP_1_FOCUS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectFocus(opt)}
                      className="group text-left rounded-2xl border border-[#0F2920]/12 bg-[#F7F9F7]/90 p-4 transition-all hover:border-[#0F5132] hover:bg-white cursor-pointer"
                    >
                      <p className="font-serif text-lg font-semibold text-[#0F2920] group-hover:text-[#0F5132] transition-colors">
                        {opt.label}
                      </p>
                      <p className="mt-1 text-xs text-[#466156] leading-relaxed">
                        {opt.hint}
                      </p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="wiz-step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                <p className="text-sm font-medium text-[#0F2920]">
                  2. Günlük koşulunuzu en iyi hangisi anlatıyor?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STEP_2_CONTEXT.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectContext(opt)}
                      className="group text-left rounded-2xl border border-[#0F2920]/12 bg-[#F7F9F7]/90 p-4 transition-all hover:border-[#0F5132] hover:bg-white cursor-pointer"
                    >
                      <p className="font-serif text-lg font-semibold text-[#0F2920] group-hover:text-[#0F5132] transition-colors">
                        {opt.label}
                      </p>
                      <p className="mt-1 text-xs text-[#466156] leading-relaxed">
                        {opt.hint}
                      </p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="wiz-step-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                <p className="text-sm font-medium text-[#0F2920]">
                  3. Öncelikli beklentiniz nedir?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STEP_3_GOAL.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectGoal(opt)}
                      className="group text-left rounded-2xl border border-[#0F2920]/12 bg-[#F7F9F7]/90 p-4 transition-all hover:border-[#0F5132] hover:bg-white cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span className="font-serif text-lg font-semibold text-[#0F2920] group-hover:text-[#0F5132] transition-colors">
                        {opt.label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#0F5132] shrink-0" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="wiz-step-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div className="rounded-2xl border border-[#0F5132]/20 bg-[#EDF4F0]/90 p-5 space-y-3">
                  <div
                    className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em]"
                    style={{ color: accentHex }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Önerilen Danışmanlık Odakları: {linkedVial.title}</span>
                  </div>
                  <p className="text-sm text-[#0F2920] leading-relaxed">
                    {goalOpt?.guidance}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono text-[#466156]">
                    <span className="rounded-full border border-[#0F2920]/12 bg-white/80 px-2.5 py-1">
                      {focusOpt?.label}
                    </span>
                    <span className="rounded-full border border-[#0F2920]/12 bg-white/80 px-2.5 py-1">
                      {contextOpt?.label}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <MagneticButton>
                    <a
                      href={buildWhatsappHref(whatsappSummary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-md"
                      style={{ backgroundColor: accentHex }}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Bu Profili WhatsApp&apos;tan Gönder</span>
                    </a>
                  </MagneticButton>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2920]/18 bg-white/70 px-4 py-3 text-xs font-mono text-[#0F2920] hover:border-[#0F5132] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Baştan Seç</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-[11px] text-[#466156] border-t border-[#0F2920]/10 pt-3">
            6197 sayılı kanun kapsamında yalnızca genel eczacı bilgilendirmesi
            içindir; tıbbi tanı veya ilaç satışı içermez.
          </p>
        </div>
      </div>
    </section>
  );
}

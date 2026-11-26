"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { PHARMACY_DATA, buildWhatsappHref } from "@/data/pharmacy";
import { usePharmacyStatus } from "@/hooks/usePharmacyStatus";
import { MagneticButton } from "@/components/MagneticButton";
import { cn } from "@/lib/utils";

export function AccessPortal3D({ accentHex }: { accentHex: string }) {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { mounted, status } = usePharmacyStatus();

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(PHARMACY_DATA.address.full);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  return (
    <section
      id="act-6"
      className="relative z-10 min-h-screen px-4 sm:px-8 pt-24 pb-14 flex items-center"
    >
      <div
        data-ui-interactive
        className="mx-auto w-full max-w-7xl rounded-[2.25rem] border border-[#F7F5F0]/15 bg-[#061410]/84 p-6 sm:p-10 lg:p-12 backdrop-blur-2xl shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)] space-y-12"
      >
        {/* Header + Live Clock */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#F7F5F0]/12 pb-8">
          <div className="space-y-3">
            <span
              className="font-mono text-xs uppercase tracking-[0.22em]"
              style={{ color: accentHex }}
            >
              06 · Ziyaret, Konum &amp; Doğrudan Erişim
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#F7F5F0]">
              {PHARMACY_DATA.name}
            </h2>
            <p className="text-sm sm:text-base text-[#8DA698]">
              {PHARMACY_DATA.address.full}
            </p>
          </div>

          {mounted && status && (
            <div className="rounded-2xl border border-[#F7F5F0]/14 bg-[#091F18]/80 px-5 py-4 space-y-1">
              <div
                className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em]"
                style={{ color: accentHex }}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {status.formattedDate} · {status.formattedTime}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#F7F5F0]">
                {status.headline}
              </p>
              <p className="text-xs text-[#8DA698]">{status.detail}</p>
            </div>
          )}
        </div>

        {/* Map + Weekly Hours Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="overflow-hidden rounded-[1.5rem] border border-[#F7F5F0]/14 bg-[#091F18]">
              <div className="aspect-[16/10] w-full">
                <iframe
                  title="Hayal Eczanesi Google Haritalar"
                  src={PHARMACY_DATA.address.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 invert-[90%] hue-rotate-180 contrast-95"
                />
              </div>
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-[#061410]/90">
                <p className="text-xs sm:text-sm text-[#F7F5F0]/90">
                  {PHARMACY_DATA.address.full}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F5F0]/20 px-3.5 py-1.5 text-xs text-[#F7F5F0] hover:border-[#C6A769] cursor-pointer"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#C6A769]" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>
                  <a
                    href={PHARMACY_DATA.address.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#091F18]"
                    style={{ backgroundColor: accentHex }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Haritada Aç</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <MagneticButton className="w-full">
                <a
                  href={buildWhatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-[#091F18] transition-transform hover:scale-[1.01]"
                  style={{ backgroundColor: accentHex }}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Danışma</span>
                </a>
              </MagneticButton>
              <a
                href={PHARMACY_DATA.phone.telHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F7F5F0]/20 bg-[#F7F5F0]/5 px-5 py-3.5 text-sm font-mono text-[#F7F5F0] hover:border-[#C6A769] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C6A769]" />
                <span>{PHARMACY_DATA.phone.display}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-5 rounded-[1.5rem] border border-[#F7F5F0]/14 bg-[#091F18]/55 p-5 sm:p-7">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#8DA698]">
                  7 Günlük Çalışma Takvimi
                </p>
                {mounted && status && (
                  <span className="rounded-full bg-[#F7F5F0]/10 px-3 py-1 text-[11px] font-mono text-[#F7F5F0]">
                    {status.badgeText}
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#F7F5F0]/10">
                {PHARMACY_DATA.schedule.map((row, idx) => {
                  const isToday = mounted && status?.dayIndex === idx;
                  return (
                    <li
                      key={row.day}
                      className={cn(
                        "flex items-center justify-between py-2.5 px-3 rounded-lg transition-colors",
                        isToday && "bg-[#F7F5F0]/10"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-medium text-[#F7F5F0]">
                          {row.day}
                        </span>
                        {isToday && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-mono uppercase text-[#091F18] font-semibold"
                            style={{ backgroundColor: accentHex }}
                          >
                            Bugün
                          </span>
                        )}
                      </div>
                      <span
                        className={cn(
                          "font-mono text-xs sm:text-sm",
                          row.isClosed
                            ? "text-[#8DA698]"
                            : isToday
                              ? "font-semibold text-[#F7F5F0]"
                              : "text-[#F7F5F0]/80"
                        )}
                      >
                        {isToday && status?.isDutyToday
                          ? "Nöbetçi · 24 Saat Açık"
                          : row.hoursText}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <a
              href={PHARMACY_DATA.officialDutyLookupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#C6A769]/35 bg-[#C6A769]/10 px-4 py-3.5 text-xs sm:text-sm text-[#F7F5F0] hover:bg-[#C6A769]/20 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#C6A769] shrink-0" />
                <span>Ankara Eczacı Odası Nöbetçi Eczane Listesi</span>
              </div>
              <ExternalLink className="w-4 h-4 text-[#C6A769] shrink-0" />
            </a>
          </div>
        </div>

        {/* Spring Accordion FAQs */}
        <div className="space-y-4 pt-2 border-t border-[#F7F5F0]/10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8DA698]">
            Sıkça Sorulan Sorular
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PHARMACY_DATA.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-[#F7F5F0]/12 bg-[#091F18]/50 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
                  >
                    <span className="font-serif text-lg font-medium text-[#F7F5F0]">
                      {faq.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ type: "spring", stiffness: 280, damping: 22 }}
                      className="shrink-0 text-[#C6A769]"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="px-4 pb-4 text-xs sm:text-sm leading-relaxed text-[#F7F5F0]/75 border-t border-[#F7F5F0]/8 pt-2.5">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monumental Footer + Legal Notice */}
        <div className="space-y-5 pt-4 border-t border-[#F7F5F0]/10">
          <div className="py-2 text-center select-none">
            <p className="font-serif text-[clamp(2rem,7.5vw,5.8rem)] leading-none tracking-[0.06em] text-[#F7F5F0]/10 uppercase font-medium">
              Hayal Eczanesi
            </p>
          </div>

          <p className="rounded-xl border border-[#F7F5F0]/10 bg-[#091F18]/75 p-4 text-xs leading-relaxed text-[#8DA698]">
            {PHARMACY_DATA.legalNotice}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#8DA698]">
            <span>
              © {new Date().getFullYear()} {PHARMACY_DATA.name} · Tüm hakları
              saklıdır.
            </span>
            <span className="font-mono uppercase tracking-[0.14em] text-[#C6A769]">
              Karşıyaka · Yenimahalle · Ankara
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

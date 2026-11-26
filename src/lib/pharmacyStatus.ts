import { PHARMACY_DATA } from "@/data/pharmacy";

export type PharmacyStateKind = "duty" | "open" | "closing-soon" | "closed";

export interface PharmacyLiveStatus {
  kind: PharmacyStateKind;
  isOpen: boolean;
  isDutyToday: boolean;
  badgeText: string;
  headline: string;
  detail: string;
  formattedTime: string;
  formattedDate: string;
  dayIndex: number; // 0 = Pazartesi ... 6 = Pazar
  dayLabel: string;
}

const WEEKDAY_MAP: Record<string, { index: number; label: string }> = {
  Mon: { index: 0, label: "Pazartesi" },
  Tue: { index: 1, label: "Salı" },
  Wed: { index: 2, label: "Çarşamba" },
  Thu: { index: 3, label: "Perşembe" },
  Fri: { index: 4, label: "Cuma" },
  Sat: { index: 5, label: "Cumartesi" },
  Sun: { index: 6, label: "Pazar" },
};

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function formatDurationTurkish(totalMinutes: number): string {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs} saat ${mins} dakika`;
  if (hrs > 0) return `${hrs} saat`;
  return `${mins} dakika`;
}

function getNextOpeningInfo(currentDayIndex: number, currentMinutes: number): string {
  for (let offset = 0; offset <= 7; offset++) {
    const checkIdx = (currentDayIndex + offset) % 7;
    const schedule = PHARMACY_DATA.schedule[checkIdx];
    if (!schedule || schedule.isClosed || !schedule.open) continue;

    const openMin = toMinutes(schedule.open);
    if (offset === 0 && currentMinutes < openMin) {
      return `Bugün ${schedule.open}'da açılıyor`;
    }
    if (offset === 1) {
      return `Yarın ${schedule.open}'da açılıyor`;
    }
    if (offset > 1) {
      return `${schedule.day} ${schedule.open}'da açılıyor`;
    }
  }
  return "Çalışma saatlerimizi inceleyin";
}

export function getPharmacyLiveStatus(now: Date = new Date()): PharmacyLiveStatus {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  const weekdayShort = get("weekday");

  const isoDate = `${year}-${month}-${day}`;
  const dayMeta = WEEKDAY_MAP[weekdayShort] ?? { index: 0, label: "Pazartesi" };
  const currentMinutes = hour * 60 + minute;

  const formattedTime = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  const formattedDate = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    weekday: "long",
  }).format(now);

  const isDutyToday = PHARMACY_DATA.dutyDates.includes(isoDate);

  if (isDutyToday) {
    return {
      kind: "duty",
      isOpen: true,
      isDutyToday: true,
      badgeText: "Bugün Nöbetçiyiz · 24 Saat Açık",
      headline: "Nöbetçi Eczane Hizmeti Aktif",
      detail: "Yenimahalle Karşıyaka bölgesinde kesintisiz gece eczacılığı danışmanlığı",
      formattedTime,
      formattedDate,
      dayIndex: dayMeta.index,
      dayLabel: dayMeta.label,
    };
  }

  const todaySchedule = PHARMACY_DATA.schedule[dayMeta.index];

  if (!todaySchedule || todaySchedule.isClosed || !todaySchedule.open || !todaySchedule.close) {
    return {
      kind: "closed",
      isOpen: false,
      isDutyToday: false,
      badgeText: "Şu An Kapalı",
      headline: "Bugün Kapalıyız",
      detail: getNextOpeningInfo(dayMeta.index, currentMinutes),
      formattedTime,
      formattedDate,
      dayIndex: dayMeta.index,
      dayLabel: dayMeta.label,
    };
  }

  const openMin = toMinutes(todaySchedule.open);
  const closeMin = toMinutes(todaySchedule.close);

  if (currentMinutes >= openMin && currentMinutes < closeMin) {
    const remaining = closeMin - currentMinutes;
    const isClosingSoon = remaining <= 45;
    return {
      kind: isClosingSoon ? "closing-soon" : "open",
      isOpen: true,
      isDutyToday: false,
      badgeText: isClosingSoon ? `Kapanışa ${remaining} dk` : "Şu An Açık",
      headline: isClosingSoon
        ? `Bugün ${todaySchedule.close}'a kadar hizmetinizdeyiz`
        : `Eczanemiz ${todaySchedule.close}'a kadar açık`,
      detail: isClosingSoon
        ? `Kapanışa ${formatDurationTurkish(remaining)} kaldı`
        : `Kapanışa ${formatDurationTurkish(remaining)} var · ${todaySchedule.hoursText}`,
      formattedTime,
      formattedDate,
      dayIndex: dayMeta.index,
      dayLabel: dayMeta.label,
    };
  }

  return {
    kind: "closed",
    isOpen: false,
    isDutyToday: false,
    badgeText: "Şu An Kapalı",
    headline: "Mesai Saatleri Dışındayız",
    detail: getNextOpeningInfo(dayMeta.index, currentMinutes),
    formattedTime,
    formattedDate,
    dayIndex: dayMeta.index,
    dayLabel: dayMeta.label,
  };
}

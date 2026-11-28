import { useEffect, useState } from "react";
import { IconClock } from "@tabler/icons-react";
import { cn } from "cn";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";

const DAYS = [
  { key: "Senin", short: "Sen" },
  { key: "Selasa", short: "Sel" },
  { key: "Rabu", short: "Rab" },
  { key: "Kamis", short: "Kam" },
  { key: "Jumat", short: "Jum" },
  { key: "Sabtu", short: "Sab" },
  { key: "Minggu", short: "Min" },
] as const;

type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

function formatDaysLabel(selected: boolean[]): string {
  const activeIndices = selected
    .map((on, i) => (on ? i : -1))
    .filter((i) => i >= 0);

  if (activeIndices.length === 0) return "";
  if (activeIndices.length === 7) return "Setiap Hari";

  const ranges: Array<[number, number]> = [];
  for (const idx of activeIndices) {
    const last = ranges[ranges.length - 1];
    if (last && last[1] === idx - 1) {
      last[1] = idx;
    } else {
      ranges.push([idx, idx]);
    }
  }

  return ranges
    .map(([start, end]) =>
      start === end ? DAYS[start].key : `${DAYS[start].key} - ${DAYS[end].key}`,
    )
    .join(", ");
}

function toDotTime(hhmm: string): string {
  return hhmm.replace(":", ".");
}

function toColonTime(dotOrColon: string): string {
  return dotOrColon.replace(".", ":").padStart(5, "0");
}

function parseOpeningHours(raw: string): {
  days: boolean[];
  openTime: string;
  closeTime: string;
  isCustom: boolean;
} {
  const trimmed = raw.trim();
  const defaultDays = [true, true, true, true, true, true, false];
  if (!trimmed) {
    return { days: defaultDays, openTime: "08:00", closeTime: "17:00", isCustom: false };
  }

  const timeMatch = trimmed.match(/(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/);
  if (!timeMatch) {
    return { days: defaultDays, openTime: "08:00", closeTime: "17:00", isCustom: true };
  }

  const openTime = toColonTime(timeMatch[1]);
  const closeTime = toColonTime(timeMatch[2]);
  const dayPart = trimmed.slice(0, timeMatch.index).replace(/[,\s]+$/, "").trim();

  if (!dayPart || /^setiap hari$/i.test(dayPart)) {
    return {
      days: [true, true, true, true, true, true, true],
      openTime,
      closeTime,
      isCustom: false,
    };
  }

  const parsedDays = [false, false, false, false, false, false, false];
  const segments = dayPart.split(",").map((s) => s.trim()).filter(Boolean);
  for (const seg of segments) {
    const pair = seg.split(/\s*[-–]\s*/);
    if (pair.length === 2) {
      const start = DAYS.findIndex((d) => d.key.toLowerCase() === pair[0].toLowerCase());
      const end = DAYS.findIndex((d) => d.key.toLowerCase() === pair[1].toLowerCase());
      if (start >= 0 && end >= start) {
        for (let i = start; i <= end; i++) parsedDays[i] = true;
        continue;
      }
    }
    const single = DAYS.findIndex((d) => d.key.toLowerCase() === seg.toLowerCase());
    if (single >= 0) {
      parsedDays[single] = true;
    } else {
      return { days: defaultDays, openTime, closeTime, isCustom: true };
    }
  }

  return { days: parsedDays, openTime, closeTime, isCustom: false };
}

export function OpeningHoursPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const [days, setDays] = useState<boolean[]>([true, true, true, true, true, true, false]);
  const [openTime, setOpenTime] = useState("08:00");
  const [closeTime, setCloseTime] = useState("17:00");
  const [customMode, setCustomMode] = useState(false);

  useEffect(() => {
    const parsed = parseOpeningHours(value);
    setDays(parsed.days);
    setOpenTime(parsed.openTime);
    setCloseTime(parsed.closeTime);
    setCustomMode(parsed.isCustom);
  }, [value]);

  function commitStructured(nextDays: boolean[], nextOpen: string, nextClose: string) {
    const dayLabel = formatDaysLabel(nextDays);
    if (!dayLabel) {
      onChange("");
      return;
    }
    onChange(`${dayLabel}, ${toDotTime(nextOpen)} - ${toDotTime(nextClose)}`);
  }

  function toggleDay(index: DayIndex) {
    const nextDays = days.map((v, i) => (i === index ? !v : v));
    setDays(nextDays);
    commitStructured(nextDays, openTime, closeTime);
  }

  function applyPreset(nextDays: boolean[]) {
    setDays(nextDays);
    commitStructured(nextDays, openTime, closeTime);
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/20 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor="set-hours-open" className="flex items-center gap-1.5">
          <IconClock className="size-3.5 text-muted-foreground" />
          <span>Jam Operasional</span>
        </Label>
        <div className="flex items-center gap-2.5 text-xs">
          {!customMode && (
            <>
              <button
                type="button"
                onClick={() => applyPreset([true, true, true, true, true, true, false])}
                className="cursor-pointer text-muted-foreground hover:text-foreground hover:underline"
              >
                Sen–Sab
              </button>
              <button
                type="button"
                onClick={() => applyPreset([true, true, true, true, true, true, true])}
                className="cursor-pointer text-muted-foreground hover:text-foreground hover:underline"
              >
                Setiap Hari
              </button>
              <span className="text-border">·</span>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !customMode;
              setCustomMode(next);
              if (!next) {
                commitStructured(days, openTime, closeTime);
              }
            }}
            className="cursor-pointer font-medium text-primary hover:underline"
          >
            {customMode ? "Pemilih jam" : "Teks manual"}
          </button>
        </div>
      </div>

      {customMode ? (
        <Input
          id="set-hours-open"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Senin - Sabtu, 08.00 - 17.00"
        />
      ) : (
        <>
          <div
            className="inline-flex w-fit flex-wrap gap-1 rounded-lg bg-muted/70 p-1"
            role="group"
            aria-label="Pilih hari buka"
          >
            {DAYS.map((day, idx) => {
              const active = days[idx];
              return (
                <button
                  key={day.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleDay(idx as DayIndex)}
                  className={cn(
                    "h-7 min-w-10 cursor-pointer rounded-md px-2.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-card text-foreground shadow-2xs ring-1 ring-border/80"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {day.short}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="grid w-36 gap-1">
              <span className="text-[11px] text-muted-foreground">Jam Buka</span>
              <Input
                id="set-hours-open"
                type="time"
                value={openTime}
                onChange={(e) => {
                  const next = e.target.value || "08:00";
                  setOpenTime(next);
                  commitStructured(days, next, closeTime);
                }}
              />
            </div>
            <div className="grid w-36 gap-1">
              <span className="text-[11px] text-muted-foreground">Jam Tutup</span>
              <Input
                id="set-hours-close"
                type="time"
                value={closeTime}
                onChange={(e) => {
                  const next = e.target.value || "17:00";
                  setCloseTime(next);
                  commitStructured(days, openTime, next);
                }}
              />
            </div>
            <p className="pb-1.5 text-xs text-muted-foreground">
              Tampil:{" "}
              <span className="font-medium text-foreground">
                {value.trim() || "Pilih minimal 1 hari"}
              </span>
            </p>
          </div>
        </>
      )}
    </div>
  );
}

import { useEffect, useId, useState } from "react";
import type { ChangeEvent } from "react";
import {
  formatDateInput,
  formatTimeInput,
  isValidDateInput,
  isValidTimeInput,
  mergeDateAndTime,
} from "../utils/format";

interface DateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const presetClass =
  "rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/80 transition-transform duration-100 ease-out hover:bg-white/10 hover:text-white active:scale-105";
const fieldClass =
  "w-full min-w-0 rounded-xl border border-white/10 bg-[#0b0c0a] px-2.5 py-2 text-sm text-white outline-none transition-colors [color-scheme:dark] focus:border-white/30";
const labelClass = "mb-1.5 block text-[11px] font-medium text-white/45";

export default function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  const id = useId();
  const dateId = `${id}-date`;
  const timeId = `${id}-time`;
  const [dateDraft, setDateDraft] = useState(() => formatDateInput(value));
  const [timeDraft, setTimeDraft] = useState(() => formatTimeInput(value));

  useEffect(() => {
    setDateDraft(formatDateInput(value));
    setTimeDraft(formatTimeInput(value));
  }, [value]);

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextDate = event.target.value;
    if (nextDate !== "" && !isValidDateInput(nextDate)) return;
    setDateDraft(nextDate);
    if (!isValidDateInput(nextDate)) return;
    const fallbackTime = formatTimeInput(value);
    const activeTime = isValidTimeInput(timeDraft) ? timeDraft : fallbackTime;
    if (!isValidTimeInput(activeTime)) return;
    setTimeDraft(activeTime);
    onChange(mergeDateAndTime(nextDate, activeTime));
  };

  const handleTimeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextTime = event.target.value;
    if (nextTime !== "" && !isValidTimeInput(nextTime)) return;
    setTimeDraft(nextTime);
    if (!isValidTimeInput(nextTime)) return;
    const fallbackDate = formatDateInput(value);
    const activeDate = isValidDateInput(dateDraft) ? dateDraft : fallbackDate;
    if (!isValidDateInput(activeDate)) return;
    setDateDraft(activeDate);
    onChange(mergeDateAndTime(activeDate, nextTime));
  };

  const handleDateBlur = () => {
    if (!isValidDateInput(dateDraft)) setDateDraft(formatDateInput(value));
  };

  const handleTimeBlur = () => {
    if (!isValidTimeInput(timeDraft)) setTimeDraft(formatTimeInput(value));
  };

  const applyPreset = (daysAgo: number) => {
    const next = new Date();
    if (daysAgo > 0) next.setDate(next.getDate() - daysAgo);
    const iso = next.toISOString();
    setDateDraft(formatDateInput(iso));
    setTimeDraft(formatTimeInput(iso));
    onChange(iso);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => applyPreset(0)} className={presetClass}>
          Sekarang
        </button>
        <button type="button" onClick={() => applyPreset(1)} className={presetClass}>
          Kemarin
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={dateId} className={labelClass}>
            Tanggal
          </label>
          <input
            id={dateId}
            type="date"
            value={dateDraft}
            onChange={handleDateChange}
            onBlur={handleDateBlur}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={timeId} className={labelClass}>
            Jam
          </label>
          <input
            id={timeId}
            type="time"
            value={timeDraft}
            onChange={handleTimeChange}
            onBlur={handleTimeBlur}
            className={fieldClass}
          />
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState, type CSSProperties } from "react";

import type { DashboardMode } from "@/components/layout/AppHeader";

type DashboardCalendarEvent = {
  date: string;
  title: string;
};

type DashboardCalendarProps = {
  mode: DashboardMode;
  events?: DashboardCalendarEvent[];
};

type CalendarDay = {
  date: Date;
  dateKey: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
};

const weekDays = ["Do", "Se", "Te", "Qu", "Qu", "Se", "Sá"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

function addDays(date: Date, amount: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return nextDate;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatMonthYear(date: Date) {
  const month = date.toLocaleDateString("pt-BR", {
    month: "long",
  });

  return `${capitalize(month)} ${date.getFullYear()}`;
}

function buildCalendarDays(viewDate: Date): CalendarDay[] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const todayKey = formatDateKey(new Date());

  const startOffset = firstDayOfMonth.getDay();
  const visibleStartDate = addDays(firstDayOfMonth, -startOffset);

  const visibleSlots = startOffset + lastDayOfMonth.getDate() > 35 ? 42 : 35;

  return Array.from({ length: visibleSlots }, (_, index) => {
    const date = addDays(visibleStartDate, index);
    const dateKey = formatDateKey(date);

    return {
      date,
      dateKey,
      day: date.getDate(),
      isCurrentMonth: date.getMonth() === month,
      isToday: dateKey === todayKey,
    };
  });
}

export function DashboardCalendar({
  mode,
  events = [],
}: DashboardCalendarProps) {
  const [viewDate, setViewDate] = useState(() => new Date());

  const isMasterMode = mode === "master";

  const calendarTheme = {
    "--dashboard-calendar-accent": isMasterMode ? "#A1B466" : "#7CA2C0",
    "--dashboard-calendar-event": isMasterMode ? "#7B8431" : "#3E7199",
  } as CSSProperties;

  const calendarDays = useMemo(() => buildCalendarDays(viewDate), [viewDate]);

  const eventsByDate = useMemo(() => {
    return events.reduce<Record<string, DashboardCalendarEvent[]>>(
      (accumulator, event) => {
        accumulator[event.date] = accumulator[event.date] ?? [];
        accumulator[event.date].push(event);
        return accumulator;
      },
      {},
    );
  }, [events]);

  const dayHeightClass = calendarDays.length > 35 ? "h-[52px]" : "h-[64px]";

  function handlePreviousMonth() {
    setViewDate((currentDate) => {
      return new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    });
  }

  function handleNextMonth() {
    setViewDate((currentDate) => {
      return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    });
  }

  return (
    <div
      className="hidden h-[546px] rounded-xl bg-[#1E1E1E]/80 px-[59px] py-[49px] text-[#F0EDE8] shadow-2xl backdrop-blur-sm lg:block"
      style={calendarTheme}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-medium leading-none">
          {formatMonthYear(viewDate)}
        </h2>

        <div className="flex items-center gap-[28px]">
          <button
            type="button"
            onClick={handlePreviousMonth}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[24px] leading-none text-[#F0EDE8] transition hover:text-[var(--dashboard-calendar-accent)]"
            aria-label="Mês anterior"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[24px] leading-none text-[#F0EDE8] transition hover:text-[var(--dashboard-calendar-accent)]"
            aria-label="Próximo mês"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-[42px] w-full">
        <div className="grid grid-cols-7 text-center text-[14px] font-medium leading-none text-[#F0EDE8]">
          {weekDays.map((weekDay, index) => (
            <span key={`${weekDay}-${index}`}>{weekDay}</span>
          ))}
        </div>

        <div className="mt-[23px] grid grid-cols-7 border-l border-t border-[#040404]/80">
          {calendarDays.map((day) => {
            const dayEvents = eventsByDate[day.dateKey] ?? [];

            return (
              <button
                key={day.dateKey}
                type="button"
                className={[
                  "relative flex cursor-pointer items-center justify-center border-b border-r border-[#040404]/80 text-[14px] leading-none transition-colors hover:bg-[#F0EDE8]/10",
                  dayHeightClass,
                ].join(" ")}
              >
                <span
                  className={[
                    day.isCurrentMonth ? "text-[#F0EDE8]" : "text-[#F0EDE8]/45",
                    day.isToday
                      ? "font-bold !text-[var(--dashboard-calendar-accent)]"
                      : "",
                  ].join(" ")}
                >
                  {day.day}
                </span>

                {dayEvents.length > 0 && (
                  <div className="absolute bottom-[8px] left-0 right-0 space-y-[1px] px-[1px]">
                    {dayEvents.map((event, eventIndex) => (
                      <div
                        key={`${event.title}-${eventIndex}`}
                        className="h-[8px] text-center text-[7px] leading-[8px] text-[#F0EDE8]"
                        style={{
                          backgroundColor: "var(--dashboard-calendar-event)",
                        }}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

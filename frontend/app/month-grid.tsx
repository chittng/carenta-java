"use client";

import { type CalendarDate } from "@internationalized/date";
import {
  CalendarCell,
  CalendarGrid,
  CalendarGridHeader,
  CalendarGridBody,
  CalendarHeaderCell,
} from "react-aria-components/Calendar";

export function MonthGrid({
  today,
  start,
  end,
}: {
  today: CalendarDate;
  start?: string;
  end?: string;
}) {
  return (
    <CalendarGrid weekdayStyle="short">
      <CalendarGridHeader>
        {(day) => <CalendarHeaderCell>{day.replace("Thứ ", "T")}</CalendarHeaderCell>}
      </CalendarGridHeader>
      <CalendarGridBody>
        {(day) => {
          const value = day.toString();
          return (
            <CalendarCell
              date={day}
              className="calendar-day"
              data-date={value}
              data-current={day.compare(today) === 0 || undefined}
              data-endpoint={value === start || value === end || undefined}
              data-range={
                start && end && start < end && value >= start && value <= end
                  ? value === start
                    ? "start"
                    : value === end
                      ? "end"
                      : "middle"
                  : undefined
              }
            />
          );
        }}
      </CalendarGridBody>
    </CalendarGrid>
  );
}

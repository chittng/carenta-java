"use client";

import { useState, useEffect, useRef, useId } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Minus, Plus } from "lucide-react";
import { Calendar, Heading, Button } from "react-aria-components/Calendar";
import { Dialog, DialogTrigger, Popover } from "react-aria-components/Popover";
import { DateInput, DateSegment, TimeField } from "react-aria-components/TimeField";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { CalendarDate, parseDateTime, Time, toCalendarDate, toTime } from "@internationalized/date";
import { MonthGrid } from "./month-grid";
import { date, vnNow } from "./models";

const labels = { pickupAt: "Nhận xe", returnAt: "Trả xe" };
type Field = keyof typeof labels;
export type Period = Record<Field, string>;

function parse(value: string) {
  // Dates may also come from a shared URL.
  try {
    return value ? parseDateTime(value) : null;
  } catch {
    return null;
  }
}

export function periodError({ pickupAt, returnAt }: Period) {
  if (pickupAt && (!parse(pickupAt) || pickupAt <= vnNow()))
    return { field: "pickupAt", message: "Chọn giờ nhận xe trong tương lai." };
  if (returnAt && (!parse(returnAt) || returnAt <= (pickupAt || vnNow())))
    return { field: "returnAt", message: "Giờ trả xe phải sau giờ nhận." };
}

function RentalCalendar({
  field,
  range,
  error,
  change,
}: {
  field: Field;
  error?: string;
  range: Period;
  change: (value: string) => void;
}) {
  const now = parseDateTime(vnNow());
  const pickup = parse(range.pickupAt);
  const current = parse(range[field]);
  const isReturn = field === "returnAt";
  const earliest = (isReturn && pickup && pickup.compare(now) > 0 ? pickup : now).add({
    minutes: 1,
  });
  const first = toCalendarDate(earliest);
  const selected = current ? toCalendarDate(current) : null;
  const [focused, focus] = useState(selected && selected.compare(first) >= 0 ? selected : first);
  const [preferred, setPreferred] = useState<Time | null>(null);
  const clock =
    preferred ?? (current ? toTime(current) : isReturn && pickup ? toTime(pickup) : new Time(9));
  const minTime = selected?.compare(first) === 0 ? toTime(earliest) : new Time(0);
  const timeLabel = isReturn ? "Giờ trả xe" : "Giờ nhận xe";
  const invalid = clock.compare(minTime) < 0;

  function chooseDay(day: CalendarDate) {
    let chosen = clock;
    if (day.compare(first) === 0 && chosen.compare(toTime(earliest)) < 0) {
      // Use the next half hour when the default time has already passed.
      const rounded = earliest.add({ minutes: (30 - (earliest.minute % 30)) % 30 });
      chosen = toTime(rounded.day === first.day ? rounded : earliest);
    }
    focus(day);
    setPreferred(null);
    change(day + "T" + chosen.toString().slice(0, 5));
  }

  function chooseTime(value: Time | null) {
    if (!value) return;
    setPreferred(value);
    if (selected) change(selected + "T" + value.toString().slice(0, 5));
  }
  const previous = clock.subtract({ minutes: 30 });
  const next = clock.add({ minutes: 30 });
  const today = toCalendarDate(now);
  return (
    <Dialog
      aria-label={"Chọn ngày và giờ " + labels[field].toLowerCase()}
      className="calendar-surface rental-calendar"
    >
      <Calendar
        aria-label={labels[field]}
        firstDayOfWeek="mon"
        minValue={first}
        value={selected}
        onChange={chooseDay}
        focusedValue={focused}
        onFocusChange={focus}
      >
        <header>
          <Heading />
          <button
            type="button"
            className="today"
            disabled={today.compare(first) < 0}
            onClick={() => chooseDay(today)}
          >
            Hôm nay
          </button>
          <Button slot="previous" aria-label="Tháng trước">
            <ChevronLeft size={17} />
          </Button>
          <Button slot="next" aria-label="Tháng sau">
            <ChevronRight size={17} />
          </Button>
        </header>
        <MonthGrid
          today={today}
          start={range.pickupAt.slice(0, 10)}
          end={range.returnAt.slice(0, 10)}
        />
      </Calendar>
      <div className="clock-row">
        <Clock3 size={18} />
        <div>
          <strong>{timeLabel}</strong>
          <small>Giờ Việt Nam</small>
        </div>
        <div className="time-control">
          <button
            type="button"
            aria-label="Giảm 30 phút"
            disabled={previous.compare(clock) > 0 || previous.compare(minTime) < 0}
            onClick={() => chooseTime(previous)}
          >
            <Minus size={15} />
          </button>
          <TimeField
            aria-label={timeLabel}
            hourCycle={24}
            shouldForceLeadingZeros
            granularity="minute"
            value={clock}
            onChange={chooseTime}
            isInvalid={invalid}
          >
            <DateInput className="time-input">
              {(segment) => <DateSegment segment={segment} />}
            </DateInput>
          </TimeField>
          <button
            type="button"
            aria-label="Tăng 30 phút"
            disabled={next.compare(clock) < 0}
            onClick={() => chooseTime(next)}
          >
            <Plus size={15} />
          </button>
        </div>
      </div>
      <div className="time-options">
        {[8, 12, 15, 18].map((hour) => {
          const option = new Time(hour);
          return (
            <button
              type="button"
              key={hour}
              aria-pressed={clock.compare(option) === 0}
              disabled={option.compare(minTime) < 0}
              onClick={() => chooseTime(option)}
            >
              {option.toString().slice(0, 5)}
            </button>
          );
        })}
      </div>
      {error && <p role="alert">{error}</p>}
    </Dialog>
  );
}

export function RentalDates({
  range,
  change,
  compact = false,
  pending = false,
  disabled = false,
}: {
  range: Period;
  change: (next: Period) => void;
  compact?: boolean;
  pending?: boolean;
  disabled?: boolean;
}) {
  const description = useId();
  const error = periodError(range);
  const [active, setActive] = useState<Field | null>(null);
  const fields = useRef<HTMLDivElement>(null);
  const pickupPanel = useRef<HTMLDivElement>(null);
  const returnPanel = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState(false);

  function toggle(field: Field, open: boolean) {
    if (!open) {
      setActive((current) => (current === field ? null : current));
      return;
    }
    const beside = !compact && matchMedia("(min-width: 761px)").matches;
    setSide(beside);
    if (!compact && !beside && !active && fields.current) {
      // Make room for both the calendar and time controls on short screens.
      const { top, bottom } = fields.current.getBoundingClientRect();
      if (Math.max(top, window.innerHeight - bottom) < 460) {
        fields.current.scrollIntoView({ block: "start", behavior: "instant" });
        requestAnimationFrame(() => setActive(field));
        return;
      }
    }
    setActive(field);
  }

  useEffect(() => {
    if (!active) return;
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !fields.current?.contains(event.target) &&
        !pickupPanel.current?.contains(event.target) &&
        !returnPanel.current?.contains(event.target)
      )
        setActive(null);
    }
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [active]);
  return (
    <I18nProvider locale="vi-VN">
      <div
        ref={fields}
        className={compact ? "date-fields" : "booking-fields"}
        id={compact ? "rental-dates" : undefined}
        aria-busy={pending}
      >
        {(["pickupAt", "returnAt"] as const).map((key) => {
          const label = labels[key],
            value = range[key];
          const isPickup = key === "pickupAt";
          const valid = parse(value);
          const hint = description + key;
          const contents = (
            <DialogTrigger isOpen={active === key} onOpenChange={(open) => toggle(key, open)}>
              <Button
                className="date-trigger"
                isDisabled={disabled}
                aria-label={label}
                data-invalid={error?.field === key || undefined}
                aria-describedby={hint}
              >
                <CalendarDays size={compact ? 16 : 18} />
                {compact ? (
                  <span>
                    <span>{label}</span>
                    {valid && (
                      <strong>
                        {value.slice(8, 10)}/{value.slice(5, 7)}
                        <span className="date-year">/{value.slice(0, 4)}</span> ·{" "}
                        {value.slice(11, 16)}
                      </strong>
                    )}
                  </span>
                ) : (
                  <>
                    <span>{valid ? date(value) : "Chọn ngày"}</span>
                    <span>
                      <Clock3 size={15} />
                      {valid ? value.slice(11, 16) : "Giờ"}
                    </span>
                  </>
                )}
              </Button>
              <span hidden id={hint}>
                {valid ? date(value) + " " + value.slice(11, 16) : "Chọn ngày và giờ"}
                {error?.field === key && " " + error.message}
              </span>
              <Popover
                triggerRef={fields}
                ref={isPickup ? pickupPanel : returnPanel}
                className="picker-panel date-panel"
                isNonModal
                placement={side ? "left top" : "bottom end"}
                offset={9}
                containerPadding={10}
              >
                <RentalCalendar
                  field={key}
                  range={range}
                  error={error?.message}
                  change={(v) => change({ ...range, [key]: v })}
                />
              </Popover>
            </DialogTrigger>
          );
          return compact ? (
            <span className="date-slot" key={key}>
              {contents}
            </span>
          ) : (
            <div key={key}>
              {label}
              {contents}
              <input type="hidden" name={key} value={value} />
            </div>
          );
        })}
      </div>
      {error && !active && (
        <span className={compact ? "date-error" : "error"} role="alert">
          {error.message}
        </span>
      )}
    </I18nProvider>
  );
}

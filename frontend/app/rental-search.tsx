"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { RentalDates, periodError, type Period } from "./rental-dates";

function DateFields({ search }: { search: (period: Period) => void }) {
  const params = useSearchParams();
  const [draft, edit] = useState<{ base: string; value: Period } | null>(null);
  const [pending, start] = useTransition();
  const saved = { pickupAt: params.get("pickupAt") ?? "", returnAt: params.get("returnAt") ?? "" };
  // A filter chip can clear the applied period while a partial edit is open.
  const base = saved.pickupAt + "|" + saved.returnAt;
  const range = draft && (pending || draft.base === base) ? draft.value : saved;

  function change(next: Period) {
    edit({ base, value: next });
    if (!next.pickupAt || !next.returnAt || periodError(next)) return;
    if (!pending && next.pickupAt === saved.pickupAt && next.returnAt === saved.returnAt) {
      edit(null);
      return;
    }
    // Keep the latest edits visible until the URL and the results update together.
    start(() => {
      search(next);
      edit(null);
    });
  }

  return <RentalDates range={range} change={change} compact pending={pending} />;
}

export function RentalSearch({
  expanded,
  toggle,
  search,
}: {
  expanded: boolean;
  toggle: () => void;
  search: (period: Period) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!expanded) return;
    if (trigger.current?.matches(":focus-visible")) {
      document
        .querySelector<HTMLButtonElement>("#rental-dates button")
        ?.focus({ preventScroll: true });
    }
    function escape(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        document.querySelector("dialog[open], .picker-panel")
      )
        return;
      event.stopPropagation();
      toggle();
      trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [expanded, toggle]);

  return (
    <div
      className="rental-search"
      role="search"
      aria-label="Tìm xe theo thời gian"
      data-expanded={expanded}
    >
      {expanded && <DateFields search={search} />}
      <button
        ref={trigger}
        type="button"
        className="round"
        aria-label={expanded ? "Thu gọn tìm kiếm" : "Tìm kiếm"}
        data-tip={expanded ? undefined : "Tìm kiếm"}
        aria-expanded={expanded}
        aria-controls={expanded ? "rental-dates" : undefined}
        onClick={toggle}
      >
        <Search />
        <X />
      </button>
    </div>
  );
}

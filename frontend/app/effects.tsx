"use client";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import { animate, MotionConfig } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Toaster } from "sonner";

export const spring = { type: "spring", duration: 0.48, bounce: 0.14 } as const;
export const ease = [0.22, 1, 0.36, 1] as const;

const Reduced = createContext(false);
export function useReducedMotion() {
  return useContext(Reduced);
}
function observePreference(update: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export function Effects({ children }: { children: React.ReactNode }) {
  const reduced = useSyncExternalStore(observePreference, reducedMotion, () => false);
  return (
    <Reduced.Provider value={reduced}>
      <MotionConfig
        reducedMotion="user"
        transition={reduced ? { duration: 0 } : { duration: 0.28, ease }}
      >
        {children}
        <Toaster
          position="top-center"
          duration={2900}
          toastOptions={{ style: { fontFamily: "inherit", borderRadius: "16px" } }}
        />
      </MotionConfig>
    </Reduced.Provider>
  );
}

// Keep the server-rendered amount readable even before hydration.
export function Count({
  value,
  decimal = false,
  currency = false,
}: {
  value: number;
  decimal?: boolean;
  currency?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = useCallback(
    (n: number) => (currency ? Math.round(n).toLocaleString("vi-VN") : n.toFixed(decimal ? 1 : 0)),
    [currency, decimal],
  );
  const last = useRef(0);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const start = last.current;
    const el = ref.current!;
    if (reduced || reducedMotion() || start === value) {
      last.current = value;
      el.textContent = format(value);
      return;
    }
    const render = (n: number) => {
      last.current = n;
      el.textContent = format(n);
    };
    render(start);
    const animation = animate(start, value, { duration: 0.6, ease, onUpdate: render });
    return () => animation.stop();
  }, [format, value, reduced]);
  return (
    <span className="count" ref={ref}>
      {format(value)}
    </span>
  );
}

export function Amount({ value }: { value: number }) {
  return (
    <NumberFlow
      locales="vi-VN"
      value={value}
      suffix="₫"
      transformTiming={{ duration: 400, easing: "ease-out" }}
      spinTiming={{ duration: 440, easing: "ease-out" }}
    />
  );
}

export function Tick() {
  return (
    <svg
      className="tick"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" pathLength="1" />
      <path d="m7.5 12 3 3 6-6" pathLength="1" />
    </svg>
  );
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

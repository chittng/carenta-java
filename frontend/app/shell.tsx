"use client";
import { useState, useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Effects, spring, reducedMotion, useReducedMotion } from "./effects";
import { usePathname, useRouter, useSearchParams, useSelectedLayoutSegment } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  House,
  CarFront,
  CalendarDays,
  Heart,
  History,
  MapPin,
  UserRound,
  ShieldCheck,
  LogOut,
  Plus,
  Check,
} from "lucide-react";
import { type Account, type Car } from "./models";
import { api, useTask } from "./client";
import { clearReturn } from "./car-transition";
import { RentalSearch } from "./rental-search";
import { GarageProvider } from "./garage";
import { Modal, Alert } from "./ui";

const routes = [
  ["/kham-pha", "Khám phá", House],
  ["/xe/cua-toi", "Xe của tôi", CarFront],
  ["/don-thue", "Đơn thuê", CalendarDays],
  ["/yeu-thich", "Yêu thích", Heart],
  ["/da-xem", "Đã xem", History],
] as const;
export function Avatar({ user }: { user: Account }) {
  return (
    <span className="avatar" key={user.avatarUrl}>
      {user.avatarUrl ? (
        <Image
          unoptimized
          src={user.avatarUrl}
          width={48}
          height={48}
          alt=""
          referrerPolicy="no-referrer"
        />
      ) : (
        user.name.split(" ").at(-1)?.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
function Toolbar({ user }: { user: Account | null }) {
  const path = usePathname(),
    router = useRouter(),
    params = useSearchParams();
  const reduced = useReducedMotion();
  const [open, set] = useState("");
  const close = () => set("");
  const toggleSearch = useCallback(
    () => set((current) => (current === "search" ? "" : "search")),
    [],
  );
  const { run, busy, error } = useTask();
  const city = params.get("city") || "";
  const [cities, setCities] = useState<string[]>([]);
  const current =
    path === "/xe/cua-toi" || path.endsWith("/sua") || path.endsWith("/dang-xe")
      ? "/xe/cua-toi"
      : path.startsWith("/xe")
        ? "/kham-pha"
        : path.startsWith("/don-thue")
          ? "/don-thue"
          : path;
  useEffect(() => {
    if (open !== "menu") return;
    function away(e: Event) {
      if (!(e.target as Element).closest(".account-menu")) set("");
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") set("");
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  function showCities() {
    set("city");
    run(async () => {
      const cars = await api<Car[]>("cars");
      setCities(
        [...new Set(cars.map((c) => c.profile.city).filter((x): x is string => !!x))].sort(),
      );
    });
  }
  function go(values: Record<string, string>, live = false) {
    const next = new URLSearchParams(current === "/kham-pha" ? params.toString() : "");
    for (const [k, v] of Object.entries(values)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!live) close();
    clearReturn();
    const href = next.size ? "/kham-pha?" + next : "/kham-pha";
    if (live && path === "/kham-pha") router.replace(href, { scroll: false });
    else router.push(href);
  }
  return (
    <>
      <header className="topbar">
        <Link href="/kham-pha" className="logo" onNavigate={clearReturn} onClick={close}>
          Carenta
        </Link>
        <nav aria-label="Điều hướng">
          {routes.map(([url, name, Icon], index) => {
            const active = current === url;
            return (
              <Link
                key={url}
                className={active ? "active" : ""}
                aria-label={name}
                data-tip={active ? undefined : name}
                aria-current={active ? "page" : undefined}
                style={{ "--i": index } as React.CSSProperties}
                href={url}
                onNavigate={clearReturn}
                onClick={close}
              >
                {active && (
                  <motion.i
                    className="indicator"
                    layoutId="nav-indicator"
                    transition={reduced ? { duration: 0 } : spring}
                  />
                )}
                <Icon size={18} fill={active && url === "/kham-pha" ? "white" : "none"} />
                <span>{name}</span>
              </Link>
            );
          })}
        </nav>
        <div className="tools">
          <button className="pill city" onClick={showCities}>
            <MapPin />
            <span>{city || "Toàn quốc"}</span>
          </button>
          <RentalSearch
            expanded={open === "search"}
            toggle={toggleSearch}
            search={(range) => go(range, true)}
          />
          {!user ? (
            <Link
              href="/dang-nhap"
              data-tip="Đăng nhập"
              aria-label="Đăng nhập"
              className="round guest"
            >
              <UserRound />
            </Link>
          ) : (
            <div className="account-menu">
              <button
                onClick={() => set(open === "menu" ? "" : "menu")}
                aria-expanded={open === "menu"}
                aria-label="Menu tài khoản"
              >
                <Avatar user={user} />
              </button>
              <AnimatePresence>
                {open === "menu" && (
                  <motion.div
                    className="popover"
                    initial={{ opacity: 0, y: -8, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      y: -5,
                      scale: 0.96,
                      transition: { duration: reduced ? 0 : 0.13 },
                    }}
                    transition={reduced ? { duration: 0 } : spring}
                    onClick={close}
                  >
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                    <Link href="/tai-khoan">
                      <UserRound />
                      Tài khoản
                    </Link>
                    {user.admin && (
                      <Link href="/admin" prefetch={false}>
                        <ShieldCheck />
                        Trang quản trị
                      </Link>
                    )}
                    <Link href="/xe/dang-xe">
                      <Plus />
                      Đăng xe
                    </Link>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        run(async () => {
                          await api("auth/logout", "POST");
                          window.location.assign("/kham-pha");
                        });
                      }}
                      disabled={busy}
                    >
                      <LogOut />
                      Đăng xuất
                    </button>
                    <Alert error={error} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </header>
      {open === "city" && (
        <Modal title="Khu vực nhận xe" close={close}>
          <div className="stack">
            {["", ...cities].map((c) => (
              <button className="soft between" key={c} onClick={() => go({ city: c })}>
                {c || "Toàn quốc"}
                {city === c && <Check />}
              </button>
            ))}
            <Alert error={error} />
          </div>
        </Modal>
      )}
    </>
  );
}
export function Shell({ user, children }: { user: Account | null; children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  return (
    <Effects>
      {segment === "admin" ? children : <RentalLayout user={user}>{children}</RentalLayout>}
    </Effects>
  );
}

function RentalLayout({ user, children }: { user: Account | null; children: ReactNode }) {
  const path = usePathname();
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const animation = main.current?.animate(
      [
        { opacity: 0.6, translate: "0 8px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 270, easing: "ease-out" },
    );
    return () => animation?.cancel();
  }, [path]);
  const auth = ["/dang-nhap", "/tao-tai-khoan"].includes(path);
  return (
    <GarageProvider owner={String(user?.id ?? "guest")}>
      <div className={path === "/" ? undefined : "app"}>
        {path !== "/" && !auth && <Toolbar user={user} />}
        <main ref={main}>{children}</main>
      </div>
    </GarageProvider>
  );
}

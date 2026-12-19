"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Count, Amount, spring, ease, useReducedMotion } from "./effects";
import {
  captureCar,
  flyCar,
  leaveList,
  resumeList,
  clearReturn,
  stopFlight,
} from "./car-transition";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import {
  CarFront,
  Star,
  History,
  Armchair,
  SlidersHorizontal,
  Search,
  EllipsisVertical,
  ArrowUpDown,
  Heart,
  Link2,
  ChevronDown,
  Settings,
  X,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import { money, slug, title, place, stamp, type Car } from "./models";
import { Heading, Modal, Rating, Price, Photo, Like, Specs, Area, Empty } from "./ui";
import { useGarage } from "./garage";

const brandLogos = [
  "ferrari",
  "lamborghini",
  "land-rover",
  "bmw",
  "porsche",
  "toyota",
  "vinfast",
  "mazda",
  "honda",
  "nissan",
  "mg",
];
function Mark({ brand }: { brand: string }) {
  const file = brandLogos.find(
    (s) => slug(s) === slug(brand === "Range Rover" ? "Land Rover" : brand),
  );
  return file ? (
    <Image width={24} height={16} src={"/images/brands/" + file + ".png"} alt="" />
  ) : null;
}
const filters = {
  brand: "Hãng xe",
  vehicleType: "Loại xe",
  transmission: "Hộp số",
  fuel: "Nhiên liệu",
};
type Filter = keyof typeof filters;
function options(car: Car, key: Filter) {
  return key === "brand" ? car.brand : car.profile[key] || "";
}
function matches(value: string, selected: string[]) {
  return !selected.length || selected.includes(value);
}

function Stats({ cars }: { cars: Car[] }) {
  const total = cars.reduce((s, c) => s + c.reviewCount, 0);
  const rating = total
    ? cars.reduce((s, c) => s + (c.averageRating || 0) * c.reviewCount, 0) / total
    : 0;
  return (
    <div className="stats">
      {(
        [
          [CarFront, "Tổng số xe", cars.length],
          [Star, "Điểm trung bình", total ? rating : null],
          [History, "Lượt đánh giá", total],
        ] as const
      ).map(([Icon, text, value], i) => (
        <div key={text} className="stat" style={{ "--i": i } as React.CSSProperties}>
          <i>
            <Icon />
          </i>
          <div>
            <span>{text}</span>
            <strong>
              {value === null ? (
                "—"
              ) : (
                <>
                  <Count value={value} decimal={i === 1} />
                  {i === 1 && "/5"}
                </>
              )}
            </strong>
          </div>
        </div>
      ))}
    </div>
  );
}
export function Card({
  car,
  selected,
  choose,
  index,
  ref,
}: {
  index: number;
  ref?: React.Ref<HTMLElement>;
  car: Car;
  selected?: boolean;
  choose: () => void;
}) {
  const reduced = useReducedMotion();
  const p = car.profile;
  return (
    <motion.article
      ref={ref}
      layout={!reduced}
      data-car={car.id}
      style={{ "--i": index } as React.CSSProperties}
      transition={{ layout: { duration: 0.48, ease } }}
      exit={{ opacity: 0, scale: 0.91, transition: { duration: reduced ? 0 : 0.16 } }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduced) return;
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--rx", ((e.clientY - r.y) / r.height - 0.5) * -4 + "deg");
        el.style.setProperty("--ry", ((e.clientX - r.x) / r.width - 0.5) * 5 + "deg");
      }}
      className={"card panel" + (selected ? " selected" : "")}
    >
      <div>
        <h3>{title(car)}</h3>
        <Rating car={car} />
      </div>
      <button
        className="open-card"
        aria-label={"Xem nhanh " + title(car)}
        onClick={choose}
        aria-pressed={selected}
      />
      <Like car={car} />
      <Photo car={car} />
      <footer>
        <span>
          <Armchair />
          {p.seats ? p.seats + " chỗ" : "—"}
        </span>
        <span>
          <Settings />
          {p.transmission
            ?.replace("Số ", "")
            .replace("tự động", "Tự động")
            .replace("sàn", "Số sàn") || "—"}
        </span>
        <Price car={car} />
      </footer>
    </motion.article>
  );
}
function Preview({
  car,
  own,
  close,
  period,
  compact = false,
  onDetails,
}: {
  car: Car;
  own: boolean;
  close: () => void;
  period: string;
  compact?: boolean;
  onDetails: () => void;
}) {
  const reduced = useReducedMotion();
  const [menuId, setMenu] = useState<number>();
  const menu = menuId === car.id;
  const [copied, copy] = useState("");
  const { liked, toggle } = useGarage();
  const url = "/xe/" + car.id;
  useEffect(() => {
    if (compact) return;
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (menu) setMenu(undefined);
      else close();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [compact, menu, close]);
  return (
    <aside className="preview panel">
      <div className="between preview-top">
        {!compact ? (
          <button
            aria-label="Đóng xem nhanh"
            data-tip="Đóng xem nhanh"
            className="round"
            onClick={close}
          >
            <X />
          </button>
        ) : (
          <Like car={car} />
        )}
        <button
          className="round"
          aria-label="Tùy chọn xe"
          onClick={() => {
            setMenu(menu ? undefined : car.id);
            copy("");
          }}
          aria-expanded={menu}
        >
          <EllipsisVertical />
        </button>
        {menu && (
          <div
            className="popover"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMenu(undefined);
            }}
          >
            <button
              onClick={() => {
                toggle(car.id);
                setMenu(undefined);
              }}
            >
              <Heart />
              {liked.includes(car.id) ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
            </button>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.origin + url);
                  copy("Đã sao chép");
                } catch {
                  copy("Không thể sao chép");
                }
              }}
            >
              <Link2 />
              {copied || "Sao chép liên kết"}
            </button>
          </div>
        )}
      </div>
      <Link className="preview-shot" href={url + period} onNavigate={onDetails}>
        <AnimatePresence initial={false}>
          <motion.div
            key={car.id}
            className="preview-photo"
            initial={{ opacity: 0, x: 66 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -66 }}
            transition={{ duration: reduced ? 0 : 0.34, ease }}
          >
            <Photo car={car} />
          </motion.div>
        </AnimatePresence>
      </Link>
      <div className="summary">
        <div key={car.id}>
          <h2>{title(car)}</h2>
          <div className="row">
            <span className="type">{car.profile.vehicleType || "Ô tô"}</span>
            <Rating car={car} />
          </div>
        </div>
        <Price car={car} rolling />
      </div>
      <Area car={car} />
      <div className="spec-swap">
        <AnimatePresence initial={false}>
          <motion.div
            key={car.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Specs car={car} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="pair">
        <Link className="soft" href={url + period} onNavigate={onDetails}>
          Chi tiết
        </Link>
        {own ? (
          <Link className="primary" href={url + "/sua"}>
            Sửa xe
          </Link>
        ) : car.ownerId ? (
          <Link className="primary" href={url + period + "#dat-xe"} onNavigate={onDetails}>
            Đặt xe <ArrowRight />
          </Link>
        ) : (
          <span className="soft">Xe mẫu</span>
        )}
      </div>
    </aside>
  );
}

type Props = {
  cars: Car[];
  userId?: number;
  mode?: "liked" | "recent";
  available?: number[];
  invalid?: boolean;
};
export function Catalog({ cars, userId, mode, available, invalid }: Props) {
  const params = useSearchParams(),
    router = useRouter();
  const { liked, recent, visit, clear } = useGarage();
  const reduced = useReducedMotion();
  const [previous] = useState(resumeList);
  const restore = useRef(previous);
  const flight = useRef<string>("");
  const [selectedId, select] = useState<number | null>(() =>
    previous && matchMedia("(min-width: 1000px)").matches ? previous.id : null,
  );
  const [opened, open] = useState<"filter" | "preview" | "sort" | null>(null);
  const [expanded, expand] = useState(previous?.expanded ?? false);
  const [page, setPage] = useState(previous?.page ?? 0);
  const order = [
    mode === "recent" ? "Vừa xem" : mode === "liked" ? "Vừa lưu" : "Mới đăng",
    "Giá thấp đến cao",
    "Giá cao đến thấp",
    "Đánh giá cao",
  ];
  const [sort, setSort] = useState(previous?.sort ?? 0);
  const [seats, seat] = useState(previous?.seats ?? params.get("seats") ?? "");
  const [groups, group] = useState<Record<Filter, string[]>>(
    previous?.groups ?? {
      brand: params
        .getAll("brand")
        .map((b) => cars.find((c) => slug(c.brand) === slug(b))?.brand || b),
      vehicleType: params.getAll("vehicleType"),
      transmission: params.getAll("transmission"),
      fuel: params.getAll("fuel"),
    },
  );
  const min = cars.reduce((n, c) => Math.min(n, c.pricePerDay), cars[0]?.pricePerDay ?? 0);
  const max = cars.reduce((n, c) => Math.max(n, c.pricePerDay), 0);
  const [budget, price] = useState(previous?.budget ?? (Number(params.get("maxPrice")) || max));
  const [query, setQuery] = useState(params.get("q") ?? "");
  const q = query.trim(),
    city = params.get("city") ?? "";
  const from = params.get("pickupAt"),
    until = params.get("returnAt");
  const period =
    from && until ? "?" + new URLSearchParams({ pickupAt: from, returnAt: until }) : "";
  const ids = mode === "recent" ? recent : liked;
  const source = mode
    ? cars.filter((c) => ids.includes(c.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
    : [...cars].sort((a, b) => b.id - a.id);
  const filtered = source.filter(
    (c) =>
      !invalid &&
      (!available || available.includes(c.id)) &&
      (!city || city === c.profile.city) &&
      (!q || slug(title(c) + place(c.profile)).includes(slug(q))) &&
      c.pricePerDay <= budget &&
      (!seats || String(c.profile.seats) === seats) &&
      (Object.keys(filters) as Filter[]).every((k) => matches(options(c, k), groups[k])),
  );
  if (sort)
    filtered.sort((a, b) =>
      sort === 1
        ? a.pricePerDay - b.pricePerDay
        : sort === 2
          ? b.pricePerDay - a.pricePerDay
          : (b.averageRating || 0) - (a.averageRating || 0),
    );
  const current = Math.min(page, Math.max(0, Math.ceil(filtered.length / 6) - 1));
  const visible = filtered.slice(current * 6, current * 6 + 6);
  const picked = visible.find((car) => car.id === selectedId);
  useLayoutEffect(clearReturn, []);
  useLayoutEffect(() => {
    const saved = restore.current;
    if (saved && visible.some((c) => c.id === saved.id)) {
      const frame = requestAnimationFrame(() => {
        window.scrollTo({ top: saved.scroll, behavior: "instant" });
        flyCar(picked ? ".preview-shot" : '[data-car="' + saved.id + '"]');
        restore.current = undefined;
      });
      return () => cancelAnimationFrame(frame);
    }
    if (flight.current) {
      flyCar(flight.current);
      flight.current = "";
    }
  });
  function closePreview() {
    if (picked) {
      captureCar(".preview-shot");
      flight.current = '[data-car="' + picked.id + '"]';
    }
    select(null);
  }
  function saveFilter(key: string, values: string[]) {
    stopFlight();
    setPage(0);
    if (mode) return;
    const url = new URL(window.location.href);
    url.searchParams.delete(key);
    values.filter(Boolean).forEach((value) => url.searchParams.append(key, value));
    window.history.replaceState(null, "", url);
  }
  function searchByName(value: string) {
    setQuery(value);
    saveFilter("q", [value.trim()]);
  }
  function removeSearch(...keys: string[]) {
    const next = new URLSearchParams(params);
    keys.forEach((key) => next.delete(key));
    router.replace(next.size ? "/kham-pha?" + next : "/kham-pha");
  }
  function reset() {
    if (!reduced)
      document
        .querySelectorAll(".filters input:checked,.segments [aria-pressed=true]")
        .forEach((el, i) => {
          el.animate([{ scale: "1" }, { scale: ".72" }, { scale: "1" }], {
            duration: 250,
            delay: Math.min(i, 8) * 35,
          });
        });
    if (!mode && (period || invalid)) {
      // Clear the date-dependent results and local filters in one navigation.
      router.replace("/kham-pha");
      return;
    }
    select(null);
    setQuery("");
    group({ brand: [], vehicleType: [], transmission: [], fuel: [] });
    seat("");
    price(max);
    setPage(0);
    setSort(0);
    if (!mode && params.size) history.replaceState(null, "", "/kham-pha");
  }
  function toggle(k: Filter, v: string) {
    const next = groups[k].includes(v) ? groups[k].filter((t) => t !== v) : [...groups[k], v];
    group({ ...groups, [k]: next });
    saveFilter(k, next);
  }
  function setBudget(amount: number) {
    const value = Math.max(min, Math.min(max, amount));
    price(value);
    saveFilter("maxPrice", value === max ? [] : [String(value)]);
  }
  function choose(id: number) {
    if (picked) stopFlight();
    if (!picked && !matchMedia("(max-width: 999px)").matches) {
      captureCar('[data-car="' + id + '"]');
      flight.current = ".preview-shot";
    }
    select(id);
    if (mode !== "recent") visit(id);
    if (matchMedia("(max-width: 999px)").matches) open("preview");
  }
  const side = (
    <div className="filters panel">
      <div className="between">
        <h2>Bộ lọc</h2>
        <button className="text" onClick={reset}>
          Đặt lại
        </button>
      </div>
      {!mode && (
        <label className="car-keyword">
          <Search size={16} />
          <input
            type="search"
            name="q"
            aria-label="Hãng, mẫu xe hoặc điểm nhận"
            placeholder="Hãng, mẫu xe, điểm nhận"
            value={query}
            onChange={(e) => searchByName(e.target.value)}
          />
        </label>
      )}
      <div>
        <h3>Số chỗ ngồi</h3>
        <LayoutGroup id={opened === "filter" ? "filter-modal" : "filter-side"}>
          <div className="segments">
            {[
              "",
              ...new Set(
                cars
                  .map((c) => c.profile.seats)
                  .filter(Boolean)
                  .map(String)
                  .sort((a, b) => +a - +b),
              ),
            ].map((n) => (
              <button
                key={n}
                aria-pressed={n === seats}
                onClick={() => {
                  seat(n);
                  saveFilter("seats", [n]);
                }}
              >
                {n === seats && (
                  <motion.i
                    className="indicator"
                    layoutId="seats"
                    transition={reduced ? { duration: 0 } : spring}
                  />
                )}
                {n || "Tất cả"}
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>
      <div>
        <h3>Giá thuê mỗi ngày</h3>
        <div className="range-text">
          {money(Math.min(min, budget))} – <Amount value={budget} />
        </div>
        <input
          aria-label="Giá thuê tối đa"
          type="range"
          min={min}
          max={max}
          step="1"
          aria-valuetext={money(budget)}
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            const step = Math.min(50000, Math.ceil((max - min) / 20));
            setBudget(budget + (["ArrowLeft", "ArrowDown"].includes(e.key) ? -step : step));
          }}
          disabled={min === max}
          style={
            {
              "--progress": (min === max ? 100 : ((budget - min) * 100) / (max - min)) + "%",
            } as React.CSSProperties
          }
          value={budget}
          onChange={(e) => {
            const n = Number(e.target.value);
            setBudget(
              n === max || n === min || max - min < 100000 ? n : Math.round(n / 50000) * 50000,
            );
          }}
        />
      </div>
      {(Object.keys(filters) as Filter[]).map((k) => {
        const unique = [
          ...new Set(
            [...cars]
              .sort((a, b) => b.id - a.id)
              .map((c) => options(c, k))
              .filter(Boolean),
          ),
        ];
        const brand = k === "brand";
        const list = brand
          ? ["Ferrari", "BMW", "Toyota", "Mazda", "Porsche", "Honda", ...unique].filter(
              (v, i, a) => a.indexOf(v) === i && unique.includes(v),
            )
          : unique;
        if (!list.length) return null;
        return (
          <section key={k}>
            <h3>{filters[k]}</h3>
            <motion.div layout="position" className={"checks" + (brand ? " makes" : "")}>
              <AnimatePresence initial={false}>
                {list.map((v, i) =>
                  brand && !expanded && i >= 6 && !groups.brand.includes(v) ? null : (
                    <motion.label
                      key={v}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.2 }}
                    >
                      <input
                        type="checkbox"
                        checked={groups[k].includes(v)}
                        onChange={() => toggle(k, v)}
                      />
                      <svg
                        viewBox="0 0 14 14"
                        className="checkmark"
                        width="14"
                        height="14"
                        aria-hidden="true"
                      >
                        <path d="m3 7 2.6 2.7L11 4" pathLength="1" />
                      </svg>
                      {brand && <Mark brand={v} />}
                      {v}
                    </motion.label>
                  ),
                )}
              </AnimatePresence>
            </motion.div>
            {brand && list.length > 6 && (
              <button className="more" onClick={() => expand(!expanded)} aria-expanded={expanded}>
                {expanded ? "Thu gọn" : "Xem thêm"}
                <ChevronDown size={15} />
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
  const preview = (compact: boolean) =>
    picked && (
      <Preview
        onDetails={() =>
          leaveList({ id: picked.id, page: current, sort, expanded, budget, seats, groups })
        }
        compact={compact}
        car={picked}
        own={picked.ownerId === userId}
        period={period}
        close={closePreview}
      />
    );
  return (
    <>
      <Heading
        title={mode === "liked" ? "Xe yêu thích" : mode === "recent" ? "Xe đã xem" : "Xe cho thuê"}
        note={
          mode ? (
            <>
              <Count value={source.length} /> xe đã lưu trên thiết bị này
            </>
          ) : (
            <>
              <Count value={filtered.length} />{" "}
              {period && !invalid
                ? "xe còn trống trong thời gian đã chọn"
                : "xe phù hợp với lựa chọn của bạn"}
            </>
          )
        }
      >
        {mode === "recent" && recent.length > 0 ? (
          <button
            className="soft"
            onClick={() => {
              if (confirm("Xóa lịch sử xem xe trên thiết bị này?")) clear();
            }}
          >
            Xóa lịch sử
          </button>
        ) : !mode ? (
          <Stats cars={cars} />
        ) : null}
      </Heading>
      <div className="filterbar">
        <button className="soft mobile-filter" onClick={() => open("filter")}>
          <SlidersHorizontal />
          Bộ lọc
        </button>
        {q && (
          <button className="soft" onClick={() => searchByName("")}>
            {q} <X />
          </button>
        )}
        {period && (
          <button
            className="soft period-chip"
            onClick={() => removeSearch("pickupAt", "returnAt")}
            aria-label={"Xóa thời gian thuê " + stamp(from!) + " đến " + stamp(until!)}
          >
            <CalendarDays />
            {stamp(from!)} – {stamp(until!)} <X />
          </button>
        )}
        {city && (
          <button className="soft" onClick={() => removeSearch("city")}>
            {city}
            <X />
          </button>
        )}
        <button className="soft sort" onClick={() => open("sort")}>
          <ArrowUpDown />
          {order[sort]}
        </button>
      </div>
      <div className={"catalog" + (!picked ? " wide" : "")}>
        <div className="rail">{side}</div>
        <div className="results">
          <div className="cards">
            <AnimatePresence mode="popLayout">
              {visible.map((c, i) => (
                <Card
                  key={c.id}
                  index={i}
                  car={c}
                  selected={picked?.id === c.id}
                  choose={() => choose(c.id)}
                />
              ))}
            </AnimatePresence>
          </div>
          {visible.length ? (
            <motion.div layout="position" className="results-foot">
              <button className="text" onClick={() => open("sort")}>
                <ArrowUpDown />
                {order[sort]}
              </button>
              {filtered.length > 6 && (
                <div className="pages">
                  {[
                    -1,
                    ...Array.from({ length: Math.ceil(filtered.length / 6) }, (_, i) => i),
                    -2,
                  ].map((n) => (
                    <button
                      className="round"
                      key={n}
                      aria-label={
                        n === -1 ? "Trang trước" : n === -2 ? "Trang sau" : "Trang " + (n + 1)
                      }
                      disabled={
                        n === -1
                          ? !current
                          : n === -2 && current + 1 >= Math.ceil(filtered.length / 6)
                      }
                      aria-current={n === current ? "page" : undefined}
                      onClick={() => {
                        select(null);
                        setPage(n === -1 ? current - 1 : n === -2 ? current + 1 : n);
                        window.scrollTo({ top: 0 });
                      }}
                    >
                      {n === -1 ? <ChevronLeft /> : n === -2 ? <ChevronRight /> : n + 1}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <Empty
              title={
                invalid
                  ? "Thời gian thuê chưa hợp lệ"
                  : mode && !source.length
                    ? mode === "liked"
                      ? "Bạn chưa lưu xe nào"
                      : "Bạn chưa xem xe nào"
                    : "Chưa tìm thấy xe"
              }
              note={
                invalid
                  ? "Chọn lại thời gian trong tương lai theo giờ Việt Nam."
                  : mode && !source.length
                    ? "Chọn xe trong mục Khám phá để bắt đầu."
                    : "Thử thay đổi bộ lọc hoặc khu vực nhận xe."
              }
            >
              {mode && !source.length ? (
                <Link className="primary" href="/kham-pha">
                  Khám phá xe
                </Link>
              ) : (
                <button className="primary" onClick={reset}>
                  Đặt lại bộ lọc
                </button>
              )}
            </Empty>
          )}
        </div>
        <AnimatePresence mode="popLayout">
          {picked && opened !== "preview" && (
            <motion.div
              className="rail right"
              key="quick"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100, transition: { duration: reduced ? 0 : 0.19 } }}
              transition={reduced ? { duration: 0 } : spring}
            >
              {preview(false)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {opened === "filter" && (
        <Modal title="Lọc xe" close={() => open(null)}>
          {side}
          <button className="primary sticky-bottom" onClick={() => open(null)}>
            Xem {filtered.length} xe
          </button>
        </Modal>
      )}
      {opened === "preview" && picked && (
        <Modal
          title="Thông tin xe"
          close={() => {
            select(null);
            open(null);
          }}
        >
          {preview(true)}
        </Modal>
      )}
      {opened === "sort" && (
        <Modal title="Sắp xếp" close={() => open(null)}>
          {order.map((t, i) => (
            <button
              className="soft between"
              key={t}
              onClick={() => {
                setSort(i);
                setPage(0);
                open(null);
              }}
            >
              {t}
              {sort === i && <Check />}
            </button>
          ))}
        </Modal>
      )}
    </>
  );
}

"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CarFront,
  ChevronLeft,
  Star,
  X,
  Heart,
  Armchair,
  Settings2,
  CalendarDays,
  Fuel,
  Settings,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { slug, money, title, place, type Car } from "./models";
import { useGarage } from "./garage";

import { Toaster } from "sonner";
import { Amount, reducedMotion, Tick } from "./effects";

export function Modal({
  title,
  close,
  children,
  className = "",
  onKeyDown,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  className?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLDialogElement>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef(0);
  const closing = useRef(false);
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    if (!reducedMotion()) {
      const from = matchMedia("(max-width: 620px)").matches
        ? "translateY(100%)"
        : "translateY(22px) scale(.95)";
      d.animate(
        [
          { opacity: 0, transform: from },
          { opacity: 1, transform: "none" },
        ],
        { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    }
    return () => d.close();
  }, []);
  function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const d = dialog.current!;
    if (reducedMotion()) return close();
    d.dataset.closing = "";
    const to = matchMedia("(max-width: 620px)").matches
      ? "translateY(100%)"
      : "translateY(15px) scale(.96)";
    d.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: to },
      ],
      { duration: 180, easing: "ease-in", fill: "forwards" },
    ).onfinish = close;
  }
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={className}
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="modal-in">
        <div
          className="sheet-handle"
          aria-hidden="true"
          onPointerDown={(e) => {
            drag.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId) || reducedMotion()) return;
            dialog.current!.style.translate = "0 " + Math.max(0, e.clientY - drag.current) + "px";
          }}
          onPointerUp={(e) => {
            if (e.clientY - drag.current > 75) dismiss();
          }}
          onLostPointerCapture={() => {
            const d = dialog.current;
            if (!d || closing.current || !d.style.translate) return;
            const from = d.style.translate;
            d.style.translate = "";
            if (!reducedMotion())
              d.animate([{ translate: from }, { translate: "0 0" }], {
                duration: 200,
                easing: "ease-out",
              });
          }}
        />
        <div className="between">
          <h2>{title}</h2>
          <button type="button" className="round" onClick={dismiss} aria-label="Đóng">
            <X />
          </button>
        </div>
        {children}
      </div>
      <Toaster id="dialog" position="top-center" duration={2900} />
    </dialog>
  );
}
export function Heading({
  title,
  note,
  back,
  onBack,
  children,
}: {
  title: string;
  note?: ReactNode;
  back?: string;
  onBack?: () => boolean;
  children?: ReactNode;
}) {
  return (
    <header className="heading">
      <div className="row">
        {back && (
          <Link
            className="round"
            href={back}
            aria-label="Quay lại"
            onNavigate={(e) => {
              if (onBack?.()) e.preventDefault();
            }}
          >
            <ChevronLeft />
          </Link>
        )}
        <div>
          <h1>{title}</h1>
          {note && <p>{note}</p>}
        </div>
      </div>
      {children}
    </header>
  );
}
export function Empty({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty panel">
      <CarFront size={38} />
      <h2>{title}</h2>
      {note && <p>{note}</p>}
      {children}
    </div>
  );
}
export function Alert({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <p
      key={error || success}
      className={error ? "error" : "success"}
      role={error ? "alert" : "status"}
    >
      {!error && <Tick />}
      {error || success}
    </p>
  );
}
const pictures = new Map(
  [
    "ferrari-488-gtb.png",
    "lamborghini-huracan.png",
    "land-rover-defender.png",
    "bmw-x5.png",
    "range-rover-evoque.png",
    "porsche-718-cayman.png",
    "mazda-3.png",
    "honda-cr-v.webp",
    "honda-city.webp",
    "mg-zs.webp",
    "nissan-gt-r.webp",
    "vinfast-vf-6.webp",
    "vinfast-vf-8.webp",
    "toyota-rush.webp",
    "toyota-vios.webp",
    "daihatsu-terios.webp",
  ].map((file) => [slug(file.split(".")[0]), "/images/catalog/" + file]),
);
export function gallery(car: Car) {
  return [
    ...new Set(
      [car.profile.coverImageUrl, ...car.profile.photoUrls].filter((src): src is string => !!src),
    ),
  ];
}
export function Photo({
  car,
  src,
}: {
  car: Pick<Car, "brand" | "model"> & Partial<Pick<Car, "profile">>;
  src?: string;
}) {
  const custom = src || car.profile?.coverImageUrl || car.profile?.photoUrls[0];
  const [failed, fail] = useState("");
  const key = slug(title(car).replace(/ (19|20)\d\d$/, ""));
  const uploaded = custom && failed !== custom;
  const url = uploaded ? custom : pictures.get(key);
  if (!url || failed === url)
    return (
      <div className="no-photo">
        <CarFront size={45} />
      </div>
    );
  return (
    <div className={uploaded ? "photo custom" : "photo " + key}>
      <Image
        src={url}
        fill
        alt={title(car)}
        unoptimized={!!uploaded}
        referrerPolicy="no-referrer"
        sizes="(max-width: 720px) 92vw, 520px"
        onError={() => fail(url)}
      />
    </div>
  );
}
export function Price({ car, rolling = false }: { car: Car; rolling?: boolean }) {
  return (
    <span className="price">
      <b>{rolling ? <Amount value={car.pricePerDay} /> : money(car.pricePerDay)}</b> /ngày
    </span>
  );
}
export function Rating({ car }: { car: Car }) {
  return (
    <span className="rating">
      <Star size={16} fill="currentColor" />
      {car.averageRating ? (
        <>
          <b>{car.averageRating.toFixed(1)}</b> ({car.reviewCount})
        </>
      ) : (
        "Mới"
      )}
    </span>
  );
}
export function Like({ car }: { car: Car }) {
  const { liked, toggle } = useGarage();
  const active = liked.includes(car.id);
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      className="like"
      aria-label={(active ? "Bỏ yêu thích " : "Yêu thích ") + title(car)}
      aria-pressed={active}
      onClick={() => {
        setBurst((b) => b + 1);
        toggle(car.id);
      }}
    >
      {active && burst > 0 && (
        <span className="burst" aria-hidden="true" key={burst}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <i key={i} style={{ rotate: i * 45 + "deg" }} />
          ))}
        </span>
      )}
      <Heart key={active ? "on" : "off"} size={20} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Specs({ car, extended = false }: { car: Car; extended?: boolean }) {
  const p = car.profile;
  const items: [typeof Armchair, string, string | null][] = [
    [Armchair, "Số chỗ", p.seats ? p.seats + " chỗ" : null],
    [Settings, "Hộp số", p.transmission],
    [Fuel, "Nhiên liệu", p.fuel],
    [CalendarDays, "Năm sản xuất", p.year ? String(p.year) : null],
  ];
  if (extended) {
    items.push([CarFront, "Dòng xe", p.vehicleType]);
    if (car.licensePlate) items.push([Settings2, "Biển số", car.licensePlate]);
  }
  return (
    <div className="specs">
      {items.map(([Icon, label, v], i) => (
        <div key={label} style={{ "--i": i } as React.CSSProperties}>
          <span>
            <Icon size={14} />
            {label}
          </span>
          <strong>{v || "—"}</strong>
        </div>
      ))}
    </div>
  );
}
const route = "M87 115L194 105L199 146L257 140L326 100L365 97";
export function Area({ car }: { car: Car }) {
  const location = place(car.profile);
  if (!location)
    return (
      <p className="row">
        <MapPin />
        Chưa có điểm nhận xe
      </p>
    );
  return (
    <a
      aria-label={"Mở " + location + " trên Google Maps. Hình bản đồ chỉ để minh họa."}
      href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location)}
      className="area"
      target="_blank"
      rel="noopener noreferrer"
      title="Bản đồ minh họa · Mở khu vực trên Google Maps"
    >
      <div className="between">
        <h3>Khu vực nhận xe</h3>
        <ArrowUpRight size={17} />
      </div>
      <div className="map">
        <div className="map-art" key={car.id}>
          <svg
            aria-hidden="true"
            width="100%"
            height="100%"
            viewBox="0 0 440 240"
            preserveAspectRatio="xMidYMid slice"
          >
            {" "}
            <path
              d={route}
              className="map-route"
              pathLength="1"
              stroke="var(--accent)"
              strokeWidth="2.6"
              fill="none"
              strokeLinejoin="round"
            />
            <circle className="map-pulse" cx="365" cy="97" r="18" fill="var(--accent)" />{" "}
            <g className="map-car" style={{ offsetPath: "path('" + route + "')" }}>
              <ellipse rx="29" ry="23" fill="var(--accent)" opacity=".08" />
              <rect x="-18" y="-7" width="36" height="17" rx="6" fill="#000" opacity=".25" />
              <rect x="-18" y="-9" width="36" height="16" rx="5" fill="var(--accent-strong)" />
              <rect x="-16" y="-8" width="32" height="13" rx="5" fill="var(--accent)" />
              <rect x="-10" y="-8" width="21" height="14" rx="5" fill="var(--ink)" />
              <rect x="-3" y="-7" width="10" height="12" rx="2" fill="var(--accent-strong)" />
              <path stroke="#fff" strokeWidth="2" d="M-16 -6V-3M-16 1V4" />
            </g>
          </svg>
        </div>
        <span>
          <MapPin size={15} />
          {location}
        </span>
      </div>
    </a>
  );
}

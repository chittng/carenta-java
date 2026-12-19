"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play, UserRound } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { api, useTask } from "./client";
import { useReducedMotion } from "./effects";
import styles from "./landing.module.css";

export function LandingAccount({ name }: { name?: string }) {
  const { run, busy, error } = useTask();
  const icon = <UserRound size={22} aria-hidden="true" />;
  if (!name)
    return (
      <Link className={styles.account} href="/dang-nhap" aria-label="Đăng nhập">
        {icon}
      </Link>
    );
  return (
    <>
      <button className={styles.account} popoverTarget="landing-account" aria-label="Tài khoản">
        {icon}
      </button>
      <div id="landing-account" popover="auto" className={styles.menu}>
        <strong>{name}</strong>
        <Link href="/tai-khoan">Tài khoản</Link>
        <Link href="/xe/cua-toi">Xe của tôi</Link>
        <Link href="/don-thue">Đơn thuê</Link>
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api("auth/logout", "POST");
              window.location.reload();
            })
          }
        >
          Đăng xuất
        </button>
        {error && <span role="alert">{error}</span>}
      </div>
    </>
  );
}

const images = ["/images/hero-1.jpg", "/images/hero-2.jpg"];
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export function HeroCarousel() {
  const reduced = useReducedMotion();
  const [override, setOverride] = useState<boolean>();
  const playing = override ?? !reduced;
  const [selected, setSelected] = useState(0);
  const [autoplay] = useState(() =>
    Autoplay({
      delay: 5000,
      stopOnInteraction: false,
      breakpoints: { [reducedMotionQuery]: { jump: true } },
    }),
  );
  const [viewport, carousel] = useEmblaCarousel(
    { loop: true, breakpoints: { [reducedMotionQuery]: { duration: 0 } } },
    playing ? [autoplay] : [],
  );

  useEffect(() => {
    if (!carousel) return;
    const update = () => setSelected(carousel.selectedScrollSnap());
    update();
    carousel.on("select", update).on("reInit", update);
    return () => {
      carousel.off("select", update).off("reInit", update);
    };
  }, [carousel]);

  function select(index: number) {
    carousel?.scrollTo(index);
    carousel?.plugins().autoplay?.reset();
  }

  return (
    <section
      aria-label="Ảnh xe nổi bật"
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          select(selected + (event.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <div ref={viewport} className={styles.viewport}>
        <div className={styles.track}>
          {images.map((src, i) => (
            <div key={src} className={styles.slide}>
              <Image
                src={src}
                alt=""
                fill
                sizes="max(100vw, 155svh)"
                loading="eager"
                fetchPriority={i === 0 ? "high" : "low"}
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>
      <div className={styles.dots}>
        {images.map((src, i) => (
          <button
            key={src}
            aria-label={`Ảnh ${i + 1} trên ${images.length}`}
            aria-current={selected === i ? "true" : undefined}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <button
        className={styles.play}
        aria-label={playing ? "Tạm dừng trình chiếu" : "Phát trình chiếu"}
        onClick={() => setOverride(!playing)}
      >
        {playing ? <Pause size={20} /> : <Play size={20} />}
      </button>
    </section>
  );
}

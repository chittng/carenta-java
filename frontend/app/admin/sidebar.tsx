"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  LogOut,
  Menu,
  UsersRound,
  X,
  LayoutDashboard,
  CarFront,
  CalendarDays,
  Wallet,
  MessagesSquare,
} from "lucide-react";
import type { Account } from "../models";
import { api, useTask } from "../client";
import { Avatar } from "../shell";
import { Alert } from "../ui";
import styles from "./admin.module.css";

const sections = [
  { segment: "", label: "Tổng quan", icon: LayoutDashboard },
  { segment: "users", label: "Người dùng", icon: UsersRound },
  { segment: "cars", label: "Xe cho thuê", icon: CarFront },
  { segment: "bookings", label: "Đơn thuê", icon: CalendarDays },
  { segment: "payments", label: "Thanh toán", icon: Wallet },
  { segment: "reviews", label: "Đánh giá", icon: MessagesSquare },
];

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/admin" className={styles.brand} onClick={onClick}>
      <span className="logo">Carenta</span>
      <span>Admin</span>
    </Link>
  );
}

export function Sidebar({ user }: { user: Account }) {
  const active = useSelectedLayoutSegment() ?? "";
  const drawer = useRef<HTMLDialogElement>(null);
  const { busy, error, run } = useTask();
  const close = () => drawer.current?.close();

  useEffect(() => {
    const screen = window.matchMedia("(min-width: 961px)");
    screen.addEventListener("change", close);
    return () => screen.removeEventListener("change", close);
  }, []);

  function logout() {
    run(async () => {
      await api("auth/logout", "POST");
      window.location.assign("/dang-nhap");
    });
  }

  const links = (
    <aside className={styles.sidebar}>
      <div className={styles.top}>
        <Brand onClick={close} />
        <button onClick={close} aria-label="Đóng menu quản trị">
          <X size={21} />
        </button>
      </div>
      <nav aria-label="Quản trị" className={styles.navigation}>
        <h2>Điều hướng</h2>
        {sections.map(({ segment, label, icon: Icon }) => (
          <Link
            key={segment}
            href={segment ? "/admin/" + segment : "/admin"}
            prefetch={false}
            aria-current={active === segment ? "page" : undefined}
            onClick={close}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </nav>
      <div className={styles.tools}>
        <Link href="/kham-pha" onClick={close}>
          <ArrowLeft size={19} />
          Về trang thuê xe
        </Link>
        <button onClick={logout} disabled={busy}>
          <LogOut size={19} />
          Đăng xuất
        </button>
        <Alert error={error} />
      </div>
      <Link href="/tai-khoan" className={styles.profile} onClick={close}>
        <Avatar user={user} />
        <div>
          <strong>{user.name}</strong>
          <small>Quản trị viên</small>
        </div>
      </Link>
    </aside>
  );
  return (
    <>
      <div className={styles.rail}>{links}</div>
      <header className={styles.mobile}>
        <button
          onClick={() => drawer.current?.showModal()}
          aria-label="Mở menu quản trị"
          aria-haspopup="dialog"
        >
          <Menu size={22} />
        </button>
        <Brand />
      </header>
      <dialog
        className={styles.drawer}
        ref={drawer}
        aria-label="Menu quản trị"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {links}
      </dialog>
    </>
  );
}

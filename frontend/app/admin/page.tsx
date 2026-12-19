import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CarFront,
  CircleDollarSign,
  MessagesSquare,
  UsersRound,
} from "lucide-react";
import { requireAdmin, read } from "../server";
import { type Account, type Booking, date, money, states, vnNow } from "../models";
import { Heading } from "../ui";
import { Refresh } from "./directory";
import { type AdminCar, type Review, carName } from "./data";
import s from "./overview.module.css";
import table from "./directory.module.css";

export const metadata = { title: "Tổng quan quản trị" };

export default async function Page() {
  await requireAdmin("/admin");
  const [users, cars, orders, reviews] = await Promise.all([
    read<Account[]>("admin/users"),
    read<AdminCar[]>("admin/cars"),
    read<Booking[]>("admin/bookings"),
    read<Review[]>("admin/reviews"),
  ]);
  const completed = orders.filter((o) => o.status === "COMPLETED");
  const revenue = completed.reduce((sum, o) => sum + o.totalPrice, 0);
  const stats = [
    { label: "Người dùng", icon: UsersRound, value: users.length, href: "/admin/users" },
    { label: "Xe cho thuê", icon: CarFront, value: cars.length, href: "/admin/cars" },
    { label: "Đơn thuê", icon: CalendarDays, value: orders.length, href: "/admin/bookings" },
    { label: "Doanh thu", icon: CircleDollarSign, value: money(revenue), href: "/admin/payments" },
  ];
  const today = vnNow().slice(0, 10);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - 6 + i);
    const key = day.toISOString().slice(0, 10);
    const total = completed
      .filter((o) => o.completedAt?.startsWith(key))
      .reduce((sum, o) => sum + o.totalPrice, 0);
    return { key, total };
  });
  const max = Math.max(1, ...days.map((day) => day.total));
  const recent = days.reduce((sum, day) => sum + day.total, 0);
  const shortcuts = [
    {
      label: "Xe chờ duyệt",
      href: "cars?status=PENDING",
      icon: CarFront,
      value: cars.filter((c) => c.moderation === "PENDING").length,
    },
    {
      label: "Đơn chờ chủ xe duyệt",
      href: "bookings?status=PENDING",
      icon: CalendarDays,
      value: orders.filter((o) => o.status === "PENDING").length,
    },
    {
      label: "Chuyến đang thuê",
      href: "bookings?status=IN_PROGRESS",
      icon: CalendarDays,
      value: orders.filter((o) => o.status === "IN_PROGRESS").length,
    },
    { label: "Đánh giá", href: "reviews", icon: MessagesSquare, value: reviews.length },
  ];
  return (
    <section className={table.section}>
      <Heading title="Tổng quan">
        <Refresh />
      </Heading>
      <div className={s.grid}>
        <div className={s.stats}>
          {stats.map(({ label, icon: Icon, value, href }) => (
            <Link key={label} href={href}>
              <span>
                <Icon size={19} />
                {label}
              </span>
              <strong>{value}</strong>
            </Link>
          ))}
        </div>
        <div className={s.panel}>
          <div className="between wrap">
            <h2>Doanh thu 7 ngày qua</h2>
            <strong className={s.amount}>{money(recent)}</strong>
          </div>
          <p>Tính theo ngày hoàn thành chuyến thuê.</p>
          <div className={s.chart}>
            {days.map(({ key, total }) => (
              <button key={key} type="button" aria-label={date(key) + " · " + money(total)}>
                <span style={{ height: (100 * total) / max + "%" }} />
                <small>{date(key).slice(0, 5)}</small>
              </button>
            ))}
          </div>
        </div>
        <div className={s.panel}>
          <h2>Theo dõi hoạt động</h2>
          <div className={s.links}>
            {shortcuts.map(({ href, label, icon: Icon, value }) => (
              <Link href={"/admin/" + href} key={label}>
                <Icon size={18} />
                {label}
                <strong>{value}</strong>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        </div>
        <div className={s.panel}>
          <div className="between">
            <h2>Đơn thuê gần đây</h2>
            <Link className="text" href="/admin/bookings">
              Xem tất cả <ArrowUpRight />
            </Link>
          </div>
          {orders.length === 0 && <p>Chưa có đơn thuê.</p>}
          {orders.slice(0, 5).map((o) => (
            <div className={s.order} key={o.id}>
              <div>
                <strong>{carName(o)}</strong>
                <small>
                  #{o.id} · {o.renterName}
                </small>
              </div>
              <span className={s.period}>
                {date(o.pickupAt)} – {date(o.returnAt)}
              </span>
              <b>{money(o.totalPrice)}</b>
              <span className={table.tag} data-status={o.status}>
                {states[o.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

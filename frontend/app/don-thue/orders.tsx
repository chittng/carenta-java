"use client";
import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import { Select } from "react-aria-components/Select";
import { ChoiceMenu } from "../choice";
import { AnimatePresence, motion } from "motion/react";
import { Amount, Tick, Count, useReducedMotion } from "../effects";
import {
  ListFilter,
  ChevronRight,
  CalendarDays,
  ArrowRight,
  Check,
  Star,
  Wallet,
  Clock3,
} from "lucide-react";
import { states, stamp, time, money, type Booking, type Bill } from "../models";
import { api, useTask } from "../client";
import { Photo, Heading, Empty, Alert, Modal } from "../ui";

function Status({ b }: { b: Booking }) {
  return (
    <span
      key={b.status}
      className={
        "status " +
        (b.status === "PENDING"
          ? "pending"
          : ["REJECTED", "CANCELLED"].includes(b.status)
            ? ""
            : "ok")
      }
    >
      {states[b.status]}
    </span>
  );
}
export function Orders({ bookings, owner }: { bookings: Booking[]; owner: boolean }) {
  const [items, update] = useState(bookings);
  const updateOrder = useCallback((b: Booking) => {
    update((list) => list.map((i) => (i.id === b.id ? b : i)));
  }, []);
  const [status, filter] = useState("");
  const [id, select] = useState<number>();
  const [page, setPage] = useState(1);
  const selected = items.find((b) => b.id === id);
  const filtered = status ? items.filter((b) => b.status === status) : items;
  return (
    <>
      <Heading
        title="Đơn thuê xe"
        note={
          <>
            <Count value={items.length} /> đơn ·{" "}
            <Count value={items.filter((b) => b.status === "PENDING").length} /> chờ duyệt
          </>
        }
      >
        <div className="tabs">
          <Link href="/don-thue" aria-current={!owner ? "page" : undefined}>
            Đơn của tôi
          </Link>
          <Link href="/don-thue?tab=nhan" aria-current={owner ? "page" : undefined}>
            Yêu cầu nhận được
          </Link>
        </div>
      </Heading>
      <div className="stack orders">
        <div className="between">
          <h2>{owner ? "Yêu cầu nhận được" : "Chuyến đi của tôi"}</h2>
          <Select
            className="order-filter"
            aria-label="Trạng thái đơn"
            value={status || "all"}
            onChange={(key) => {
              filter(key === "all" ? "" : String(key));
              setPage(1);
            }}
          >
            <ChoiceMenu
              variant="status"
              icon={<ListFilter size={17} />}
              items={Object.entries({ all: "Tất cả trạng thái", ...states }).map(([id, text]) => ({
                id,
                text,
                icon:
                  id === "all" ? (
                    <ListFilter size={15} />
                  ) : (
                    <i data-status={id} aria-hidden="true" />
                  ),
              }))}
            />
          </Select>
        </div>
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <Empty
              key="empty"
              title="Chưa có đơn thuê"
              note={status ? "Không có đơn nào ở trạng thái này." : undefined}
            >
              <Link href={owner ? "/xe/cua-toi" : "/kham-pha"} className="primary">
                {owner ? "Xe của tôi" : "Khám phá xe"}
              </Link>
            </Empty>
          ) : (
            filtered.slice(0, page * 10).map((b, i) => (
              <motion.button
                key={b.id}
                layout="position"
                exit={{ opacity: 0, scale: 0.96 }}
                style={{ "--i": i % 10 } as React.CSSProperties}
                className="order panel"
                onClick={() => select(b.id)}
              >
                <div className="vehicle-art">
                  <Photo car={{ brand: b.carBrand, model: b.carModel }} />
                </div>
                <div>
                  <small>
                    Đơn #{b.id}
                    {owner ? " · " + b.renterName : ""}
                  </small>
                  <h3>
                    {b.carBrand} {b.carModel}
                  </h3>
                </div>
                <div className="dates">
                  <span>
                    <CalendarDays /> {stamp(b.pickupAt)}
                  </span>
                  <span>
                    <ArrowRight /> {stamp(b.returnAt)}
                  </span>
                </div>
                <div>
                  <small>{b.rentalDays} ngày thuê</small>
                  <h3>{money(b.totalPrice)}</h3>
                </div>
                <Status b={b} />
                <ChevronRight />
              </motion.button>
            ))
          )}
        </AnimatePresence>
        {filtered.length > page * 10 && (
          <button className="soft" onClick={() => setPage(page + 1)}>
            Xem thêm đơn
          </button>
        )}
      </div>
      {selected && (
        <Modal title={"Đơn thuê #" + id} close={() => select(undefined)}>
          <OrderDetails booking={selected} owner={owner} onUpdate={updateOrder} />
        </Modal>
      )}
    </>
  );
}
const actions = {
  APPROVED: "Duyệt đơn",
  REJECTED: "Từ chối đơn",
  cancel: "Hủy đơn",
  start: "Giao xe",
  return: "Trả xe",
  complete: "Xác nhận hoàn thành",
  DEPOSIT: "Đặt cọc",
  PAYMENT: "Thanh toán",
};
type Action = keyof typeof actions;
function Timeline({ booking: b, bill }: { booking: Booking; bill?: Bill }) {
  const ended = b.status === "REJECTED" || b.status === "CANCELLED";
  const paid = bill && bill.due === 0 && bill.paid > 0 && !bill.refunded;
  const steps = ended
    ? ["Gửi đơn", states[b.status]]
    : ["Gửi đơn", "Duyệt", "Trả đủ", "Nhận xe", "Trả xe", "Xong"];
  const index = ended
    ? 1
    : b.status === "PENDING"
      ? 0
      : b.status === "APPROVED"
        ? paid
          ? 2
          : 1
        : b.status === "IN_PROGRESS"
          ? 3
          : b.status === "RETURNED"
            ? 4
            : 5;
  return (
    <ol className={"timeline" + (ended ? " stopped" : "")} aria-label="Tiến độ thuê xe">
      {steps.map((step, i) => {
        const current = index === i;
        return (
          <li
            key={step}
            className={i <= index ? "reached" : ""}
            style={{ "--i": i } as React.CSSProperties}
            aria-current={current ? "step" : undefined}
          >
            <i className={!ended && current && index < 5 ? "live" : ""}>
              {i <= index && (current && ended ? "×" : <Check size={13} />)}
            </i>
            {step}
          </li>
        );
      })}
    </ol>
  );
}

function PaymentSuccess({ amount, full }: { amount: number; full: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = canvas.current;
    if (!el || reduced || !full) return;
    let active = true;
    let stop: (() => void) | undefined;
    void import("canvas-confetti").then(({ default: confetti }) => {
      if (!active) return;
      const fire = confetti.create(el, { resize: true });
      stop = () => fire.reset();
      fire({
        particleCount: 43,
        spread: 90,
        ticks: 115,
        startVelocity: 23,
        scalar: 0.72,
        origin: { y: 0.75 },
        colors: ["#1f8153", "#f2bb46", "#87b6c6", "#f47861"],
        disableForReducedMotion: true,
      });
    });
    return () => {
      active = false;
      stop?.();
    };
  }, [full, reduced]);
  return (
    <div className="success payment" role="status">
      <Tick />
      <div>
        <strong>{full ? "Thanh toán thành công" : "Đặt cọc thành công"}</strong>
        <div>
          <Count value={amount} currency />₫
        </div>
      </div>
      {full && <canvas aria-hidden="true" ref={canvas} />}
    </div>
  );
}

function OrderDetails({
  booking: b,
  owner,
  onUpdate,
}: {
  booking: Booking;
  owner: boolean;
  onUpdate: (b: Booking) => void;
}) {
  const path = "bookings/" + b.id;
  const [bill, setBill] = useState<Bill>();
  const [payment, setPayment] = useState<{ amount: number; full: boolean }>();
  const [reviewed, done] = useState<boolean>();
  const [loadingError, fail] = useState(false);
  const [revision, refresh] = useState(0);
  const [now, tick] = useState(Date.now);
  const { busy, error, run } = useTask();
  useEffect(() => {
    if (busy) return;
    let active = true;
    Promise.all([api<Bill>(path + "/payments"), api<Booking & { reviewed: boolean }>(path)])
      .then(([data, current]) => {
        if (active) {
          fail(false);
          setBill(data);
          done(current.reviewed);
          if (current.status !== b.status) onUpdate(current);
        }
      })
      .catch(() => {
        if (active) fail(true);
      });
    function sync() {
      if (!busy) refresh((n) => n + 1);
    }
    window.addEventListener("focus", sync);
    const timer = setInterval(() => tick(Date.now()), 10000);
    return () => {
      active = false;
      window.removeEventListener("focus", sync);
      clearInterval(timer);
    };
  }, [path, b.status, onUpdate, revision, busy]);
  const started = time(b.pickupAt) <= now,
    expired = time(b.returnAt) <= now;
  const approved = b.status === "APPROVED";
  const pending = b.status === "PENDING";
  function button(action: Action, secondary = false, amount?: number) {
    const text = actions[action] + (amount ? " " + money(amount) : "");
    return (
      <button
        disabled={busy}
        className={secondary ? "soft" : "primary"}
        onClick={() => {
          if (!confirm(text + " cho đơn #" + b.id + "?")) return;
          run(async () => {
            if (action === "PAYMENT" || action === "DEPOSIT") {
              const next = await api<Bill>(path + "/payments", "POST", { kind: action });
              setBill(next);
              setPayment({ amount: next.paid - (bill?.paid ?? 0), full: next.due === 0 });
              return;
            }
            const decision = action === "APPROVED" || action === "REJECTED";
            const next = await api<Booking>(
              path + "/" + (decision ? "status" : action),
              "PATCH",
              decision ? { status: action } : undefined,
            );
            setPayment(undefined);
            setBill(undefined);
            onUpdate(next);
          });
        }}
      >
        {text}
      </button>
    );
  }
  const milestones = [
    [b.startedAt, "Giao xe"],
    [b.returnedAt, "Trả xe"],
    [b.completedAt, "Hoàn thành"],
  ];
  return (
    <>
      <div className="between wrap">
        <h3>
          {b.carBrand} {b.carModel}
        </h3>
        <Status b={b} />
      </div>
      <Timeline booking={b} bill={bill} />
      {owner && <p>Người thuê · {b.renterName}</p>}
      <div className="receipt stack">
        <div className="between">
          <span>Nhận xe</span>
          <strong>{stamp(b.pickupAt)}</strong>
        </div>
        <div className="between">
          <span>Trả xe</span>
          <strong>{stamp(b.returnAt)}</strong>
        </div>
        <div className="between">
          <span>
            {b.rentalDays} ngày × {money(b.pricePerDay)}
          </span>
          <strong>{money(b.totalPrice)}</strong>
        </div>
      </div>
      {b.note && <p>Ghi chú · {b.note}</p>}
      {milestones.map(
        ([s, label]) =>
          s && (
            <small className="row" key={label}>
              <Clock3 />
              {label} · {stamp(s)}
            </small>
          ),
      )}
      {b.cancelledBy && (
        <p>
          {b.cancelledByAdmin
            ? "Quản trị viên"
            : b.cancelledBy === b.renterId
              ? "Người thuê"
              : "Chủ xe"}{" "}
          đã hủy đơn.
        </p>
      )}
      {loadingError && (
        <Alert error="Chưa tải được lịch sử thanh toán. Đóng và mở lại đơn để thử lại." />
      )}
      {bill && (approved || bill.transactions.length > 0) && (
        <>
          <h3 className="row">
            <Wallet />
            Thanh toán
          </h3>
          {payment && !bill.refunded && <PaymentSuccess key={bill.paid} {...payment} />}
          {bill.transactions.map((t) => (
            <div className="between transaction" key={t.id}>
              <div>
                {{ DEPOSIT: "Đặt cọc", PAYMENT: "Thanh toán", REFUND: "Hoàn tiền" }[t.kind]}
                <br />
                <small>{stamp(t.createdAt)}</small>
              </div>
              <b>{money(t.amount)}</b>
            </div>
          ))}
          <div className="between total">
            <span>{bill.refunded ? "Đã hoàn" : bill.due ? "Còn phải trả" : "Đã thanh toán"}</span>
            <strong>
              <Amount value={bill.refunded || bill.due || bill.paid} />
            </strong>
          </div>
          {approved && bill.due > 0 && !owner && !expired && (
            <>
              {!bill.paid && <small>Bạn có thể đặt cọc 30% hoặc thanh toán toàn bộ.</small>}
              {!bill.paid && button("DEPOSIT", true, bill.deposit)}
              {button("PAYMENT", false, bill.due)}
            </>
          )}
          {approved && (
            <small>
              {expired
                ? "Đã quá giờ trả. Chủ xe có thể hủy đơn và hoàn tiền."
                : bill.due
                  ? "Cần thanh toán đủ trước khi giao xe."
                  : !started
                    ? "Chủ xe có thể giao xe từ giờ nhận đã hẹn."
                    : "Đã đến giờ nhận xe."}
            </small>
          )}
        </>
      )}
      <Alert error={error} />
      {pending && owner && (
        <div className="pair">
          {button("REJECTED", true)}
          {started ? <small>Quá giờ duyệt</small> : button("APPROVED")}
        </div>
      )}
      {((pending && !owner) || (approved && (owner || !started))) && button("cancel", true)}
      {approved && owner && started && !expired && bill && bill.due === 0 && button("start")}
      {b.status === "IN_PROGRESS" && !owner && button("return")}
      {b.status === "RETURNED" && owner && button("complete")}
      {b.status === "COMPLETED" &&
        !owner &&
        reviewed !== undefined &&
        (reviewed ? (
          <p className="success row">
            <Tick />
            Đã ghi nhận đánh giá.
          </p>
        ) : (
          <form
            className="stack review-form"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              run(async () => {
                await api(path + "/review", "POST", {
                  carRating: Number(data.get("carRating")),
                  ownerRating: Number(data.get("ownerRating")),
                  comment: data.get("comment"),
                });
                done(true);
              });
            }}
          >
            <h3>Đánh giá chuyến đi</h3>
            <Stars name="carRating" label="Xe" />
            <Stars name="ownerRating" label="Chủ xe" />
            <textarea
              name="comment"
              aria-label="Nhận xét"
              placeholder="Chia sẻ trải nghiệm của bạn"
              maxLength={1000}
            />
            <button className="primary" disabled={busy}>
              Gửi đánh giá
            </button>
          </form>
        ))}
    </>
  );
}
function Stars({ name, label }: { name: string; label: string }) {
  const [rating, rate] = useState(5);
  const [hover, preview] = useState<number>();
  return (
    <div className="between">
      {label}
      <input type="hidden" name={name} value={rating} />
      <div className="row stars" onPointerLeave={() => preview(undefined)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={label + " " + n + " sao"}
            aria-pressed={rating === n}
            style={{ "--i": n } as React.CSSProperties}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") preview(n);
            }}
            onClick={() => rate(n)}
          >
            <Star size={23} color="#f6ab21" fill={(hover ?? rating) >= n ? "#f6ab21" : "none"} />
          </button>
        ))}
      </div>
    </div>
  );
}

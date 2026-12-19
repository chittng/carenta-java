"use client";
import { useEffect, useState, useLayoutEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Amount, Tick, ease, useReducedMotion } from "../../effects";
import { arriveAtDetail, goBackToList } from "../../car-transition";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  ArrowRight,
  CalendarCheck,
  Star,
  Pencil,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Car as CarSide,
} from "lucide-react";
import { title, place, time, date, listingStatus, type Car, type Reviews } from "../../models";
import { RentalDates } from "../../rental-dates";
import { useGarage } from "../../garage";
import { api, useTask } from "../../client";
import { Rating, Specs, Area, Heading, Photo, Like, Price, Alert, gallery, Modal } from "../../ui";

export function Details({
  car,
  userId,
  reviews,
  owner,
}: {
  car: Car;
  userId?: number;
  reviews: Reviews | null;
  owner: Reviews | null;
}) {
  const reduced = useReducedMotion();
  const own = userId === car.ownerId;
  useLayoutEffect(() => arriveAtDetail(car.id), [car.id]);
  const { visit } = useGarage();
  useEffect(() => visit(car.id), [visit, car.id]);
  return (
    <>
      <Heading
        title={title(car)}
        note={place(car.profile) || "Chưa cập nhật khu vực nhận xe"}
        back={own ? "/xe/cua-toi" : "/kham-pha"}
        onBack={() => goBackToList(car.id)}
      >
        <div className="row">
          <Rating car={car} />
          <Like car={car} />
          {own && (
            <Link href={"/xe/" + car.id + "/sua"} className="primary">
              <Pencil />
              Sửa xe
            </Link>
          )}
        </div>
      </Heading>
      <div className="columns">
        <div className="stack detail">
          <div className="panel block">
            <Gallery car={car} />
            <Specs car={car} extended />
          </div>
          <section className="panel block stack">
            <h2>Thông tin xe</h2>
            <p>{car.profile.description || title(car) + " · " + listingStatus(car)}</p>
            {car.amenities.length > 0 && (
              <>
                <h3>Tiện ích</h3>
                <div className="tags">
                  {car.amenities.map((item, i) => (
                    <motion.span
                      key={item}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={reduced ? { duration: 0 } : { delay: Math.min(i, 6) * 0.045 }}
                    >
                      <Check size={15} />
                      {item}
                    </motion.span>
                  ))}
                </div>
              </>
            )}
            {car.profile.rentalTerms && (
              <>
                <h3>Điều kiện thuê</h3>
                <p>{car.profile.rentalTerms}</p>
              </>
            )}
          </section>
          {(reviews || owner) && <Comments reviews={reviews} owner={owner} car={car} />}
        </div>
        <div className="stack booking-side">
          <section id="dat-xe" className="panel block stack">
            <div className="between">
              <h2>{own ? "Giá thuê" : "Đặt xe"}</h2>
              <Price car={car} />
            </div>
            {own && !car.listed && (
              <p>{listingStatus(car)}. Xe chưa hiển thị trong danh sách công khai.</p>
            )}
            {own ? (
              <Link href="/don-thue?tab=nhan" className="primary">
                Yêu cầu nhận được <ArrowRight />
              </Link>
            ) : car.ownerId && car.listed ? (
              <Rental car={car} guest={!userId} />
            ) : (
              <p>Xe hiện chưa nhận yêu cầu thuê.</p>
            )}
          </section>
          <div className="panel block">
            <Area car={car} />
          </div>
        </div>
      </div>
    </>
  );
}
function Gallery({ car }: { car: Car }) {
  const reduced = useReducedMotion();
  const images = gallery(car);
  const [index, setIndex] = useState(0);
  const [full, expand] = useState(false);
  const [direction, setDirection] = useState(1);
  const multiple = images.length > 1;
  function move(step: number) {
    if (!multiple || !step) return;
    setDirection(Math.sign(step));
    setIndex((current) => (current + step + images.length) % images.length);
  }
  const slide = (
    <AnimatePresence initial={false} custom={direction}>
      <motion.div
        key={index}
        custom={direction}
        className="gallery-frame"
        variants={{
          enter: (d: number) => ({ x: d * 75, opacity: 0 }),
          exit: (d: number) => ({ x: -d * 75, opacity: 0 }),
        }}
        initial="enter"
        animate={{ x: 0, opacity: 1 }}
        exit="exit"
        transition={{ duration: reduced ? 0 : 0.32, ease }}
      >
        <Photo car={car} src={images[index]} />
      </motion.div>
    </AnimatePresence>
  );
  return (
    <>
      <button className="hero-art" onClick={() => expand(true)} aria-label="Phóng to ảnh xe">
        {slide}
      </button>
      {multiple && (
        <div className="thumbs">
          {images.map((src, i) => (
            <button key={src} aria-pressed={index === i} onClick={() => move(i - index)}>
              <Image
                unoptimized
                src={src}
                width={75}
                height={55}
                alt={"Ảnh xe " + (i + 1)}
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      )}
      {full && (
        <Modal
          className="lightbox"
          title={title(car)}
          close={() => expand(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") move(-1);
            if (e.key === "ArrowRight") move(1);
          }}
        >
          <motion.div
            className="gallery-stage"
            onPanEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 45 && Math.abs(info.offset.x) > Math.abs(info.offset.y))
                move(info.offset.x > 0 ? -1 : 1);
            }}
          >
            {slide}
          </motion.div>
          {multiple && (
            <div className="between">
              <button className="round" aria-label="Ảnh trước" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                {index + 1} / {images.length}
              </span>
              <button className="round" aria-label="Ảnh sau" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function Rental({ car, guest }: { car: Car; guest: boolean }) {
  const params = useSearchParams(),
    router = useRouter();
  const [start, setStart] = useState(params.get("pickupAt") || "");
  const [end, setEnd] = useState(params.get("returnAt") || "");
  const [sent, finish] = useState(false);
  const reduced = useReducedMotion();
  const [available, set] = useState(false);
  const [note, write] = useState("");
  const { run, busy, error, setError } = useTask();
  const days = Math.ceil((time(end) - time(start)) / 86400000);
  const period = { pickupAt: start, returnAt: end };
  const query = new URLSearchParams(period);
  function changed() {
    set(false);
    setError("");
  }
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (sent) return;
        run(async () => {
          if (!(days > 0) || time(start) <= Date.now())
            throw Error("Chọn giờ nhận trong tương lai và giờ trả sau giờ nhận.");
          if (guest && available) {
            router.push(
              "/dang-nhap?next=" + encodeURIComponent("/xe/" + car.id + "?" + query + "#dat-xe"),
            );
            return;
          }
          const url = "cars/" + car.id;
          const status = await api<{ available: boolean }>(url + "/availability?" + query);
          if (!status.available) {
            set(false);
            throw Error("Xe đã có lịch trong khoảng thời gian này. Hãy chọn giờ khác.");
          }
          if (!available) {
            set(true);
            return;
          }
          if ((await api<Car>(url)).pricePerDay !== car.pricePerDay) {
            set(false);
            router.refresh();
            throw Error("Giá thuê đã thay đổi. Hãy kiểm tra lại tổng tiền.");
          }
          await api("bookings", "POST", { carId: car.id, ...period, note: note.trim() || null });
          finish(true);
          toast.success("Đã gửi yêu cầu thuê " + title(car) + ".");
          if (!reduced) await new Promise((resolve) => setTimeout(resolve, 420));
          router.push("/don-thue");
        });
      }}
    >
      <small>Giờ Việt Nam · Mỗi 24 giờ tính một ngày, làm tròn lên.</small>
      <RentalDates
        range={period}
        disabled={busy || sent}
        change={(next) => {
          setStart(next.pickupAt);
          setEnd(next.returnAt);
          changed();
        }}
      />
      {days > 0 && (
        <div className="between total">
          <span>{days} ngày thuê</span>
          <strong>
            <Amount value={days * car.pricePerDay} />
          </strong>
        </div>
      )}
      <AnimatePresence>
        {available && !guest && (
          <motion.label
            className="rental-note"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.28, ease }}
          >
            Ghi chú cho chủ xe
            <textarea
              value={note}
              maxLength={500}
              onChange={(e) => write(e.target.value)}
              placeholder="Thời gian, địa điểm giao nhận…"
            />
          </motion.label>
        )}
      </AnimatePresence>
      <Alert error={error} success={available ? "Xe còn trống trong thời gian bạn chọn." : ""} />
      <button className="primary send" disabled={busy || sent}>
        {sent ? (
          <Tick />
        ) : busy ? (
          available ? (
            <CarSide className="sending-car" />
          ) : (
            <LoaderCircle className="spinner" />
          )
        ) : (
          <CalendarCheck />
        )}
        {sent
          ? "Đã gửi"
          : busy
            ? available
              ? "Đang gửi…"
              : "Đang kiểm tra…"
            : !available
              ? "Kiểm tra lịch"
              : guest
                ? "Đăng nhập để đặt xe"
                : "Gửi yêu cầu thuê"}
      </button>
    </form>
  );
}
function Comments({
  reviews,
  owner,
  car,
}: {
  reviews: Reviews | null;
  owner: Reviews | null;
  car: Car;
}) {
  const [byOwner, switchTo] = useState(!reviews);
  const [more, append] = useState<Reviews["items"]>([]);
  const { busy, error, run } = useTask();
  const data = byOwner ? owner : reviews;
  if (!data) return null;
  const items = [...data.items, ...more];
  return (
    <section className="panel block stack">
      <div className="between wrap">
        <h2>Đánh giá ({data.total})</h2>
        <div className="tabs">
          {[false, true].map(
            (o) =>
              (o ? owner : reviews) && (
                <button
                  key={String(o)}
                  aria-pressed={byOwner === o}
                  onClick={() => {
                    switchTo(o);
                    append([]);
                  }}
                  disabled={busy}
                >
                  {o ? "Chủ xe" : "Xe"}
                </button>
              ),
          )}
        </div>
      </div>
      {data.averageRating ? (
        <h3 className="row">
          <Star className="score-star" key={String(byOwner)} fill="#ffb224" color="#ffb224" />
          {data.averageRating.toFixed(1)} / 5
        </h3>
      ) : (
        <p>Chưa có đánh giá.</p>
      )}
      {items.map((r) => (
        <div key={r.id} className="comment">
          <div className="between">
            <strong>{r.renterName}</strong>
            <span className="rating">
              <Star size={15} fill="currentColor" />
              {byOwner ? r.ownerRating : r.carRating}
            </span>
          </div>
          <small>{date(r.createdAt)}</small>
          <p>{r.comment}</p>
        </div>
      ))}
      <Alert error={error} />
      {items.length < data.total && (
        <button
          className="soft"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const res = await api<Reviews>(
                (byOwner ? "owners/" + car.ownerId : "cars/" + car.id) +
                  "/reviews?size=5&page=" +
                  items.length / 5,
              );
              append([...more, ...res.items]);
            })
          }
        >
          Xem thêm đánh giá
        </button>
      )}
    </section>
  );
}

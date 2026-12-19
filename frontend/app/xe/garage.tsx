"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SelectField } from "../choice";
import { ImageField } from "../image-field";
import { Plus, Pencil, Eye, EyeOff, Trash2, CalendarDays } from "lucide-react";
import { type Car, title, place, listingStatus } from "../models";
import { api, useTask } from "../client";
import { Photo, Price, Heading, Empty, Rating, Alert } from "../ui";
function MyCar({ car, ref, index }: { car: Car; ref?: React.Ref<HTMLElement>; index: number }) {
  const router = useRouter();
  const { run, busy, error } = useTask();
  const path = "cars/" + car.id;
  function visibility() {
    run(async () => {
      await api(path + "/visibility", "PATCH", { listed: !car.listed });
      toast.success((car.listed ? "Đã ẩn " : "Đã hiển thị ") + title(car) + ".");
      router.refresh();
    });
  }
  return (
    <motion.article
      ref={ref}
      layout="position"
      style={{ "--i": index } as React.CSSProperties}
      exit={{ scale: 0.82, opacity: 0 }}
      data-listed={car.listed}
      className="panel block stack"
    >
      <div className="between">
        <span key={String(car.listed)} className={"status " + (car.listed ? "ok" : "")}>
          {listingStatus(car)}
        </span>
        <Rating car={car} />
      </div>
      <Link className="vehicle-art" href={"/xe/" + car.id}>
        <Photo car={car} />
      </Link>
      <div className="between wrap">
        <h2>
          <Link href={"/xe/" + car.id}>{title(car)}</Link>
        </h2>
        <Price car={car} />
      </div>
      <p>
        {[car.licensePlate, place(car.profile)].filter(Boolean).join(" · ") || "Chưa có địa điểm"}
      </p>
      <Alert error={error} />
      <div className="row controls">
        <Link className="primary" href={"/xe/" + car.id + "/sua"}>
          <Pencil />
          Sửa xe
        </Link>
        {car.moderation === "APPROVED" && (
          <button className="soft" onClick={visibility} disabled={busy}>
            {car.listed ? (
              <>
                <EyeOff />
                Ẩn xe
              </>
            ) : (
              <>
                <Eye />
                Hiện xe
              </>
            )}
          </button>
        )}
        <button
          className="round danger"
          aria-label={"Xóa " + title(car)}
          title="Xóa xe"
          disabled={busy}
          onClick={() => {
            if (confirm("Xóa " + title(car) + " khỏi danh sách? Các đơn cũ vẫn được giữ lại."))
              run(async () => {
                await api(path, "DELETE");
                toast.success("Đã xóa " + title(car) + ".");
                router.refresh();
              });
          }}
        >
          <Trash2 />
        </button>
      </div>
    </motion.article>
  );
}
export function Garage({ cars }: { cars: Car[] }) {
  return (
    <>
      <Heading
        title="Xe của tôi"
        note={
          cars.filter((c) => c.listed).length +
          " đang đăng · " +
          cars.filter((c) => c.moderation === "PENDING").length +
          " chờ duyệt · " +
          cars.filter((c) => !c.listed && c.moderation !== "PENDING").length +
          " đã ẩn"
        }
      >
        <div className="row wrap">
          <Link href="/don-thue?tab=nhan" className="soft">
            <CalendarDays />
            Yêu cầu nhận được
          </Link>
          <Link href="/xe/dang-xe" className="primary">
            <Plus />
            Đăng xe
          </Link>
        </div>
      </Heading>
      <div className="my-cars">
        <AnimatePresence mode="popLayout">
          {cars.map((c, i) => (
            <MyCar key={c.id} index={i} car={c} />
          ))}
        </AnimatePresence>
      </div>
      {!cars.length && (
        <Empty
          title="Bạn chưa đăng xe"
          note="Đăng chiếc xe đầu tiên để bắt đầu nhận yêu cầu thuê."
        />
      )}
    </>
  );
}
export function Editor({ car }: { car?: Car }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const p = car?.profile;
  const [coverPending, setCoverPending] = useState(false);
  const [albumPending, setAlbumPending] = useState(false);
  const [cover, setCover] = useState(p?.coverImageUrl ?? "");
  const [album, setAlbum] = useState(p?.photoUrls.join("\n") ?? "");
  const { run, busy, error } = useTask();
  const photos = album
    .split("\n")
    .map((s) => s.trim())
    .filter(
      (src) => /^\/api\/images\/[a-f0-9-]{36}$/.test(src) || /^https:\/\/[^\s/]+\//.test(src),
    );
  function input(
    name: string,
    label: string,
    value?: string | number | null,
    required = false,
    maxLength = 120,
    max?: number,
  ) {
    return (
      <label>
        {label}
        {required ? " *" : ""}
        <input
          name={name}
          type={max ? "number" : "text"}
          inputMode={max ? "numeric" : undefined}
          min={max ? 1 : undefined}
          max={max}
          required={required}
          defaultValue={value ?? ""}
          maxLength={maxLength}
        />
      </label>
    );
  }
  function select(name: string, label: string, value: string | null | undefined, values: string[]) {
    const options: Record<string, string> = {
      "": "Chưa chọn",
      ...Object.fromEntries(values.map((v) => [v, v])),
    };
    // A saved model may have a value outside the current suggestions.
    if (value) options[value] = value;
    return <SelectField label={label} name={name} initial={value ?? ""} options={options} />;
  }
  return (
    <>
      <Heading
        back="/xe/cua-toi"
        title={car ? "Sửa thông tin xe" : "Đăng xe"}
        note={
          car?.moderation === "HIDDEN"
            ? "Xe đang bị quản trị viên ẩn. Chỉnh sửa không tự đăng lại xe."
            : "Các trường có dấu * là bắt buộc. Tin mới hoặc đã sửa cần được duyệt trước khi hiển thị."
        }
      />
      <form
        className="columns editor"
        data-saved={saved}
        onChange={(e) => {
          const field = e.target;
          if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
            field.classList.toggle("modified", field.defaultValue !== field.value);
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const get = (key: string) => String(data.get(key) || "").trim();
          run(async () => {
            const photoUrls = album
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);
            if (photoUrls.length > 8) throw Error("Chọn tối đa 8 ảnh bổ sung.");
            const form = {
              brand: get("brand"),
              model: get("model"),
              pricePerDay: +get("pricePerDay"),
              licensePlate: get("licensePlate"),
              amenities: get("amenities")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              profile: {
                year: +get("year") || null,
                seats: +get("seats") || null,
                vehicleType: get("vehicleType"),
                transmission: get("transmission"),
                fuel: get("fuel"),
                city: get("city"),
                pickupArea: get("pickupArea"),
                description: get("description"),
                rentalTerms: get("rentalTerms"),
                coverImageUrl: cover.trim() || null,
                photoUrls,
              },
            };
            const result = await api<Car>(
              car ? "cars/" + car.id : "cars",
              car ? "PUT" : "POST",
              form,
            );
            setSaved(true);
            toast.success(
              result.moderation === "PENDING"
                ? "Đã gửi xe cho quản trị viên duyệt."
                : "Đã lưu thay đổi.",
            );
            router.push("/xe/" + result.id);
            router.refresh();
          });
        }}
      >
        <div className="stack">
          <section className="panel block stack">
            <h2>Thông số xe</h2>
            <div className="fields">
              {input("brand", "Hãng xe", car?.brand, true, 255)}
              {input("model", "Mẫu xe", car?.model, true, 255)}
              {input(
                "pricePerDay",
                "Giá thuê mỗi ngày (₫)",
                car?.pricePerDay,
                true,
                12,
                999999999999,
              )}
              {input("licensePlate", "Biển số (chỉ bạn thấy)", car?.licensePlate, false, 20)}
              {input("year", "Năm sản xuất", p?.year, false, 4, 9999)}
              {input("seats", "Số chỗ", p?.seats, false, 3, 2147483647)}
              {select("vehicleType", "Loại xe", p?.vehicleType, [
                "Sedan",
                "SUV",
                "Coupe",
                "Crossover",
                "Hatchback",
                "Bán tải",
                "MPV",
                "Van",
                "Khác",
              ])}
              {select("transmission", "Hộp số", p?.transmission, ["Số tự động", "Số sàn", "Khác"])}
              {select("fuel", "Nhiên liệu", p?.fuel, [
                "Xăng",
                "Dầu diesel",
                "Điện",
                "Hybrid",
                "Khác",
              ])}
              {input(
                "amenities",
                "Tiện ích, cách nhau bằng dấu phẩy",
                car?.amenities.join(", "),
                false,
                2450,
              )}
            </div>
          </section>
          <section className="panel block stack">
            <h2>Thông tin cho thuê</h2>
            <div className="fields">
              {input("city", "Tỉnh, thành phố", p?.city)}
              {input("pickupArea", "Khu vực nhận xe", p?.pickupArea)}
            </div>
            <label>
              Mô tả xe
              <textarea name="description" defaultValue={p?.description || ""} maxLength={2000} />
            </label>
            <label>
              Điều kiện thuê
              <textarea name="rentalTerms" defaultValue={p?.rentalTerms || ""} maxLength={2000} />
            </label>
          </section>
        </div>
        <div className="stack booking-side">
          <section className="panel block stack">
            <h2>Ảnh xe</h2>
            <small>Ảnh công khai · JPEG hoặc PNG tối đa 5 MB mỗi ảnh.</small>
            <ImageField
              label="Tải ảnh bìa"
              onBusy={setCoverPending}
              value={cover}
              onChange={setCover}
            />
            <label>
              Đường dẫn ảnh bìa
              <input
                placeholder="https://"
                value={cover}
                onChange={(e) => setCover(e.target.value)}
                maxLength={2048}
              />
            </label>
            <ImageField
              label="Thêm ảnh vào bộ ảnh"
              onBusy={setAlbumPending}
              value=""
              onChange={(url) => setAlbum((old) => (old ? old + "\n" + url : url))}
            />
            {photos.length > 0 && (
              <div className="row wrap">
                {photos.slice(0, 8).map((src, i) => (
                  <Image
                    key={i + src}
                    className="mini"
                    unoptimized
                    src={src}
                    width={68}
                    height={54}
                    alt={"Ảnh bổ sung " + (i + 1)}
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
            )}
            <label>
              Bộ ảnh
              <textarea
                placeholder="Tối đa 8 ảnh, mỗi dòng một liên kết"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
              />
            </label>
            <Alert error={error} />
            <button className="primary" disabled={busy || saved || coverPending || albumPending}>
              {busy ? "Đang lưu…" : car?.moderation === "HIDDEN" ? "Lưu thay đổi" : "Gửi duyệt"}
            </button>
          </section>
        </div>
      </form>
    </>
  );
}

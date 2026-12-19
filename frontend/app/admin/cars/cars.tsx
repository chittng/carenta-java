"use client";
import { useState } from "react";
import { money, place, title } from "../../models";
import { gallery, Modal, Photo, Specs } from "../../ui";
import type { AdminCar } from "../data";
import { Confirm, Directory } from "../directory";
import s from "../directory.module.css";

const labels = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đang đăng",
  HIDDEN: "Admin đã ẩn",
  PRIVATE: "Chủ xe đã ẩn",
  LOCKED: "Chủ xe bị khóa",
};

function carState(car: AdminCar) {
  if (car.moderation !== "APPROVED") return car.moderation;
  if (car.ownerLocked) return "LOCKED";
  return car.listed ? "APPROVED" : "PRIVATE";
}

function CarDetails({ car, close }: { car: AdminCar; close: () => void }) {
  const [photo, setPhoto] = useState(0);
  const photos = gallery(car);
  return (
    <Modal title={title(car)} close={close}>
      <div className={s.cover}>
        <Photo car={car} src={photos[photo]} />
      </div>
      {photos.length > 1 && (
        <div className="thumbs">
          {photos.map((src, i) => (
            <button
              className={s.thumb}
              key={src}
              aria-label={"Ảnh " + (i + 1)}
              aria-pressed={photo === i}
              onClick={() => setPhoto(i)}
            >
              <Photo car={car} src={src} />
            </button>
          ))}
        </div>
      )}
      <div className="between">
        <b>{car.licensePlate || "Chưa có biển số"}</b>
        <strong>{money(car.pricePerDay)}/ngày</strong>
      </div>
      <p>
        {car.ownerName || "Chưa có chủ xe"} · {place(car.profile) || "Chưa có địa điểm"}
      </p>
      <Specs car={car} extended />
      {car.amenities.length > 0 && <p>{car.amenities.join(" · ")}</p>}
      {car.profile.description && <p>{car.profile.description}</p>}
      {car.profile.rentalTerms && <p>{car.profile.rentalTerms}</p>}
      <div className={s.actions}>
        {car.moderation !== "HIDDEN" && (
          <Confirm label="Ẩn xe" path={"cars/" + car.id + "/hide"} onDone={close}>
            Ẩn {title(car)} khỏi danh sách công khai? Các đơn thuê hiện có vẫn được giữ.
          </Confirm>
        )}
        {car.moderation !== "APPROVED" && (
          <Confirm label="Duyệt xe" path={"cars/" + car.id + "/approve"} positive onDone={close}>
            Duyệt tin {title(car)}? Tin sẽ hiển thị khi chủ xe bật đăng và tài khoản không bị khóa.
          </Confirm>
        )}
      </div>
    </Modal>
  );
}

export function Cars({ cars }: { cars: AdminCar[] }) {
  const [selected, setSelected] = useState<AdminCar | null>(null);
  return (
    <>
      <Directory
        title="Xe cho thuê"
        placeholder="Tên xe, biển số, chủ xe"
        filters={labels}
        columns={["Xe", "Chủ xe", "Giá mỗi ngày", "Trạng thái", "Thao tác"]}
        rows={cars.map((car) => ({
          id: car.id,
          filter: carState(car),
          search: [car.id, title(car), car.licensePlate, car.ownerName, place(car.profile)].join(
            " ",
          ),
          cells: [
            <div className={s.car} key="car">
              <div className={s.thumb}>
                <Photo car={car} />
              </div>
              <div>
                <strong>{title(car)}</strong>
                <small>{car.licensePlate || "Xe #" + car.id}</small>
              </div>
            </div>,
            <div key="owner">
              {car.ownerName || "—"}
              <small>{car.profile.city}</small>
            </div>,
            money(car.pricePerDay),
            <span key="status" className={s.tag} data-status={carState(car)}>
              {labels[carState(car)]}
            </span>,
            <button key="view" className={s.view} onClick={() => setSelected(car)}>
              {car.moderation === "PENDING" ? "Xét duyệt" : "Chi tiết"}
            </button>,
          ],
        }))}
      />
      {selected && <CarDetails car={selected} close={() => setSelected(null)} />}
    </>
  );
}

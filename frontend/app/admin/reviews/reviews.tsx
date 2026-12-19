"use client";
import { Star } from "lucide-react";
import { stamp } from "../../models";
import type { Review } from "../data";
import { Directory, Confirm } from "../directory";
import s from "../directory.module.css";

function Score({ value }: { value: number }) {
  return (
    <span className={s.score}>
      {value} <Star size={15} fill="currentColor" />
    </span>
  );
}

export function Reviews({ reviews }: { reviews: Review[] }) {
  return (
    <Directory
      title="Đánh giá"
      placeholder="Tên xe, người thuê hoặc nội dung"
      filters={{ 5: "Xe 5 sao", 4: "Xe 4 sao", 3: "Xe 3 sao", 2: "Xe 2 sao", 1: "Xe 1 sao" }}
      columns={["Người thuê", "Xe", "Điểm xe", "Chủ xe", "Nhận xét", "Thao tác"]}
      rows={reviews.map((review) => ({
        id: review.id,
        filter: String(review.carRating),
        search: [review.renterName, review.comment, review.carName, review.id].join(" "),
        cells: [
          <div key="reviewer">
            <strong>{review.renterName}</strong>
            <small>{stamp(review.createdAt)}</small>
          </div>,
          review.carName,
          <Score key="car" value={review.carRating} />,
          <Score key="owner" value={review.ownerRating} />,
          <p key="text" className={s.comment}>
            {review.comment || "—"}
          </p>,
          <Confirm key="remove" label="Xóa" path={"reviews/" + review.id} remove>
            Xóa đánh giá của {review.renterName} về {review.carName}? Điểm xe và chủ xe sẽ được tính
            lại. Người thuê không thể đánh giá lại đơn này.
          </Confirm>,
        ],
      }))}
    />
  );
}

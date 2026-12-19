"use client";
import { Empty } from "./ui";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Empty title="Chưa tải được dữ liệu" note="Kiểm tra kết nối với máy chủ Carenta.">
      <button className="primary" onClick={reset}>
        Thử lại
      </button>
    </Empty>
  );
}

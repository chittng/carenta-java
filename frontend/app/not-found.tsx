import { Empty } from "./ui";
import Link from "next/link";
export default function NotFound() {
  return (
    <Empty
      title="Không tìm thấy trang"
      note="Liên kết không tồn tại hoặc bạn không có quyền truy cập."
    >
      <Link href="/kham-pha" className="primary">
        Khám phá xe
      </Link>
    </Empty>
  );
}

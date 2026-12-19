import { read, requireAdmin } from "../../server";
import type { Review } from "../data";
import { Reviews } from "./reviews";

export const metadata = { title: "Đánh giá" };
export default async function Page() {
  await requireAdmin("/admin/reviews");
  return <Reviews reviews={await read<Review[]>("admin/reviews")} />;
}

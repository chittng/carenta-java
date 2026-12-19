import { read, requireAdmin } from "../../server";
import type { Booking } from "../../models";
import type { Transaction } from "../data";
import { Bookings } from "./bookings";

export const metadata = { title: "Đơn thuê" };
export default async function Page() {
  await requireAdmin("/admin/bookings");
  const [orders, transactions] = await Promise.all([
    read<Booking[]>("admin/bookings"),
    read<Transaction[]>("admin/payments"),
  ]);
  return <Bookings orders={orders} transactions={transactions} />;
}

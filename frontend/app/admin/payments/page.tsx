import { read, requireAdmin } from "../../server";
import type { Booking } from "../../models";
import type { Transaction } from "../data";
import { Payments } from "./payments";

export const metadata = { title: "Thanh toán" };
export default async function Page() {
  await requireAdmin("/admin/payments");
  const [orders, transactions] = await Promise.all([
    read<Booking[]>("admin/bookings"),
    read<Transaction[]>("admin/payments"),
  ]);
  return <Payments orders={orders} transactions={transactions} />;
}

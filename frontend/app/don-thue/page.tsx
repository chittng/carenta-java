import { read } from "../server";
import { Orders } from "./orders";
import type { Booking } from "../models";
export const metadata = { title: "Đơn thuê xe" };
export default async function Page({ searchParams }: PageProps<"/don-thue">) {
  const owner = (await searchParams).tab === "nhan";
  const bookings = await read<Booking[]>(
    "bookings/" + (owner ? "received" : "mine"),
    owner ? "/don-thue?tab=nhan" : "/don-thue",
  );
  return <Orders key={String(owner)} bookings={bookings} owner={owner} />;
}

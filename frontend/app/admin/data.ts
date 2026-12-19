import type { Bill, Booking, Car, Reviews } from "../models";

export type AdminCar = Car & { ownerName: string | null; ownerLocked: boolean };
export type Review = Reviews["items"][number];
export type Transaction = Bill["transactions"][number];
export const kinds = { DEPOSIT: "Tiền cọc", PAYMENT: "Thanh toán", REFUND: "Hoàn tiền" };

export function totals(transactions: Transaction[]) {
  let paid = 0;
  let refunded = 0;
  for (const item of transactions) {
    if (item.kind === "REFUND") refunded += item.amount;
    else paid += item.amount;
  }
  return { paid, refunded, net: paid - refunded };
}

export function carName(order: Booking) {
  return order.carBrand + " " + order.carModel;
}

"use client";
import { type Booking, money, stamp } from "../../models";
import { carName, kinds, totals, type Transaction } from "../data";
import { Directory } from "../directory";
import s from "../directory.module.css";

export function Payments({
  orders,
  transactions,
}: {
  orders: Booking[];
  transactions: Transaction[];
}) {
  const { paid, refunded, net } = totals(transactions);
  const byId = new Map(orders.map((order) => [order.id, order]));
  return (
    <Directory
      title="Thanh toán"
      placeholder="Mã giao dịch, đơn thuê, người thuê hoặc xe"
      filters={kinds}
      columns={["Giao dịch", "Đơn thuê", "Người thuê", "Loại", "Số tiền"]}
      rows={transactions.map((item) => {
        const order = byId.get(item.bookingId);
        const name = order ? carName(order) : "—";
        return {
          id: item.id,
          filter: item.kind,
          search: [item.id, item.bookingId, name, order?.renterName].join(" "),
          cells: [
            <div key="id">
              <strong>#{item.id}</strong>
              <small>{stamp(item.createdAt)}</small>
            </div>,
            <div key="order">
              {name}
              <small>Đơn #{item.bookingId}</small>
            </div>,
            order?.renterName || "—",
            <span key="kind" className={s.tag} data-status={item.kind}>
              {kinds[item.kind]}
            </span>,
            <strong key="sum" className={item.kind === "REFUND" ? s.minus : s.plus}>
              {item.kind === "REFUND" ? "−" : "+"}
              {money(item.amount)}
            </strong>,
          ],
        };
      })}
    >
      <div className={s.totals}>
        <div>
          Đã thu <strong>{money(paid)}</strong>
        </div>
        <div>
          Đã hoàn <strong>{money(refunded)}</strong>
        </div>
        <div>
          Thực thu <strong>{money(net)}</strong>
        </div>
      </div>
    </Directory>
  );
}

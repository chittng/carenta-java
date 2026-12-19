"use client";
import { useState } from "react";
import { type Booking, money, stamp, states, date } from "../../models";
import { Modal } from "../../ui";
import { carName, totals, kinds, type Transaction } from "../data";
import { Directory, Confirm } from "../directory";
import s from "../directory.module.css";

function OrderDetail({
  order,
  payments,
  close,
}: {
  order: Booking;
  payments: Transaction[];
  close: () => void;
}) {
  const { net } = totals(payments);
  return (
    <Modal title={"Đơn thuê #" + order.id} close={close}>
      <div className="between wrap">
        <h3>{carName(order)}</h3>
        <span className={s.tag} data-status={order.status}>
          {states[order.status]}
        </span>
      </div>
      <div className={s.summary}>
        <div>
          Người thuê <b>{order.renterName}</b>
        </div>
        <div>
          Chủ xe <b>{order.ownerName}</b>
        </div>
        <div>
          Nhận xe <b>{stamp(order.pickupAt)}</b>
        </div>
        <div>
          Trả xe <b>{stamp(order.returnAt)}</b>
        </div>
        <div>
          {order.rentalDays} ngày × {money(order.pricePerDay)} <b>{money(order.totalPrice)}</b>
        </div>
      </div>
      {order.note && <p>{order.note}</p>}
      {order.cancelledBy && (
        <p>
          {order.cancelledByAdmin
            ? "Quản trị viên"
            : order.cancelledBy === order.renterId
              ? "Người thuê"
              : "Chủ xe"}{" "}
          đã hủy đơn.
        </p>
      )}
      <h3>Giao dịch</h3>
      <div className={s.summary}>
        {payments.length === 0 && <p>Chưa phát sinh giao dịch.</p>}
        {payments.map((item) => (
          <div key={item.id}>
            <span>
              {kinds[item.kind]}
              <small>{stamp(item.createdAt)}</small>
            </span>
            <b>
              {item.kind === "REFUND" ? "−" : ""}
              {money(item.amount)}
            </b>
          </div>
        ))}
        <div>
          Thực thu <strong>{money(net)}</strong>
        </div>
      </div>
      {(order.status === "PENDING" || order.status === "APPROVED") && (
        <Confirm label="Hủy đơn thuê" path={"bookings/" + order.id + "/cancel"} onDone={close}>
          Hủy đơn #{order.id} của {order.renterName}?{" "}
          {net > 0
            ? "Hệ thống sẽ hoàn " + money(net) + " cho người thuê."
            : "Đơn này chưa thu tiền."}
        </Confirm>
      )}
    </Modal>
  );
}

export function Bookings({
  orders,
  transactions,
}: {
  orders: Booking[];
  transactions: Transaction[];
}) {
  const [selected, setSelected] = useState<Booking | null>(null);
  return (
    <>
      <Directory
        title="Đơn thuê"
        placeholder="Mã đơn, tên xe, người thuê hoặc chủ xe"
        filters={states}
        columns={["Đơn thuê", "Người thuê", "Thời gian", "Tổng tiền", "Trạng thái", "Thao tác"]}
        rows={orders.map((order) => ({
          id: order.id,
          filter: order.status,
          search: [order.id, carName(order), order.renterName, order.ownerName].join(" "),
          cells: [
            <div key="car">
              <strong>{carName(order)}</strong>
              <small>Đơn #{order.id}</small>
            </div>,
            order.renterName,
            <div key="date">
              {date(order.pickupAt)}
              <small>đến {date(order.returnAt)}</small>
            </div>,
            money(order.totalPrice),
            <span key="status" className={s.tag} data-status={order.status}>
              {states[order.status]}
            </span>,
            <button key="detail" className={s.view} onClick={() => setSelected(order)}>
              Chi tiết
            </button>,
          ],
        }))}
      />
      {selected && (
        <OrderDetail
          order={selected}
          payments={transactions.filter((t) => t.bookingId === selected.id)}
          close={() => setSelected(null)}
        />
      )}
    </>
  );
}

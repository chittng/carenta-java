"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  LockKeyhole,
  LockKeyholeOpen,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { api, useTask } from "../../client";
import { type Account, slug } from "../../models";
import { Avatar } from "../../shell";
import { Alert, Heading, Modal } from "../../ui";
import styles from "./users.module.css";

const pageSize = 10;
const filters = [
  { label: "Tất cả", icon: UsersRound },
  { label: "Quản trị viên", icon: ShieldCheck },
  { label: "Thành viên", icon: UserRound },
];
type Action = { user: Account; mode: "edit" | "role" | "lock" };

function UserDialog({
  action,
  close,
  refresh,
}: {
  action: Action;
  close: () => void;
  refresh: () => void;
}) {
  const { user, mode } = action;
  const { busy, error, run } = useTask();
  const role = mode === "role";
  const lock = mode === "lock";
  const lockLabel = user.locked ? "Mở khóa" : "Khóa";
  const title = lock
    ? lockLabel + " tài khoản"
    : role
      ? user.admin
        ? "Thu hồi quyền quản trị"
        : "Cấp quyền quản trị"
      : "Chỉnh sửa người dùng";
  const path = "admin/users/" + user.id;
  return (
    <Modal title={title} close={close}>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          run(async () => {
            if (lock) {
              await api(path + "/lock", "PATCH", { locked: !user.locked });
            } else if (role) {
              await api(path + "/role", "PATCH", { admin: !user.admin });
            } else {
              await api(path, "PUT", Object.fromEntries(form));
            }
            toast.success(
              lock
                ? "Đã cập nhật trạng thái tài khoản."
                : role
                  ? "Đã cập nhật vai trò của " + user.name + "."
                  : "Đã lưu thông tin người dùng.",
            );
            close();
            refresh();
          });
        }}
      >
        <div className="row">
          <Avatar user={user} />
          <div>
            <strong>{user.name}</strong>
            <p>{user.email}</p>
          </div>
        </div>
        {lock ? (
          <p>
            {user.locked
              ? "Người dùng sẽ có thể đăng nhập và tiếp tục sử dụng tài khoản."
              : "Người dùng sẽ mất quyền sử dụng tài khoản. Xe của họ sẽ tạm ẩn. Các đơn thuê hiện có vẫn được giữ lại."}
          </p>
        ) : role ? (
          <p>
            {user.admin
              ? "Tài khoản này sẽ trở thành thành viên và mất quyền truy cập trang quản trị."
              : "Tài khoản này sẽ có thể xem, chỉnh sửa thông tin và thay đổi quyền của người dùng khác."}
          </p>
        ) : (
          <>
            <label>
              Họ và tên
              <input name="name" required maxLength={100} defaultValue={user.name} />
            </label>
            <label>
              Số điện thoại
              <input
                name="phone"
                type="tel"
                defaultValue={user.phone ?? ""}
                pattern="(0|[+]84)[35789][0-9]{8}"
                title="Nhập số di động Việt Nam bắt đầu bằng 0 hoặc +84"
              />
            </label>
            <label>
              Thành phố
              <input name="city" maxLength={120} defaultValue={user.city ?? ""} />
            </label>
          </>
        )}
        <Alert error={error} />
        <div className="pair">
          <button type="button" className="soft" onClick={close} disabled={busy}>
            Hủy
          </button>
          <button className="primary" disabled={busy}>
            {lock
              ? lockLabel
              : role
                ? user.admin
                  ? "Thu hồi quyền"
                  : "Cấp quyền"
                : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function Users({ users, viewerId }: { users: Account[]; viewerId: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<Action | null>(null);
  const refresh = () => startTransition(() => router.refresh());
  const admins = users.filter((user) => user.admin).length;
  const counts = [users.length, admins, users.length - admins];
  const term = query.trim().toLowerCase();
  const nameQuery = slug(term);
  const matches = users.filter((user) => {
    if (filter && user.admin !== (filter === 1)) return false;
    return (
      !term ||
      user.email.toLowerCase().includes(term) ||
      (nameQuery && slug(user.name).includes(nameQuery)) ||
      user.phone?.includes(term) ||
      user.phone?.replace(/^\+84/, "0").includes(term) ||
      "#" + user.id === term
    );
  });
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, pages);
  const offset = (current - 1) * pageSize;

  return (
    <section className={styles.directory}>
      <Heading title="Quản lý người dùng">
        <button className="soft" disabled={pending} onClick={refresh}>
          <RefreshCw /> {pending ? "Đang tải…" : "Làm mới"}
        </button>
      </Heading>
      <div className={styles.filters} role="group" aria-label="Lọc theo vai trò">
        {filters.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            aria-pressed={filter === i}
            onClick={() => {
              setFilter(i);
              setPage(1);
            }}
          >
            <span className={styles.symbol}>
              <Icon size={23} />
            </span>
            <span>{label}</span>
            <strong>{counts[i]}</strong>
          </button>
        ))}
      </div>
      <div className={"panel " + styles.panel}>
        <div className={styles.toolbar}>
          <h2>Danh sách tài khoản</h2>
          <label className={styles.search}>
            <Search size={18} />
            <input
              type="search"
              aria-label="Tìm người dùng"
              placeholder="Tên, email, số điện thoại"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
        <table className={styles.table} aria-label="Danh sách người dùng" aria-busy={pending}>
          <thead>
            <tr>
              <th>Người dùng</th>
              <th>Số điện thoại</th>
              <th>Thành phố</th>
              <th>Vai trò</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {matches.slice(offset, offset + pageSize).map((user) => {
              const self = user.id === viewerId;
              return (
                <tr key={user.id}>
                  <td>
                    <div className="row">
                      <Avatar user={user} />
                      <div>
                        <strong>{user.name}</strong>
                        {user.locked && <small className={styles.locked}>Đã khóa</small>}
                        {self && <small className={styles.you}>Bạn</small>}
                        <p>{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Điện thoại">{user.phone || "—"}</td>
                  <td data-label="Thành phố">{user.city || "—"}</td>
                  <td>
                    <span className={styles.badge} data-admin={user.admin}>
                      {user.admin ? <ShieldCheck size={16} /> : <UserRound size={15} />}
                      {user.admin ? "Quản trị viên" : "Thành viên"}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {!user.admin && (
                        <button
                          onClick={() => setAction({ user, mode: "lock" })}
                          disabled={pending}
                          title={user.locked ? "Mở khóa" : "Khóa tài khoản"}
                          aria-label={(user.locked ? "Mở khóa " : "Khóa ") + user.name}
                        >
                          {user.locked ? <LockKeyholeOpen size={16} /> : <LockKeyhole size={16} />}
                        </button>
                      )}
                      {!self && !user.locked && (
                        <button
                          onClick={() => setAction({ user, mode: "role" })}
                          disabled={pending}
                          aria-label={"Đổi quyền của " + user.name}
                        >
                          Đổi quyền
                        </button>
                      )}
                      <button
                        onClick={() => setAction({ user, mode: "edit" })}
                        disabled={pending || user.locked}
                        aria-label={"Chỉnh sửa " + user.name}
                        title="Chỉnh sửa"
                      >
                        <Pencil size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!matches.length && (
          <div className={styles.empty}>
            <UsersRound size={32} />
            <h3>Không tìm thấy người dùng</h3>
            <button
              className="text"
              onClick={() => {
                setQuery("");
                setFilter(0);
                setPage(1);
              }}
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
        <footer className={styles.footer}>
          <span aria-live="polite">
            {matches.length
              ? offset + 1 + "–" + Math.min(offset + pageSize, matches.length) + " / "
              : ""}
            {matches.length} người dùng
          </span>
          {pages > 1 && (
            <div className="row">
              <button
                className="round"
                aria-label="Trang trước"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft />
              </button>
              {current} / {pages}
              <button
                className="round"
                aria-label="Trang sau"
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </footer>
      </div>
      {action && <UserDialog action={action} close={() => setAction(null)} refresh={refresh} />}
    </section>
  );
}

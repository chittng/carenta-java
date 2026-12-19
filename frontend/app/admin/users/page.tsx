import type { Account } from "../../models";
import { read, requireAdmin } from "../../server";
import { Users } from "./users";

export const metadata = { title: "Quản lý người dùng" };

export default async function Page() {
  const viewer = await requireAdmin("/admin/users");
  const users = await read<Account[]>("admin/users", "/admin/users");
  return <Users users={users} viewerId={viewer.id} />;
}

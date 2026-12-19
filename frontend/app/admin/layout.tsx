import type { ReactNode } from "react";
import { requireAdmin } from "../server";
import { Sidebar } from "./sidebar";
import styles from "./admin.module.css";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin("/admin");
  return (
    <div className={styles.layout}>
      <Sidebar user={user} />
      <main className={styles.workspace}>{children}</main>
    </div>
  );
}

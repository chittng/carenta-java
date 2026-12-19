import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { backendUrl } from "./backend";
import type { Account, Car } from "./models";

export async function upstream(path: string, init?: RequestInit) {
  const sid = (await cookies()).get("JSESSIONID")?.value;
  const headers = new Headers(init?.headers);
  if (sid) headers.set("cookie", "JSESSIONID=" + encodeURIComponent(sid));
  return fetch(backendUrl("/api/" + path), {
    ...init,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
}
export async function read<T>(path: string, next?: string): Promise<T> {
  const response = await upstream(path);
  if (response.status === 401 && next) redirect("/dang-nhap?next=" + encodeURIComponent(next));
  if ([403, 404].includes(response.status)) notFound();
  if (!response.ok) throw new Error("Không thể tải dữ liệu");
  return response.json();
}
export const account = cache(async (): Promise<Account | null> => {
  if (!(await cookies()).has("JSESSIONID")) return null;
  const res = await upstream("auth/me").catch(() => null);
  return res?.ok ? res.json() : null;
});
export async function requireUser(next: string) {
  const user = await account();
  if (!user) redirect("/dang-nhap?next=" + encodeURIComponent(next));
  return user;
}
export async function requireAdmin(next: string) {
  const user = await requireUser(next);
  if (!user.admin) redirect("/kham-pha");
  return user;
}
export const fleet = cache(() => read<Car[]>("cars"));
export function numeric(id: string) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  return id;
}

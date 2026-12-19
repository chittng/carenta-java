import { read, requireAdmin } from "../../server";
import type { AdminCar } from "../data";
import { Cars } from "./cars";

export const metadata = { title: "Quản lý xe" };
export default async function Page() {
  await requireAdmin("/admin/cars");
  return <Cars cars={await read<AdminCar[]>("admin/cars")} />;
}

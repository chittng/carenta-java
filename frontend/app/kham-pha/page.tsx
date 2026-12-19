import { account, fleet, upstream } from "../server";
import { Catalog } from "../catalog";
import type { Car } from "../models";

export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const [user, cars] = await Promise.all([account(), fleet()]);
  const filters = new URLSearchParams();
  for (const key of ["pickupAt", "returnAt"])
    if (typeof query[key] === "string") filters.set(key, query[key]);
  let available: number[] | undefined;
  let invalid = false;
  if (filters.size) {
    const res = await upstream("cars?" + filters);
    if (res.ok) available = ((await res.json()) as Car[]).map((c) => c.id);
    else if (res.status === 400) invalid = true;
    else throw Error("Chưa tải được lịch xe");
  }
  return (
    <Catalog
      key={JSON.stringify(query)}
      cars={cars}
      userId={user?.id}
      available={available}
      invalid={invalid}
    />
  );
}

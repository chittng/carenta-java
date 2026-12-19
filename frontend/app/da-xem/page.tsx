import { account, fleet } from "../server";
import { Catalog } from "../catalog";
export const metadata = { title: "Xe đã xem" };
export default async function History() {
  return <Catalog mode="recent" cars={await fleet()} userId={(await account())?.id} />;
}

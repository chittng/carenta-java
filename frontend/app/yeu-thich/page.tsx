import { account, fleet } from "../server";
import { Catalog } from "../catalog";
export const metadata = { title: "Xe yêu thích" };
export default async function Likes() {
  return <Catalog mode="liked" cars={await fleet()} userId={(await account())?.id} />;
}

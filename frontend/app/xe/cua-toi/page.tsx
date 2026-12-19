import { read } from "../../server";
import type { Car } from "../../models";
import { Garage } from "../garage";
export const metadata = { title: "Xe của tôi" };
export default async function Page() {
  return <Garage cars={await read<Car[]>("cars/mine", "/xe/cua-toi")} />;
}

import { account, numeric, read } from "../../server";
import type { Car, Reviews } from "../../models";
import { Details } from "./details";
export const metadata = { title: "Thông tin xe" };
export default async function Detail({ params }: PageProps<"/xe/[id]">) {
  const id = numeric((await params).id);
  const [car, user] = await Promise.all([read<Car>("cars/" + id), account()]);
  const [reviews, owner] = await Promise.all([
    car.listed ? read<Reviews>("cars/" + id + "/reviews?size=5") : null,
    car.ownerId ? read<Reviews>("owners/" + car.ownerId + "/reviews?size=5") : null,
  ]);
  return <Details car={car} userId={user?.id} reviews={reviews} owner={owner} />;
}

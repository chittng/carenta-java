import { notFound } from "next/navigation";
import { read, requireUser, numeric } from "../../../server";
import type { Car } from "../../../models";
import { Editor } from "../../garage";
export const metadata = { title: "Sửa xe" };
export default async function Page({ params }: PageProps<"/xe/[id]/sua">) {
  const id = numeric((await params).id);
  const user = await requireUser("/xe/" + id + "/sua");
  const car = await read<Car>("cars/" + id);
  if (user.id !== car.ownerId) notFound();
  return <Editor car={car} />;
}

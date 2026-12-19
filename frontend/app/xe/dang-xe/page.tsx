import { requireUser } from "../../server";
import { Editor } from "../garage";
export const metadata = { title: "Đăng xe" };
export default async function Page() {
  await requireUser("/xe/dang-xe");
  return <Editor />;
}

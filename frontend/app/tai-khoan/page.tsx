import { requireUser } from "../server";
import { Profile } from "./profile";
export const metadata = { title: "Tài khoản" };
export default async function Page() {
  return <Profile user={await requireUser("/tai-khoan")} />;
}

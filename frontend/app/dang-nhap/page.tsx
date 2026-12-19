import { Auth } from "../auth";
export const metadata = { title: "Đăng nhập" };
export default function Page() {
  return <Auth mode="login" />;
}

import { Auth } from "../auth";
export const metadata = { title: "Tạo tài khoản" };
export default function Page() {
  return <Auth mode="register" />;
}

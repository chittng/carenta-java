import type { Metadata } from "next";
import { Momo_Trust_Sans } from "next/font/google";
import "@fontsource/poppins/latin-600.css";
import "./globals.css";
import "./catalog.css";
import "./pages.css";
import "./pickers.css";
import "./motion.css";
import { account } from "./server";
import { Shell } from "./shell";

const momoTrustSans = Momo_Trust_Sans({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: { default: "Carenta · Thuê xe tự lái", template: "%s · Carenta" },
  description: "Chọn xe, kiểm tra lịch trống và quản lý chuyến đi cùng Carenta.",
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await account();
  return (
    <html lang="vi" className={momoTrustSans.className}>
      <body>
        <Shell key={user?.id ?? "guest"} user={user}>
          {children}
        </Shell>
      </body>
    </html>
  );
}

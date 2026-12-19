import Link from "next/link";
import "@fontsource-variable/plus-jakarta-sans";
import { account } from "./server";
import { HeroCarousel, LandingAccount } from "./landing";
import styles from "./landing.module.css";

export default async function Landing() {
  const user = await account();
  return (
    <div className={styles.hero}>
      <header className={styles.header}>
        <div>
          <Link href="/" className="logo">
            Carenta
          </Link>
          <Link href="/kham-pha">Thuê xe</Link>
        </div>
        <div>
          <Link href="/xe/dang-xe">Tôi muốn cho thuê xe</Link>
          <LandingAccount name={user?.name} />
        </div>
      </header>
      <div className={styles.copy}>
        <h1>Thuê xe cho chuyến đi của bạn</h1>
        <p>Xem xe, so sánh giá thuê theo ngày và chọn lịch nhận, trả phù hợp.</p>
      </div>
      <HeroCarousel />
    </div>
  );
}

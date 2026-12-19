"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { api, useTask } from "./client";
import { Alert } from "./ui";
import { destination } from "./models";

export function Password({
  name = "password",
  label = "Mật khẩu",
  current = false,
}: {
  name?: string;
  label?: string;
  current?: boolean;
}) {
  const [show, set] = useState(false);
  return (
    <div className="secret">
      <label>
        {label}
        <input
          type={show ? "text" : "password"}
          autoComplete={current ? "current-password" : "new-password"}
          minLength={current ? 1 : 8}
          required
          name={name}
          maxLength={128}
          placeholder={current ? "Nhập mật khẩu" : "Tối thiểu 8 ký tự"}
        />
      </label>
      <button
        type="button"
        aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        onClick={() => set(!show)}
      >
        {show ? <EyeOff /> : <Eye />}
      </button>
    </div>
  );
}
const titles = {
  login: "Đăng nhập",
  register: "Tạo tài khoản",
};
export function Auth({ mode }: { mode: "login" | "register" }) {
  const params = useSearchParams();
  const next = destination(params.get("next"));
  const suffix = next === "/kham-pha" ? "" : "?next=" + encodeURIComponent(next);
  const step = mode;
  const { run, error, busy } = useTask();
  const success = params.get("changed") ? "Mật khẩu đã được cập nhật." : "";
  return (
    <div className="auth-page">
      <div className="auth-half">
        <div className="between">
          <Link className="logo" href="/kham-pha">
            Carenta
          </Link>
          <Link className="text" href="/kham-pha">
            <ArrowLeft />
            Khám phá xe
          </Link>
        </div>
        <form
          className="stack"
          data-step={step}
          data-invalid={!!error}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const value = (k: string) => String(data.get(k) || "");
            run(async () => {
              const auth = { email: value("email").trim(), password: value("password") };
              if (step === "register") {
                await api("auth/register", "POST", { ...auth, name: value("name").trim() });
              }
              await api("auth/login", "POST", auth);
              window.location.replace(next);
            });
          }}
        >
          <h1>{titles[step]}</h1>
          <Alert error={error} success={success} />
          {step === "register" && (
            <label>
              Họ và tên
              <input
                name="name"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="Nguyễn Minh Anh"
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              name="email"
              maxLength={254}
              placeholder="ban@example.com"
            />
          </label>
          <Password current={step === "login"} />
          <button className="primary" disabled={busy}>
            {busy ? "Đang xử lý…" : titles[step]} <ArrowRight />
          </button>
          <p>
            {step === "login" ? (
              <>
                Chưa có tài khoản?{" "}
                <Link className="under" href={"/tao-tai-khoan" + suffix}>
                  Đăng ký
                </Link>
              </>
            ) : (
              <Link className="under" href={"/dang-nhap" + suffix}>
                Quay lại đăng nhập
              </Link>
            )}
          </p>
        </form>
      </div>
      <div className="auth-photo">
        <Image
          priority
          fill
          sizes="55vw"
          src="/images/login-coastal-sedan.webp"
          alt="Ô tô trên cung đường ven biển"
        />
      </div>
    </div>
  );
}

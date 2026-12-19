"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { type Account } from "../models";
import { api, useTask } from "../client";
import { Heading, Alert } from "../ui";
import { Avatar } from "../shell";
import { Password } from "../auth";
import { ImageField } from "../image-field";

export function Profile({ user }: { user: Account }) {
  const [uploading, setUploading] = useState(false);
  const [avatar, change] = useState(user.avatarUrl ?? "");
  const [success, notice] = useState("");
  const { busy, error, run } = useTask();
  const password = useTask();
  const router = useRouter();
  return (
    <>
      <Heading title="Tài khoản" note={"Mã tài khoản #" + user.id} />
      <div className="columns profile">
        <form
          className="stack panel block"
          onChange={() => notice("")}
          onSubmit={(e) => {
            e.preventDefault();
            notice("");
            const form = new FormData(e.currentTarget);
            run(async () => {
              await api("auth/me", "PUT", {
                ...Object.fromEntries(form),
                avatarUrl: avatar.trim() || null,
              });
              notice("Đã lưu hồ sơ.");
              router.refresh();
            });
          }}
        >
          <h2>Hồ sơ cá nhân</h2>
          <div className="row">
            <Avatar user={user} />
            <div>
              <h3>{user.name}</h3>
              <p>{user.email}</p>
            </div>
          </div>
          <ImageField
            label="Tải ảnh đại diện"
            value={avatar}
            onChange={change}
            onBusy={setUploading}
          />
          <label>
            Liên kết ảnh đại diện
            <input
              value={avatar}
              onChange={(e) => change(e.target.value)}
              maxLength={2048}
              placeholder="https://"
            />
          </label>
          <div className="fields">
            <label>
              Họ và tên
              <input name="name" defaultValue={user.name} required maxLength={100} />
            </label>
            <label>
              Thành phố
              <input name="city" defaultValue={user.city || ""} maxLength={120} />
            </label>
          </div>
          <label>
            Số điện thoại
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="0901234567"
              defaultValue={user.phone ?? ""}
              pattern="(0|[+]84)[35789][0-9]{8}"
              title="Nhập số di động Việt Nam, bắt đầu bằng 0 hoặc +84"
            />
          </label>
          <label>
            Giới thiệu
            <textarea name="bio" defaultValue={user.bio || ""} maxLength={500} />
          </label>
          <Alert error={error} success={success} />
          <button className="primary" disabled={busy || uploading}>
            Lưu thay đổi
          </button>
        </form>
        <div className="stack">
          <form
            className="panel block stack"
            onSubmit={(e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              password.run(async () => {
                await api("auth/change-password", "POST", data);
                window.location.replace("/dang-nhap?changed=1");
              });
            }}
          >
            <h2 className="row">
              <LockKeyhole />
              Đổi mật khẩu
            </h2>
            <Password name="currentPassword" label="Mật khẩu hiện tại" current />
            <Password name="newPassword" label="Mật khẩu mới" />
            <small>Bạn cần đăng nhập lại sau khi đổi mật khẩu.</small>
            <Alert error={password.error} />
            <button className="primary" disabled={password.busy}>
              Đổi mật khẩu
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

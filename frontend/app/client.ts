"use client";
import { useState } from "react";

const messages: Record<number, string> = {
  400: "Kiểm tra lại thông tin đã nhập.",
  401: "Phiên đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu.",
  409: "Dữ liệu đã thay đổi hoặc bị trùng. Hãy kiểm tra lại.",
  413: "Ảnh quá lớn. Chọn ảnh tối đa 5 MB.",
  415: "Chỉ hỗ trợ ảnh JPEG và PNG.",
  503: "Dịch vụ tạm thời không khả dụng.",
};
export async function api<T = void>(path: string, method = "GET", data?: unknown): Promise<T> {
  const multipart = data instanceof FormData;
  const response = await fetch("/api/" + path, {
    method,
    headers: !multipart && data ? { "Content-Type": "application/json" } : undefined,
    body: multipart ? data : JSON.stringify(data),
    cache: "no-store",
  }).catch(() => null);
  if (!response) throw new Error("Mất kết nối. Hãy thử lại.");
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path === "auth/login")
      throw new Error("Email hoặc mật khẩu không đúng.");
    if (response.status === 409 && path === "auth/register")
      throw new Error("Email này đã được đăng ký.");
    if (response.status === 409 && path === "bookings")
      throw new Error("Không thể đặt xe này. Vui lòng kiểm tra lại lịch.");
    if (response.status === 503 && path.endsWith("/payments"))
      throw new Error("Thanh toán tạm thời không khả dụng.");
    const detail = result?.detail;
    throw new Error(
      typeof detail === "string" && /[À-ỹ]/.test(detail)
        ? detail
        : (messages[response.status] ?? "Không thể kết nối tới Carenta. Thử lại sau."),
    );
  }
  return result;
}
export function useTask() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(job: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run, setError };
}
export async function upload(file: File, onProgress: (percent: number) => void) {
  if (file.size > 5 * 1024 * 1024) throw new Error(messages[413]);
  const body = new FormData();
  body.append("file", file);
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/images");
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () => reject(new Error("Mất kết nối. Hãy thử lại."));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response?.url) resolve(xhr.response.url);
      else reject(new Error(messages[xhr.status] ?? "Tải ảnh không thành công. Hãy thử lại."));
    };
    xhr.send(body);
  });
}

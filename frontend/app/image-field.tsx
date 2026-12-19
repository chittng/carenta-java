"use client";
import { useState } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { upload, useTask } from "./client";
import { Alert } from "./ui";

export function ImageField({
  value,
  onBusy,
  onChange,
  label,
}: {
  value: string;
  onBusy: (busy: boolean) => void;
  onChange: (url: string) => void;
  label: string;
}) {
  const { run, busy, error } = useTask();
  const [progress, update] = useState(0);
  const preview =
    /^\/api\/images\/[a-f0-9-]{36}$/.test(value) || /^https:\/\/[^\s/]+\//.test(value);
  return (
    <div className="stack">
      <div className="row wrap">
        {preview && (
          <Image
            key={value}
            src={value}
            width={84}
            height={68}
            className="mini"
            unoptimized
            alt={label}
            referrerPolicy="no-referrer"
          />
        )}
        <label className="soft upload">
          <Upload />
          {busy ? (progress === 100 ? "Đang xử lý ảnh…" : "Đang tải " + progress + "%") : label}
          <input
            type="file"
            accept="image/jpeg,image/png"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file)
                run(async () => {
                  update(0);
                  onBusy(true);
                  try {
                    onChange(await upload(file, update));
                  } finally {
                    onBusy(false);
                  }
                });
            }}
          />
        </label>
        {value && (
          <button type="button" className="round" aria-label="Bỏ ảnh" onClick={() => onChange("")}>
            <X />
          </button>
        )}
      </div>
      {busy && <progress value={progress} max={100} aria-label={label} />}
      <Alert error={error} />
    </div>
  );
}

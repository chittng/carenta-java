"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { api, useTask } from "../client";
import { slug } from "../models";
import { Heading, Alert, Modal } from "../ui";
import s from "./directory.module.css";

export function Refresh() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button className="soft" disabled={pending} onClick={() => start(() => router.refresh())}>
      <RefreshCw />
      {pending ? "Đang tải…" : "Làm mới"}
    </button>
  );
}

export function Confirm({
  label,
  path,
  children,
  remove = false,
  positive = false,
  onDone,
}: {
  label: string;
  path: string;
  children: ReactNode;
  remove?: boolean;
  positive?: boolean;
  onDone?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { run, busy, error, setError } = useTask();
  function save() {
    run(async () => {
      await api("admin/" + path, remove ? "DELETE" : "PATCH");
      setOpen(false);
      onDone?.();
      toast.success("Đã cập nhật dữ liệu.");
      router.refresh();
    });
  }
  return (
    <>
      <button
        className={positive ? s.approve : s.danger}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        {label}
      </button>
      {open && (
        <Modal title={label} close={() => setOpen(false)}>
          <p>{children}</p>
          <Alert error={error} />
          <div className="pair">
            <button className="soft" disabled={busy} onClick={() => setOpen(false)}>
              Quay lại
            </button>
            <button className={positive ? "primary" : s.confirm} disabled={busy} onClick={save}>
              {busy ? "Đang xử lý…" : label}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

type Row = { id: number; search: string; filter: string; cells: ReactNode[] };
const size = 10;

export function Directory({
  title,
  columns,
  rows,
  filters,
  placeholder,
  children,
}: {
  title: string;
  columns: string[];
  rows: Row[];
  filters: Record<string, string>;
  placeholder: string;
  children?: ReactNode;
}) {
  const params = useSearchParams();
  const initial = params.get("status") ?? "";
  const [filter, setFilter] = useState(Object.hasOwn(filters, initial) ? initial : "");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const term = slug(query.trim());
  const result = rows.filter(
    (row) => (!filter || row.filter === filter) && slug(row.search).includes(term),
  );
  const pages = Math.max(1, Math.ceil(result.length / size));
  const current = Math.min(page, pages);
  const offset = (current - 1) * size;

  return (
    <section className={s.section}>
      <Heading title={title}>
        <Refresh />
      </Heading>
      {children}
      <div className={s.panel}>
        <div className={s.toolbar}>
          <label className={s.search}>
            <Search size={18} />
            <input
              type="search"
              aria-label={"Tìm " + title.toLowerCase()}
              placeholder={placeholder}
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
            />
          </label>
          <select
            aria-label="Lọc danh sách"
            value={filter}
            onChange={(e) => {
              setPage(1);
              setFilter(e.target.value);
            }}
          >
            <option value="">Tất cả ({rows.length})</option>
            {Object.entries(filters).map(([id, text]) => (
              <option key={id} value={id}>
                {text} ({rows.filter((r) => r.filter === id).length})
              </option>
            ))}
          </select>
        </div>
        <table className={s.table} aria-label={title}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.slice(offset, offset + size).map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, i) => (
                  <td key={columns[i]} data-label={columns[i]}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!result.length && (
          <div className={s.empty}>
            <p>{rows.length ? "Không có kết quả phù hợp." : "Chưa có dữ liệu."}</p>
            {(query || filter) && (
              <button
                className="text"
                onClick={() => {
                  setQuery("");
                  setFilter("");
                  setPage(1);
                }}
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        )}
        <div className={s.footer}>
          <span aria-live="polite">
            {result.length ? offset + 1 + "–" + Math.min(offset + size, result.length) + " / " : ""}
            {result.length} kết quả
          </span>
          {pages > 1 && (
            <div className="row">
              <button
                className="round"
                aria-label="Trang trước"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft />
              </button>
              {current} / {pages}
              <button
                className="round"
                aria-label="Trang sau"
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

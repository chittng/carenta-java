"use client";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import { reducedMotion } from "./effects";
type Garage = {
  liked: number[];
  recent: number[];
  toggle: (id: number) => void;
  visit: (id: number) => void;
  clear: () => void;
};
const Context = createContext<Garage | null>(null);
export const useGarage = () => useContext(Context)!;
export function GarageProvider({ children, owner }: { children: ReactNode; owner: string }) {
  const [liked, setLiked] = useState<number[]>([]);
  const [recent, setRecent] = useState<number[]>([]);
  const storage = useCallback(
    (key: string, ids?: number[]): number[] => {
      try {
        const path = "carenta:" + owner + ":" + key;
        if (ids) localStorage.setItem(path, JSON.stringify(ids));
        const value = JSON.parse(localStorage.getItem(path) || "[]");
        return Array.isArray(value) ? value.filter(Number.isSafeInteger) : [];
      } catch {
        return ids ?? [];
      }
    },
    [owner],
  );
  useEffect(() => {
    function sync() {
      setLiked(storage("liked"));
      setRecent(storage("recent"));
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [storage]);
  const visit = useCallback(
    (id: number) =>
      setRecent(storage("recent", [id, ...storage("recent").filter((n) => n !== id)].slice(0, 50))),
    [storage],
  );
  function like(id: number, add: boolean) {
    const others = storage("liked").filter((n) => n !== id);
    setLiked(storage("liked", add ? [id, ...others] : others));
    if (!reducedMotion())
      document
        .querySelector('nav a[href="/yeu-thich"] svg')
        ?.animate(
          [
            { scale: "1" },
            { scale: "1.38", rotate: "-13deg", color: "var(--accent)" },
            { scale: "0.92" },
            { scale: "1" },
          ],
          { duration: 490 },
        );
  }
  function toggle(id: number) {
    const add = !liked.includes(id);
    like(id, add);
    toast(add ? "Đã thêm vào yêu thích" : "Đã bỏ yêu thích", {
      id: "favorite-" + id,
      toasterId: document.querySelector("dialog[open] .preview") ? "dialog" : undefined,
      action: { label: "Hoàn tác", onClick: () => like(id, !add) },
    });
  }
  return (
    <Context.Provider
      value={{ liked, recent, toggle, visit, clear: () => setRecent(storage("recent", [])) }}
    >
      {children}
    </Context.Provider>
  );
}

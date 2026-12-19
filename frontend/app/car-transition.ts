"use client";

import { reducedMotion } from "./effects";

// The list, dialog and detail route live in different layout trees. Capture the
// painted image before navigation, then animate a copy above the changing grid.
function currentImage(selector: string) {
  // During a cross-fade the exiting slide can still be in the DOM.
  const images = document.querySelectorAll<HTMLImageElement>(selector + " .photo img");
  return images[images.length - 1];
}
function snapshot(selector: string) {
  if (reducedMotion()) return;
  const img = currentImage(selector);
  if (!img?.naturalWidth) return;
  const rect = img.getBoundingClientRect();
  if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) return;
  const style = getComputedStyle(img);
  return {
    src: img.currentSrc,
    rect,
    flip: new DOMMatrix(style.transform).a < 0,
    fit: style.objectFit,
  };
}

let photo: ReturnType<typeof snapshot>;
let cancel: (() => void) | undefined;
export function stopFlight() {
  cancel?.();
  photo = undefined;
}
export function captureCar(selector: string) {
  stopFlight();
  photo = snapshot(selector);
}

export function flyCar(selector: string) {
  const source = photo;
  photo = undefined;
  if (!source || reducedMotion()) return;
  const img = currentImage(selector);
  if (!img?.offsetWidth) return;
  // Measure layout coordinates without the temporary transforms Motion uses for
  // reordering cards or sliding the preview into place.
  let x = -window.scrollX,
    y = -window.scrollY;
  for (let node: HTMLElement | null = img; node; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  const centerX = x + img.offsetWidth / 2,
    centerY = y + img.offsetHeight / 2;
  if (centerY < 0 || centerY > innerHeight) return;
  const parent = getComputedStyle(img.parentElement!);
  const zoom =
    Math.abs(new DOMMatrix(getComputedStyle(img).transform).a) *
    new DOMMatrix(parent.transform).a *
    (parseFloat(parent.scale) || 1);
  const width = img.offsetWidth * zoom,
    height = img.offsetHeight * zoom;
  const ghost = new Image();
  ghost.referrerPolicy = "no-referrer";
  ghost.src = source.src;
  ghost.alt = "";
  ghost.setAttribute("aria-hidden", "true");
  ghost.className = "flying-car";
  Object.assign(ghost.style, {
    left: centerX - width / 2 + "px",
    top: centerY - height / 2 + "px",
    width: width + "px",
    height: height + "px",
    objectFit: source.fit,
    scale: source.flip ? "-1 1" : "1",
    borderRadius: source.fit === "cover" ? "12px" : "0",
  });
  document.body.append(ghost);
  const r = source.rect,
    dx = r.x + r.width / 2 - centerX,
    dy = r.y + r.height / 2 - centerY;
  const scale = Math.min(r.width / width, r.height / height);
  const duration = 500;
  const moving = ghost.animate(
    [
      { translate: dx + "px " + dy + "px", transform: "scale(" + scale + ")" },
      { translate: "0 0", transform: "scale(1)" },
    ],
    { duration, easing: "cubic-bezier(.2,.8,.25,1)" },
  );
  const fade = img.animate([{ opacity: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1 }], {
    duration,
  });
  ghost.animate([{ opacity: 1 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }], { duration });
  function dispose() {
    ghost.remove();
    fade.cancel();
    if (cancel === dispose) cancel = undefined;
  }
  moving.onfinish = moving.oncancel = dispose;
  cancel = dispose;
}

type ListState = {
  url: string;
  id: number;
  scroll: number;
  page: number;
  sort: number;
  seats: string;
  budget: number;
  expanded: boolean;
  groups: Record<"brand" | "vehicleType" | "transmission" | "fuel", string[]>;
};

let origin: ListState | undefined;
export function leaveList(state: Omit<ListState, "url" | "scroll">) {
  origin = { ...state, url: location.pathname + location.search, scroll: window.scrollY };
  captureCar(".preview-shot");
}
export function arriveAtDetail(id: number) {
  if (origin?.id !== id) return;
  const frame = requestAnimationFrame(() => flyCar(".hero-art"));
  return () => {
    cancelAnimationFrame(frame);
    if (resumeList()) captureCar(".hero-art");
    else if (location.pathname !== "/xe/" + id) clearReturn();
  };
}
export function goBackToList(id: number) {
  if (origin?.id !== id) return false;
  captureCar(".hero-art");
  window.history.back();
  return true;
}
export function resumeList() {
  if (origin && origin.url === location.pathname + location.search) return origin;
}
export function clearReturn() {
  origin = undefined;
}

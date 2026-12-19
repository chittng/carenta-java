export function backendUrl(path: string) {
  return new URL(path, process.env.CARENTA_BACKEND_URL ?? "http://localhost:8080");
}

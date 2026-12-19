import { NextRequest, NextResponse } from "next/server";
import { upstream } from "../../server";

const allowed: Record<string, RegExp> = {
  GET: /^(cars(\/(mine|\d+(\/(availability|reviews))?))?|owners\/\d+\/reviews|bookings\/(mine|received|\d+(\/payments)?)|images\/[a-f0-9-]{36}|auth\/me|admin\/(users|cars|bookings|payments|reviews))$/,
  POST: /^(auth\/(login|logout|register|change-password)|images|cars|bookings(\/\d+\/(payments|review))?)$/,
  PUT: /^(auth\/me|cars\/\d+|admin\/users\/\d+)$/,
  PATCH:
    /^(cars\/\d+\/visibility|bookings\/\d+\/(status|cancel|start|return|complete)|admin\/(users\/\d+\/(role|lock)|cars\/\d+\/(approve|hide)|bookings\/\d+\/cancel))$/,
  DELETE: /^(cars|admin\/reviews)\/\d+$/,
};

async function proxy(req: NextRequest, ctx: RouteContext<"/api/[...path]">) {
  const path = (await ctx.params).path.join("/");
  const { method } = req;
  if (!allowed[method]?.test(path)) return new Response(null, { status: 404 });
  const headers = new Headers();
  let body: ArrayBuffer | undefined;
  if (method !== "GET") {
    if (
      req.headers.get("origin") !== req.nextUrl.origin &&
      req.headers.get("origin") !== req.nextUrl.protocol + "//" + req.headers.get("host")
    )
      return new Response(null, { status: 403 });
    if (Number(req.headers.get("content-length")) > 6 * 1024 * 1024)
      return new Response(null, { status: 413 });
    const type = req.headers.get("content-type");
    if (type) headers.set("Content-Type", type);
    body = await req.arrayBuffer();
    if (body.byteLength > 6 * 1024 * 1024) return new Response(null, { status: 413 });
  }
  const res = await upstream(path + req.nextUrl.search, { method, headers, body }).catch(
    () => null,
  );
  if (!res) return new Response(null, { status: 502 });
  const response = new NextResponse(res.body, {
    status: res.status,
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
  if (res.ok && path === "auth/login") {
    const cookie = res.headers
      .getSetCookie()
      .find((c) => c.startsWith("JSESSIONID="))
      ?.split(";")[0]
      .slice("JSESSIONID=".length);
    if (!cookie) return new Response(null, { status: 502 });
    response.cookies.set("JSESSIONID", cookie, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:",
    });
  }
  if (res.ok && ["auth/logout", "auth/change-password"].includes(path))
    response.cookies.delete("JSESSIONID");
  return response;
}
export { proxy as GET, proxy as POST, proxy as PUT, proxy as DELETE, proxy as PATCH };

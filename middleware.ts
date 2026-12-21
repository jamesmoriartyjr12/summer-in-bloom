import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const host = req.headers.get("host")?.split(":")[0]?.toLowerCase() ?? "";
  // The apex stays the current public site. The deck lives at /ritrova.
  if ((host === "bloomventures.com" || host === "www.bloomventures.com") && path === "/") {
    return NextResponse.redirect("https://bloomgrowthagency.com");
  }
  if (path.startsWith("/operate/d/") || path === "/operate/sign-in") return NextResponse.next();
  if (!path.startsWith("/operate")) return NextResponse.next();
  if (req.auth) return NextResponse.next();
  const signInUrl = new URL("/operate/sign-in", req.nextUrl.origin);
  return NextResponse.redirect(signInUrl);
});

export const config = {
  // Sign-in and /operate/d/ stay outside Auth.js. A missing AUTH_SECRET must not take down the customer link.
  matcher: ["/", "/operate", "/operate/((?!sign-in|d/).*)"],
};

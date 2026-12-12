import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession, homeForRole, type Role } from "@/lib/session";
import { DEFAULT_LOCALE, LOCALE_COOKIE } from "@/lib/i18n/config";

const PROTECTED: { prefix: string; roles: Role[] }[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/agent", roles: ["AGENT"] },
  { prefix: "/dashboard", roles: ["STUDENT"] },
];

// Only expose English URLs whose page content is fully translated.
const ENGLISH_PATHS = ["/en", "/en/programs", "/en/scholarships"];

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Portals: auth only. They are Persian-only and render per request.
  const rule = PROTECTED.find((r) => under(pathname, r.prefix));
  if (rule) {
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const url = new URL("/login", req.url);
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
    if (!rule.roles.includes(session.role)) {
      return NextResponse.redirect(new URL(homeForRole(session.role), req.url));
    }
    return NextResponse.next();
  }

  // Persian keeps the established clean URL; English has a stable, crawlable /en URL.
  const [, first, ...rest] = pathname.split("/");
  if (first === "fa") {
    const res = NextResponse.redirect(new URL(`/${rest.join("/")}${search}`, req.url));
    res.cookies.set(LOCALE_COOKIE, "fa", { path: "/", maxAge: 31536000, sameSite: "lax" });
    return res;
  }
  if (first === "en") {
    const englishPath = pathname.replace(/\/$/, "") || "/en";
    if (!ENGLISH_PATHS.includes(englishPath)) {
      return NextResponse.redirect(new URL(`/${rest.join("/")}${search}`, req.url));
    }
    const res = NextResponse.next();
    res.cookies.set(LOCALE_COOKIE, "en", { path: "/", maxAge: 31536000, sameSite: "lax" });
    return res;
  }

  // Logged-in users don't need the auth pages.
  if (pathname === "/login" || pathname === "/register") {
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (session) return NextResponse.redirect(new URL(homeForRole(session.role), req.url));
  }

  // Public site: serve the prerendered copy for the visitor's language. The URL in the address bar
  // stays the same; only the internal route changes (app/[locale]/...).
  const cookie = req.cookies.get(LOCALE_COOKIE)?.value;
  // Keep English navigation on its canonical URL even when older links omit the locale.
  if (cookie === "en" && ["/programs", "/scholarships"].includes(pathname)) {
    return NextResponse.redirect(new URL(`/en${pathname}${search}`, req.url));
  }
  const locale = DEFAULT_LOCALE;
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except API routes, Next internals and files (anything with an extension, e.g. sitemap.xml,
  // icon.png, sw.js) and the generated Open Graph image.
  matcher: ["/((?!api|_next|opengraph-image|.*\\..*).*)"],
};

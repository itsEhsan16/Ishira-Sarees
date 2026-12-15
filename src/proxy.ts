import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const SESSION_COOKIE = "ishira_session";
// Account pages anyone can open
const open = ["/account/login", "/account/register", "/account/forgot-password", "/account/reset-password", "/account/wishlist"];
const supabaseOn = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/**
 * Two jobs:
 * 1. With Supabase, refresh the sign-in on every page and save the new cookies
 *    (Server Components can't write cookies, so this is the only place it sticks).
 * 2. A quick first check: no session on a private page means sign in.
 * The real checks (is the session valid, is this an admin) run on the server
 * in src/lib/auth.ts.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  let res = NextResponse.next({ request: req });
  let signedIn = req.cookies.has(SESSION_COOKIE);

  if (supabaseOn) {
    const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await sb.auth.getUser();
    signedIn = !!data.user;
  }

  const isPrivate = pathname.startsWith("/admin") || (pathname.startsWith("/account") && !open.some((p) => pathname === p || pathname.startsWith(`${p}/`)));
  if (!isPrivate || signedIn) return res;
  if (pathname.startsWith("/admin")) return new NextResponse("Not found", { status: 404 });
  const url = req.nextUrl.clone();
  url.pathname = "/account/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // every page (for the Supabase refresh), but not static files, images or the Stripe webhook
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/webhooks|api/uploads|images/|icons/|.*\\.(?:png|jpg|jpeg|svg|webp|avif|ico|woff2?)$).*)"],
};

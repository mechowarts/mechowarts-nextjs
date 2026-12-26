import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { guestMode, openToGuests } from "@/lib/guest-rules";

// The guest copy has no Clerk keys, and most of the dashboard is closed there.
function guestProxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/dashboard") && !openToGuests(pathname))
    return NextResponse.redirect(new URL("/dashboard", request.url));
  if (pathname.startsWith("/api"))
    return NextResponse.json({ error: "Not for guests" }, { status: 404 });
  return NextResponse.next();
}

export default guestMode() ? guestProxy : clerkMiddleware();

export const config = {
  matcher: [
    // The open cover maker has no sign in, so it skips Clerk's first redirect.
    "/((?!_next|cover$|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};

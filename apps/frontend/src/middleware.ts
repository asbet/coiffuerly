import { NextRequest, NextResponse } from "next/server";

const locales = ["en", "tr"];

export function middleware(req: NextRequest) {
    const pathname = req.nextUrl.pathname;

    const hasLocale = locales.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    );

    if (!hasLocale) {
        return NextResponse.redirect(new URL(`/en${pathname}`, req.url));
    }
}

export const config = {
    matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)",
};

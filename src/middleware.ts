import { NextRequest, NextResponse } from "next/server";

/**
 * Middleware — chặn các route /admin/* yêu cầu phải đăng nhập admin.
 * Trang /admin/login được phép truy cập không cần auth.
 *
 * Lưu ý: middleware chạy ở Edge runtime, KHÔNG dùng được crypto của Node.
 * Ở đây chỉ check sự tồn tại cookie — chi tiết verify chữ ký được làm ở Node runtime
 * (mỗi page server component / API route gọi `isAdminAuthenticated()`).
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Chỉ check các route /admin (trừ /admin/login)
  if (!pathname.startsWith("/admin")) return NextResponse.next();
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/login")) {
    return NextResponse.next();
  }

  const hasCookie = req.cookies.has("vihealth_admin");
  if (!hasCookie) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};

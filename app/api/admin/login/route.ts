import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  SESSION_SECONDS,
  createSessionToken,
  isAdminConfigured,
  verifyCredentials,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    console.error("Admin login is closed: set ADMIN_PASSWORD (12+ chars) and ADMIN_SESSION_SECRET (32+ chars).");
    return NextResponse.json(
      { success: false, message: "Đăng nhập quản trị chưa được cấu hình trên máy chủ." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  if (!verifyCredentials(body?.username, body?.password)) {
    return NextResponse.json(
      { success: false, message: "Tài khoản hoặc mật khẩu không đúng." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ success: true, message: "Đăng nhập thành công!" });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return response;
}

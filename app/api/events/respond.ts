import { NextResponse } from "next/server";
import { NoDatabaseError } from "@/lib/events";

export const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

export const unauthorized = () => fail("Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.", 401);

export const notFound = () => fail("Sự kiện này không còn tồn tại. Tải lại trang để cập nhật danh sách.", 404);

export function failFrom(error: unknown) {
  if (error instanceof NoDatabaseError) return fail("Máy chủ này chưa kết nối cơ sở dữ liệu.", 503);
  if (/UNIQUE constraint failed/i.test(String(error))) {
    return fail("Đã có sự kiện dùng đường dẫn này. Đổi sang đường dẫn khác.", 409);
  }
  console.error("Events API error:", error);
  return fail("Máy chủ gặp lỗi khi xử lý sự kiện. Thử lại sau ít phút.", 500);
}

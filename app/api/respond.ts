import { NextResponse } from "next/server";
import { NoDatabaseError } from "@/lib/database";

export const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

export const unauthorized = () => fail("Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.", 401);

/** `noun` is what the route manages, in lower case: "sự kiện", "bài viết". */
export const notFound = (noun: string) =>
  fail(`Không tìm thấy ${noun} này. Tải lại trang để cập nhật danh sách.`, 404);

export function failFrom(error: unknown, noun: string) {
  if (error instanceof NoDatabaseError) return fail("Máy chủ này chưa kết nối cơ sở dữ liệu.", 503);
  if (/UNIQUE constraint failed/i.test(String(error))) {
    return fail(`Đã có ${noun} dùng đường dẫn này. Đổi sang đường dẫn khác.`, 409);
  }
  console.error(`API error (${noun}):`, error);
  return fail(`Máy chủ gặp lỗi khi xử lý ${noun}. Thử lại sau ít phút.`, 500);
}

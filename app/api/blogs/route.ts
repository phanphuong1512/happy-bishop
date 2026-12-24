import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isAuthorized } from "@/lib/admin-auth";
import { listPosts } from "@/lib/blogs";

let localDevBlogs: any[] = [];

export function getLocalDevBlogs() {
  return localDevBlogs;
}

export function setLocalDevBlogs(blogs: any[]) {
  localDevBlogs = blogs;
}

async function getD1Database() {
  try {
    const { env } = await getCloudflareContext();
    const db = (env as any)?.DB;
    if (db) {
      return db;
    }
  } catch (e) {
    // Running in local Next.js dev server without wrangler proxy
  }
  return null;
}

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listPosts() });
  } catch (error) {
    console.error("Listing articles failed:", error);
    return NextResponse.json({ success: false, message: "Chưa tải được bài viết." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ success: false, message: "Bạn chưa đăng nhập hoặc hết phiên làm việc!" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, slug, date, summary, coverImage, content, recapLinkText, recapLinkTargetSlug } = body;

    if (!title || !slug || !summary || !coverImage || !content) {
      return NextResponse.json({ success: false, message: "Vui lòng nhập đầy đủ các trường bắt buộc (*)" }, { status: 400 });
    }

    const db = await getD1Database();
    const currentDate = date || new Date().toLocaleDateString("vi-VN");
    const jsonContent = Array.isArray(content) ? JSON.stringify(content) : JSON.stringify([content]);

    if (db) {
      await db.prepare(
        `INSERT INTO blogs (slug, title, date, summary, cover_image, content, recap_link_text, recap_link_target_slug)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          slug,
          title,
          currentDate,
          summary,
          coverImage,
          jsonContent,
          recapLinkText || "",
          recapLinkTargetSlug || ""
        )
        .run();

      return NextResponse.json({ success: true, message: "Đã thêm bài viết mới vào Cloudflare D1 Database!" });
    }

    // Proxy POST to live production Cloudflare D1 Database if running on localhost:3000
    try {
      const prodRes = await fetch("https://happybishops.com/api/blogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: request.headers.get("cookie") ?? "",
        },
        body: JSON.stringify(body),
      });
      const prodData = await prodRes.json();
      if (prodRes.ok && prodData.success) {
        return NextResponse.json({ success: true, message: "🟢 Đã thêm bài viết mới trực tiếp vào Cloudflare D1 Database!" });
      }
    } catch (e) {
      console.error("Local proxy POST error:", e);
    }

    const newId = localDevBlogs.length > 0 ? Math.max(...localDevBlogs.map(b => Number(b.id) || 0)) + 1 : 1;
    const newPost = {
      id: newId,
      slug,
      title,
      date: currentDate,
      summary,
      coverImage,
      content: Array.isArray(content) ? content : [content],
      recapLink: recapLinkText ? { text: recapLinkText, targetSlug: recapLinkTargetSlug } : undefined,
    };

    localDevBlogs.unshift(newPost);

    return NextResponse.json({ success: true, message: "Đã tạo bài viết mới!", data: newPost });
  } catch (error: any) {
    console.error("D1 Insert Error:", error);
    return NextResponse.json({ success: false, message: error.message || "Lỗi khi thêm bài viết!" }, { status: 500 });
  }
}

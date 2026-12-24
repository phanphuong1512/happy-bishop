import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isAuthorized } from "@/lib/admin-auth";
import { getPost } from "@/lib/blogs";
import { getLocalDevBlogs, setLocalDevBlogs } from "../route";

async function getD1Database() {
  try {
    const { env } = await getCloudflareContext();
    const db = (env as any)?.DB;
    if (db) {
      return db;
    }
  } catch (e) {
    // Local dev mode
  }
  return null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const post = await getPost(id);
    if (!post) {
      return NextResponse.json({ success: false, message: "Không tìm thấy bài viết" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: {
        ...post,
        recapLinkText: post.recapLink?.text ?? "",
        recapLinkTargetSlug: post.recapLink?.targetSlug ?? "",
      },
    });
  } catch (error) {
    console.error("Loading an article failed:", error);
    return NextResponse.json({ success: false, message: "Chưa tải được bài viết." }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = await getD1Database();

  try {
    const body = await request.json();
    const { title, slug, date, summary, coverImage, content, recapLinkText, recapLinkTargetSlug } = body;

    const jsonContent = Array.isArray(content) ? JSON.stringify(content) : JSON.stringify([content]);

    if (db) {
      await db.prepare(
        `UPDATE blogs
         SET title = ?, slug = ?, date = ?, summary = ?, cover_image = ?, content = ?, recap_link_text = ?, recap_link_target_slug = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? OR slug = ?`
      )
        .bind(
          title,
          slug,
          date,
          summary,
          coverImage,
          jsonContent,
          recapLinkText || "",
          recapLinkTargetSlug || "",
          id,
          id
        )
        .run();

      return NextResponse.json({ success: true, message: "Đã cập nhật bài viết trong Cloudflare D1 Database!" });
    }

    // Proxy PUT to live production D1 Database if running on localhost:3000
    try {
      const prodRes = await fetch(`https://happybishops.com/api/blogs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: request.headers.get("cookie") ?? "",
        },
        body: JSON.stringify(body),
      });
      const prodData = await prodRes.json();
      if (prodRes.ok && prodData.success) {
        return NextResponse.json({ success: true, message: "🟢 Đã cập nhật bài viết trực tiếp trên Cloudflare D1 Database!" });
      }
    } catch (e) {
      console.error("Local proxy PUT error:", e);
    }

    const localBlogs = getLocalDevBlogs();
    const index = localBlogs.findIndex((b) => String(b.id) === id || b.slug === id);
    if (index !== -1) {
      localBlogs[index] = {
        ...localBlogs[index],
        title,
        slug,
        date,
        summary,
        coverImage,
        content: Array.isArray(content) ? content : [content],
        recapLink: recapLinkText ? { text: recapLinkText, targetSlug: recapLinkTargetSlug } : undefined,
      };
      setLocalDevBlogs(localBlogs);
    }

    return NextResponse.json({ success: true, message: "Đã cập nhật bài viết (Local Dev)!" });
  } catch (error: any) {
    console.error("D1 Update Error:", error);
    return NextResponse.json({ success: false, message: error.message || "Lỗi khi cập nhật!" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = await getD1Database();

  try {
    if (db) {
      await db.prepare("DELETE FROM blogs WHERE id = ? OR slug = ?").bind(id, id).run();
      return NextResponse.json({ success: true, message: "Đã xóa bài viết khỏi Cloudflare D1 Database!" });
    }

    // Proxy DELETE to live production D1 Database if running on localhost:3000
    try {
      const prodRes = await fetch(`https://happybishops.com/api/blogs/${id}`, {
        method: "DELETE",
        headers: {
          Cookie: request.headers.get("cookie") ?? "",
        },
      });
      const prodData = await prodRes.json();
      if (prodRes.ok && prodData.success) {
        return NextResponse.json({ success: true, message: "🟢 Đã xóa bài viết trực tiếp khỏi Cloudflare D1 Database!" });
      }
    } catch (e) {
      console.error("Local proxy DELETE error:", e);
    }

    const localBlogs = getLocalDevBlogs();
    const filtered = localBlogs.filter((b) => String(b.id) !== id && b.slug !== id);
    setLocalDevBlogs(filtered);

    return NextResponse.json({ success: true, message: "Đã xóa bài viết (Local Dev)!" });
  } catch (error: any) {
    console.error("D1 Delete Error:", error);
    return NextResponse.json({ success: false, message: error.message || "Lỗi khi xóa!" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { fail, failFrom, unauthorized } from "@/app/api/respond";
import { isAuthorized } from "@/lib/admin-auth";
import { createPost, listPosts, parsePost } from "@/lib/blogs";

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listPosts() });
  } catch (error) {
    return failFrom(error, "bài viết");
  }
}

export async function POST(request: Request) {
  if (!(await isAuthorized())) return unauthorized();
  const post = parsePost(await request.json().catch(() => null));
  if (typeof post === "string") return fail(post, 400);
  try {
    await createPost(post);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return failFrom(error, "bài viết");
  }
}

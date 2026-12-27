import { NextResponse } from "next/server";
import { fail, failFrom, notFound, unauthorized } from "@/app/api/respond";
import { isAuthorized } from "@/lib/admin-auth";
import { deletePost, getPost, parsePost, updatePost } from "@/lib/blogs";

type Context = { params: Promise<{ id: string }> };

/** Reading also accepts a slug; changes only go by id. */
export async function GET(_request: Request, { params }: Context) {
  try {
    const post = await getPost((await params).id);
    return post ? NextResponse.json({ success: true, data: post }) : notFound("bài viết");
  } catch (error) {
    return failFrom(error, "bài viết");
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!(await isAuthorized())) return unauthorized();
  const post = parsePost(await request.json().catch(() => null));
  if (typeof post === "string") return fail(post, 400);
  try {
    const found = await updatePost(Number((await params).id), post);
    return found ? NextResponse.json({ success: true }) : notFound("bài viết");
  } catch (error) {
    return failFrom(error, "bài viết");
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAuthorized())) return unauthorized();
  try {
    const found = await deletePost(Number((await params).id));
    return found ? NextResponse.json({ success: true }) : notFound("bài viết");
  } catch (error) {
    return failFrom(error, "bài viết");
  }
}

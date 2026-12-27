import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/admin-auth";
import { deleteEvent, parseEvent, updateEvent } from "@/lib/events";
import { fail, failFrom, notFound, unauthorized } from "@/app/api/respond";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  if (!(await isAuthorized())) return unauthorized();
  const event = parseEvent(await request.json().catch(() => null));
  if (typeof event === "string") return fail(event, 400);
  try {
    const found = await updateEvent(Number((await params).id), event);
    return found ? NextResponse.json({ success: true }) : notFound("sự kiện");
  } catch (error) {
    return failFrom(error, "sự kiện");
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAuthorized())) return unauthorized();
  try {
    const found = await deleteEvent(Number((await params).id));
    return found ? NextResponse.json({ success: true }) : notFound("sự kiện");
  } catch (error) {
    return failFrom(error, "sự kiện");
  }
}

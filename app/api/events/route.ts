import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/admin-auth";
import { createEvent, listEvents, parseEvent } from "@/lib/events";
import { fail, failFrom, unauthorized } from "@/app/api/respond";

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listEvents() });
  } catch (error) {
    return failFrom(error, "sự kiện");
  }
}

export async function POST(request: Request) {
  if (!(await isAuthorized())) return unauthorized();
  const event = parseEvent(await request.json().catch(() => null));
  if (typeof event === "string") return fail(event, 400);
  try {
    await createEvent(event);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return failFrom(error, "sự kiện");
  }
}

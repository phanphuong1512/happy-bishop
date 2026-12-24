import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAuthorized();
  return NextResponse.json({ authenticated }, { status: authenticated ? 200 : 401 });
}

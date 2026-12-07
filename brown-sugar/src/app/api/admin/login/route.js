import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, checkPassword, createSessionToken, sessionCookieOptions } from "@/lib/admin-auth";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));

  let valid = false;
  try {
    valid = checkPassword(body?.password);
  } catch (error) {
    console.error("[api/admin/login]", error.message);
    return NextResponse.json({ ok: false, message: "الإعدادات ناقصة في .env.local" }, { status: 500 });
  }

  if (!valid) {
    // Small delay: slows down password guessing
    await new Promise((resolve) => setTimeout(resolve, 800));
    return NextResponse.json({ ok: false, message: "كلمة السر غالطة" }, { status: 401 });
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, createSessionToken(), sessionCookieOptions);
  return NextResponse.json({ ok: true });
}
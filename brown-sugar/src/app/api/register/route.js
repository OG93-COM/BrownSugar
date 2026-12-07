import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Participant from "@/models/Participant";
import { MESSAGES, validateRegistration } from "@/lib/registration";

export async function POST(request) {
  // 1. Read the JSON body
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: MESSAGES.serverError }, { status: 400 });
  }

  // 2. Anti-bot: the hidden "website" field is filled -> pretend it worked, save nothing
  if (body?.website) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  // 3. Same validation as the form (never trust the browser)
  const result = validateRegistration(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, errors: result.errors }, { status: 422 });
  }

  // 4. Save in MongoDB
  try {
    await connectDB();
    await Participant.create(result.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    // Duplicate phone number (unique index)
    if (error?.code === 11000) {
      return NextResponse.json({ ok: false, errors: { phone: MESSAGES.phoneTaken } }, { status: 409 });
    }
    console.error("[api/register]", error);
    return NextResponse.json({ ok: false, message: MESSAGES.serverError }, { status: 500 });
  }
}
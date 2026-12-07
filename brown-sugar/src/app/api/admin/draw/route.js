import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { connectDB } from "@/lib/db";
import { toWinnerDTO } from "@/lib/admin-data";
import { getEligible } from "@/lib/draw";
import { isValidIsoDate } from "@/lib/registration";
import Participant from "@/models/Participant";
import Winner, { CAMPAIGN } from "@/models/Winner";

const unauthorized = () =>
  NextResponse.json({ ok: false, message: "الجلسة وفات، ادخل من جديد" }, { status: 401 });

// POST: draw the winner (the server picks, never the browser)
export async function POST(request) {
  if (!(await isAdmin())) return unauthorized();

  const body = await request.json().catch(() => ({}));
  const openingDate = body?.openingDate;
  if (!isValidIsoDate(openingDate)) {
    return NextResponse.json({ ok: false, message: "اختار نهار الافتتاح" }, { status: 422 });
  }

  try {
    await connectDB();

    // Already a winner -> refuse (no accidental second draw)
    const existing = await Winner.findOne({ campaign: CAMPAIGN }).lean();
    if (existing) {
      return NextResponse.json(
        { ok: false, message: "الرابح تختار قبل", winner: toWinnerDTO(existing) },
        { status: 409 }
      );
    }

    const participants = await Participant.find({}, { fullName: 1, phone: 1, guessDate: 1 })
      .sort({ createdAt: 1 })
      .lean();
    const { eligible, distance } = getEligible(participants, openingDate);
    if (eligible.length === 0) {
      return NextResponse.json({ ok: false, message: "ما فما حتى مشارك" }, { status: 422 });
    }

    // Cryptographically secure random pick
    const chosen = eligible[randomInt(eligible.length)];

    const winner = await Winner.create({
      campaign: CAMPAIGN,
      participant: chosen._id,
      fullName: chosen.fullName,
      phone: chosen.phone,
      guessDate: chosen.guessDate,
      openingDate,
      distance,
      eligibleCount: eligible.length,
    });

    return NextResponse.json(
      {
        ok: true,
        winner: toWinnerDTO(winner),
        // exact list used for the draw, so the wheel shows the same names
        eligible: eligible.map((p) => ({ id: String(p._id), fullName: p.fullName })),
      },
      { status: 201 }
    );
  } catch (error) {
    // Two draws at the same time: the unique index keeps only one
    if (error?.code === 11000) {
      const existing = await Winner.findOne({ campaign: CAMPAIGN }).lean();
      return NextResponse.json(
        { ok: false, message: "الرابح تختار قبل", winner: toWinnerDTO(existing) },
        { status: 409 }
      );
    }
    console.error("[api/admin/draw]", error);
    return NextResponse.json({ ok: false, message: "صار مشكل في السيرفر" }, { status: 500 });
  }
}

// DELETE: cancel the result (to draw again, e.g. winner unreachable)
export async function DELETE() {
  if (!(await isAdmin())) return unauthorized();

  try {
    await connectDB();
    await Winner.deleteOne({ campaign: CAMPAIGN });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/draw]", error);
    return NextResponse.json({ ok: false, message: "صار مشكل في السيرفر" }, { status: 500 });
  }
}
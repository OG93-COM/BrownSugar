import { Suspense } from "react";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminLogin from "@/components/admin/AdminLogin";
import { isAdmin } from "@/lib/admin-auth";
import { toParticipantDTO, toWinnerDTO } from "@/lib/admin-data";
import { connectDB } from "@/lib/db";
import Participant from "@/models/Participant";
import Winner, { CAMPAIGN } from "@/models/Winner";
import "./admin.css";

// Hidden page: not linked anywhere and not indexed by Google.
export const metadata = {
  title: "Admin · Brown Sugar",
  robots: { index: false, follow: false },
};

// The page reads the session cookie on every request.
export const instant = false;

export default function AdminPage() {
  return (
    <div className="admin">
      <Suspense fallback={<p className="admin__status">قاعد نحمّل…</p>}>
        <AdminGate />
      </Suspense>
    </div>
  );
}

async function AdminGate() {
  // 1. Not logged in -> login form only (no data is sent to the browser)
  if (!(await isAdmin())) return <AdminLogin />;

  // 2. Logged in -> load participants + winner on the server
  let data = null;
  try {
    await connectDB();
    const [participants, winner] = await Promise.all([
      Participant.find().sort({ createdAt: -1 }).lean(),
      Winner.findOne({ campaign: CAMPAIGN }).lean(),
    ]);
    data = { participants: participants.map(toParticipantDTO), winner: toWinnerDTO(winner) };
  } catch (error) {
    console.error("[bs-admin]", error);
  }

  if (!data) {
    return <p className="admin__status admin__status--error">ما نجمناش نتصلو بقاعدة البيانات (MONGODB_URI).</p>;
  }

  return <AdminDashboard participants={data.participants} initialWinner={data.winner} />;
}
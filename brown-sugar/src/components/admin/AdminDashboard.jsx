"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import LotteryWheel from "./LotteryWheel";
import { getEligible } from "@/lib/draw";
import { formatGuessDate, formatPhone } from "@/lib/registration";

const SPIN_MS = 6500;

// Rotation that puts slice `index` (out of `count`) under the top pointer
function rotationFor(index, count, current = 0, extraTurns = 0, jitter = 0) {
  const seg = 360 / count;
  const target = count === 1 ? 0 : (index + 0.5) * seg + jitter * seg;
  const delta = (((360 - target - (current % 360)) % 360) + 360) % 360;
  return current + extraTurns * 360 + delta;
}

function initialRotation(participants, winner) {
  if (!winner) return 0;
  const { eligible } = getEligible(participants, winner.openingDate);
  const index = eligible.findIndex((p) => p.id === winner.participantId);
  return index < 0 ? 0 : rotationFor(index, eligible.length);
}

export default function AdminDashboard({ participants, initialWinner }) {
  const router = useRouter();
  const timerRef = useRef(null);

  const [winner, setWinner] = useState(initialWinner);
  const [openingDate, setOpeningDate] = useState(initialWinner?.openingDate ?? "");
  const [drawList, setDrawList] = useState(null); // exact list returned by the server
  const [rotation, setRotation] = useState(() => initialRotation(participants, initialWinner));
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");

  const { eligible, distance } = useMemo(
    () => getEligible(participants, openingDate),
    [participants, openingDate]
  );
  const eligibleIds = useMemo(() => new Set(eligible.map((p) => p.id)), [eligible]);
  const wheelItems = drawList ?? eligible.map((p) => ({ id: p.id, fullName: p.fullName }));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    const digits = q.replace(/\D/g, "");
    return participants.filter(
      (p) => p.fullName.toLowerCase().includes(q) || (digits && p.phone.includes(digits))
    );
  }, [participants, query]);

  const canSpin = !spinning && !winner && Boolean(openingDate) && eligible.length > 0;

  async function handleSpin() {
    if (!canSpin) return;
    setSpinning(true);
    setMessage("");

    const response = await fetch("/api/admin/draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ openingDate }),
    }).catch(() => null);
    const data = (await response?.json().catch(() => ({}))) ?? {};

    if (!response?.ok) {
      setSpinning(false);
      if (response?.status === 401) return router.refresh();
      if (data.winner) setWinner(data.winner);
      setMessage(data.message || "صار مشكل، عاود جرّب");
      return;
    }

    // The server chose the winner: the wheel only animates to that name.
    const items = data.eligible;
    const index = items.findIndex((item) => item.id === data.winner.participantId);
    const jitter = (Math.random() - 0.5) * 0.6; // not always the exact centre of the slice
    setDrawList(items);
    setRotation((current) => rotationFor(index, items.length, current, 6, jitter));

    timerRef.current = setTimeout(() => {
      setWinner(data.winner);
      setSpinning(false);
    }, SPIN_MS + 200);
  }

  async function handleReset() {
    const sure = window.confirm("متأكد؟ النتيجة باش تتفسخ وتنجم تعاود السحب.");
    if (!sure) return;

    const response = await fetch("/api/admin/draw", { method: "DELETE" }).catch(() => null);
    if (response?.status === 401) return router.refresh();
    if (!response?.ok) {
      setMessage("ما نجمناش نفسخو النتيجة");
      return;
    }
    setWinner(null);
    setDrawList(null);
    setMessage("");
  }

  async function handleLogout() {
    clearTimeout(timerRef.current);
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.refresh();
  }

  let hint = "اختار نهار الافتتاح الحقيقي باش يبانو المؤهّلين.";
  if (participants.length === 0) hint = "ما فما حتى مشارك للتوّا.";
  else if (openingDate && distance === 0) hint = `${eligible.length} مشارك خمّنو النهار الصحيح.`;
  else if (openingDate) hint = `حتى حد ما صاب النهار. الأقرب: ${eligible.length} مشارك (فرق ${distance} يوم).`;

  return (
    <div className="dash">
      <header className="dash__top">
        <div className="dash__brand">
          <Image src="/media/logo-brown-sugar-gold.png" alt="Brown Sugar" width={1341} height={579} />
          <h1>لوحة التحكم · بومهل</h1>
        </div>
        <div className="dash__actions">
          <button type="button" className="btn-ghost" onClick={() => router.refresh()} disabled={spinning}>
            تحديث
          </button>
          <button type="button" className="btn-ghost" onClick={handleLogout}>
            خروج
          </button>
        </div>
      </header>

      <section className="stats">
        <div className="stat">
          <span className="stat__value">{participants.length}</span>
          <span className="stat__label">مشارك</span>
        </div>
        <div className="stat">
          <span className="stat__value">{openingDate ? eligible.length : "—"}</span>
          <span className="stat__label">مؤهّل للسحب</span>
        </div>
        <div className="stat">
          <span className="stat__value">{winner ? "✓" : "—"}</span>
          <span className="stat__label">الرابح</span>
        </div>
      </section>

      <div className="dash__grid">
        <div className="dash__col">
          {winner && !spinning && (
            <section className="winner" aria-live="polite">
              <p className="winner__label">الرابح</p>
              <p className="winner__name">{winner.fullName}</p>
              <a className="winner__phone" href={`tel:+216${winner.phone}`} dir="ltr">
                +216 {formatPhone(winner.phone)}
              </a>
              <ul className="winner__meta">
                <li>
                  تخمينو: <strong>{formatGuessDate(winner.guessDate)}</strong>
                </li>
                <li>
                  الافتتاح: <strong>{formatGuessDate(winner.openingDate)}</strong>
                </li>
                <li>{winner.distance === 0 ? "تخمين صحيح 100%" : `فرق ${winner.distance} يوم`}</li>
                <li>
                  تختار من {winner.eligibleCount} مؤهّل · <bdi>{winner.drawnAt}</bdi>
                </li>
              </ul>
              <button type="button" className="btn-danger" onClick={handleReset}>
                فسخ النتيجة وإعادة السحب
              </button>
            </section>
          )}

          <section className="card draw">
            <h2 className="card__title">القرعة</h2>

            <label className="draw__label" htmlFor="openingDate">
              نهار الافتتاح الحقيقي
            </label>
            <input
              id="openingDate"
              type="date"
              className="draw__date"
              value={openingDate}
              onChange={(e) => setOpeningDate(e.target.value)}
              disabled={spinning || Boolean(winner)}
            />
            <p className="draw__hint">{hint}</p>

            <LotteryWheel
              items={wheelItems}
              rotation={rotation}
              spinning={spinning}
              winnerId={winner?.participantId}
              duration={SPIN_MS}
            />

            <button type="button" className="cta draw__button" onClick={handleSpin} disabled={!canSpin}>
              {spinning ? "الروليت تدور…" : winner ? "الرابح تختار" : "دوّر الروليت"}
            </button>
            {message && (
              <p className="form-alert" role="alert">
                {message}
              </p>
            )}
          </section>
        </div>

        <section className="card list">
          <div className="list__head">
            <h2 className="card__title">المشاركين ({filtered.length})</h2>
            <input
              type="search"
              className="list__search"
              placeholder="لوّج بالاسم ولا النومرو"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {filtered.length === 0 ? (
            <p className="list__empty">ما فما حتى نتيجة.</p>
          ) : (
            <ul className="list__items">
              {filtered.map((p) => {
                const isWinner = winner?.participantId === p.id;
                const isEligible = Boolean(openingDate) && eligibleIds.has(p.id);
                return (
                  <li key={p.id} className={`person${isWinner ? " person--winner" : ""}`}>
                    <div className="person__main">
                      <span className="person__name">{p.fullName}</span>
                      {isWinner && <span className="badge badge--gold">الرابح</span>}
                      {!isWinner && isEligible && <span className="badge">مؤهّل</span>}
                    </div>
                    <a className="person__phone" href={`tel:+216${p.phone}`} dir="ltr">
                      {formatPhone(p.phone)}
                    </a>
                    <span className="person__guess">{formatGuessDate(p.guessDate)}</span>
                    <bdi className="person__date">{p.createdAt}</bdi>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
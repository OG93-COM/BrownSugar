"use client";

import { useEffect, useRef } from "react";
import BrushTitle from "./BrushTitle";
import CelebrationCanvas from "./CelebrationCanvas";
import { CheckIcon, GiftIcon, PinIcon } from "./Icons";
import { formatGuessDate } from "@/lib/registration";

// Little twinkling stars around "مبروك!" (position in %, delay in s)
const TWINKLES = [
  { x: 4, y: 18, d: 1.3, s: 1 },
  { x: 92, y: 8, d: 1.6, s: 1.3 },
  { x: 14, y: 82, d: 2.1, s: 0.8 },
  { x: 86, y: 78, d: 1.9, s: 1 },
  { x: -4, y: 52, d: 2.5, s: 0.7 },
  { x: 102, y: 46, d: 2.8, s: 0.9 },
];

export default function SuccessScreen({ registration }) {
  const titleRef = useRef(null);
  const checkRef = useRef(null);

  // Move focus to the title (screen readers announce the success).
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <section className="success fade-in" aria-labelledby="success-title">
      <CelebrationCanvas originRef={checkRef} />

      <div className="success__hero" aria-hidden="true">
        <span className="success__rays" />
        <span className="success__ring" style={{ "--i": 0 }} />
        <span className="success__ring" style={{ "--i": 1 }} />
        <span className="success__ring" style={{ "--i": 2 }} />
        <div className="success__check" ref={checkRef}>
          <CheckIcon />
        </div>
      </div>

      <h2 className="success__title" id="success-title" ref={titleRef} tabIndex={-1}>
        <span className="success__title-text">مبروك!</span>
        {TWINKLES.map((t, i) => (
          <span
            key={i}
            className="twinkle"
            aria-hidden="true"
            style={{ "--x": `${t.x}%`, "--y": `${t.y}%`, "--d": `${t.d}s`, "--s": t.s }}
          />
        ))}
      </h2>

      <div className="success__brush">
        <BrushTitle as="p" size="md">
          مشاركتك تسجّلت
        </BrushTitle>
      </div>

      <p className="success__guess">
        تخمينك: <strong>{formatGuessDate(registration.guessDate)}</strong>
      </p>

      <p className="success__lead">حضّر شكون باش تجيبو معاك…</p>

      <div className="prize">
        <span className="prize__shine" aria-hidden="true" />
        <GiftIcon className="prize__gift" />
        <span className="prize__spark" style={{ "--i": 0 }} aria-hidden="true" />
        <span className="prize__spark" style={{ "--i": 1 }} aria-hidden="true" />
        <span className="prize__spark" style={{ "--i": 2 }} aria-hidden="true" />
        <p className="prize__text">
          يمكن العشاء الجاي يكون <span className="prize__highlight">على حسابنا!</span>
        </p>
      </div>

      <footer className="signoff">
        <p className="signoff__brand" dir="ltr">
          <span className="signoff__line" />
          BROWN SUGAR
          <span className="signoff__line" />
        </p>
        <p className="signoff__text">
          <PinIcon width={17} height={17} />
          بومهل، نتلاقاو على قريب!
        </p>
      </footer>
    </section>
  );
}
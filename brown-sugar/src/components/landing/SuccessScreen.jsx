"use client";

import { useEffect, useRef } from "react";
import BrushTitle from "./BrushTitle";
import { CheckIcon, GiftIcon, PinIcon } from "./Icons";
import { formatGuessDate } from "@/lib/registration";

const CONFETTI = Array.from({ length: 12 }, (_, i) => i);

export default function SuccessScreen({ registration, onReset }) {
  const titleRef = useRef(null);

  // Move focus to the title (screen readers announce the success).
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <section className="success fade-in" aria-labelledby="success-title">
      <div className="confetti" aria-hidden="true">
        {CONFETTI.map((i) => (
          <span key={i} className="confetti__piece" style={{ "--i": i }} />
        ))}
      </div>

      <div className="success__check" aria-hidden="true">
        <CheckIcon />
      </div>

      <h2 className="success__title" id="success-title" ref={titleRef} tabIndex={-1}>
        مبروك!
      </h2>

      <BrushTitle as="p" size="md">
        مشاركتك تسجّلت
      </BrushTitle>

      <p className="success__guess">
        تخمينك: <strong>{formatGuessDate(registration.guessDate)}</strong>
      </p>

      <p className="success__lead">حضّر شكون باش تجيبو معاك…</p>

      <div className="prize">
        <GiftIcon className="prize__gift" />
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
        <button type="button" className="link-button" onClick={onReset}>
          تسجيل شخص آخر
        </button>
      </footer>
    </section>
  );
}
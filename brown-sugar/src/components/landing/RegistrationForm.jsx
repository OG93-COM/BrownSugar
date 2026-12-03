"use client";

import { useEffect, useRef, useState } from "react";
import BrushTitle from "./BrushTitle";
import { AlertIcon, ArrowIcon, CalendarIcon, ChevronDownIcon, PhoneIcon, UserIcon } from "./Icons";
import {
  formatGuessDate,
  formatPhone,
  getGuessDateRange,
  normalizePhone,
  validateRegistration,
} from "@/lib/registration";
import { registerParticipant } from "@/lib/registration-client";

const EMPTY = { fullName: "", phone: "", guessDate: "", website: "" };
const FIELD_ORDER = ["fullName", "phone", "guessDate"];

export default function RegistrationForm({ onSuccess }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [serverMessage, setServerMessage] = useState("");

  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const dateRef = useRef(null);

  // min/max set on the client only (the user's date), avoiding a hydration mismatch.
  useEffect(() => {
    const { min, max } = getGuessDateRange();
    if (dateRef.current) {
      dateRef.current.min = min;
      dateRef.current.max = max;
    }
  }, []);

  function update(name, value) {
    const next = { ...values, [name]: value };
    setValues(next);
    if (submitted) {
      const result = validateRegistration(next);
      setErrors(result.ok ? {} : result.errors);
    }
  }

  function handlePhoneChange(event) {
    const digits = normalizePhone(event.target.value).slice(0, 8);
    update("phone", formatPhone(digits));
  }

  function openDatePicker() {
    try {
      dateRef.current?.showPicker?.();
    } catch {
      /* not supported: native tap still works */
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "loading") return;

    setSubmitted(true);
    setServerMessage("");

    const result = validateRegistration(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = FIELD_ORDER.find((name) => result.errors[name]);
      const fieldRefs = { fullName: nameRef, phone: phoneRef, guessDate: dateRef };
      fieldRefs[first]?.current?.focus();
      return;
    }

    setErrors({});
    setStatus("loading");
    try {
      const response = await registerParticipant({ ...result.data, website: values.website });
      if (!response.ok) {
        if (response.errors) setErrors(response.errors);
        setServerMessage(response.message || "");
        setStatus("error");
        return;
      }
      onSuccess(result.data);
    } catch {
      setServerMessage("صار مشكل في الكونكسيون، عاود جرّب.");
      setStatus("error");
    }
  }

  const loading = status === "loading";
  const dateLabel = formatGuessDate(values.guessDate);

  return (
    <section className="campaign fade-in" aria-labelledby="campaign-title">
      <div className="intro">
        <p className="intro__badge">
          <span aria-hidden="true">✦</span> فرع جديد في بومهل <span aria-hidden="true">✦</span>
        </p>
        <p className="intro__welcome">
          مرحبا بيك! <bdi>Brown Sugar</bdi> جاي لبومهل… نفس البنّة، نفس الجوّ، وقريب نحلّو أبوابنا.
        </p>
      </div>

      <BrushTitle as="h2" size="lg">
        <span id="campaign-title">خمّم واربح!</span>
      </BrushTitle>
      <p className="campaign__subtitle">
        خمّم نهار الافتتاح واربح <strong>عشاء لزوز!</strong>
      </p>
      <span className="swoosh" aria-hidden="true" />

      <form className="panel" onSubmit={handleSubmit} noValidate>
        {/* Anti-bot field (hidden from humans) */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(e) => update("website", e.target.value)}
          />
        </div>

        <Field id="fullName" label="اسمك ولقبك" error={errors.fullName} icon={<UserIcon />}>
          <input
            ref={nameRef}
            id="fullName"
            name="fullName"
            type="text"
            className="field__input"
            placeholder="الاسم واللقب"
            autoComplete="name"
            enterKeyHint="next"
            maxLength={60}
            value={values.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            disabled={loading}
          />
        </Field>

        <Field id="phone" label="نومرو تليفونك" error={errors.phone} icon={<PhoneIcon />} dir="ltr">
          <span className="field__prefix" dir="ltr">+216</span>
          <input
            ref={phoneRef}
            id="phone"
            name="phone"
            type="tel"
            dir="ltr"
            className="field__input field__input--phone"
            placeholder="رقم الهاتف"
            inputMode="numeric"
            autoComplete="tel-national"
            enterKeyHint="next"
            maxLength={16}
            value={values.phone}
            onChange={handlePhoneChange}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            disabled={loading}
          />
        </Field>

        <Field id="guessDate" label="في رأيك، وقتاش باش نحلّو؟" error={errors.guessDate} icon={<CalendarIcon />}>
          <input
            ref={dateRef}
            id="guessDate"
            name="guessDate"
            type="date"
            className="field__input field__input--date"
            value={values.guessDate}
            onChange={(e) => update("guessDate", e.target.value)}
            onClick={openDatePicker}
            aria-invalid={Boolean(errors.guessDate)}
            aria-describedby={errors.guessDate ? "guessDate-error" : undefined}
            disabled={loading}
          />
          <span className={`field__date-label${dateLabel ? " is-filled" : ""}`} aria-hidden="true">
            <span>{dateLabel || "اختار التاريخ"}</span>
            <ChevronDownIcon className="field__chevron" />
          </span>
        </Field>

        {serverMessage && (
          <p className="form-alert" role="alert">
            <AlertIcon /> {serverMessage}
          </p>
        )}

        <button type="submit" className="cta" disabled={loading} aria-busy={loading}>
          {loading ? (
            <>
              <span className="cta__spinner" aria-hidden="true" />
              <span>قاعدين نسجّلو…</span>
            </>
          ) : (
            <>
              <span>نشارك في القرعة</span>
              <ArrowIcon className="cta__arrow" />
            </>
          )}
        </button>

        <p className="panel__note">معلوماتك تبقى عندنا، ونستعملوها كان باش نكلّموك إذا ربحت.</p>
      </form>
    </section>
  );
}

function Field({ id, label, error, icon, dir, children }) {
  return (
    <div className={`field${error ? " field--error" : ""}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control" dir={dir}>
        {children}
        <span className="field__icon">{icon}</span>
      </div>
      {error && (
        <p className="field__error" id={`${id}-error`}>
          <AlertIcon /> {error}
        </p>
      )}
    </div>
  );
}
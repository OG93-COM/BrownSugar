"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);

    if (response?.ok) {
      router.refresh(); // the server now renders the dashboard
      return;
    }

    const data = await response?.json().catch(() => ({}));
    setError(data?.message || "صار مشكل، عاود جرّب");
    setLoading(false);
  }

  return (
    <form className="login" onSubmit={handleSubmit}>
      <Image src="/media/logo-brown-sugar-gold.png" alt="Brown Sugar" width={1341} height={579} className="login__logo" />
      <h1 className="login__title">لوحة التحكم</h1>
      <p className="login__subtitle">ادخل كلمة السر باش تشوف المشاركين</p>

      <div className={`field${error ? " field--error" : ""}`}>
        <label className="field__label" htmlFor="password">
          كلمة السر
        </label>
        <div className="field__control">
          <input
            id="password"
            type="password"
            className="field__input login__input"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            autoFocus
          />
        </div>
        {error && <p className="field__error">{error}</p>}
      </div>

      <button type="submit" className="cta" disabled={loading || !password}>
        {loading ? <span className="cta__spinner" aria-hidden="true" /> : <span>دخول</span>}
      </button>
    </form>
  );
}
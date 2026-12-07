// Sends the form to the API route /api/register.
// Always returns { ok: true } or { ok: false, errors?, message? }.

export async function registerParticipant(payload) {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  
    const data = await response.json().catch(() => ({}));
  
    if (response.ok && data.ok) return { ok: true };
  
    return {
      ok: false,
      errors: data.errors,
      message: data.message || (data.errors ? "" : "صار مشكل، عاود جرّب بعد شوية."),
    };
  }
// STEP 1 (frontend only): simulated submission.
// In the backend step this function becomes a real POST to /api/register,
// with the same return shape: { ok: true } or { ok: false, errors?, message? }.

export async function registerParticipant(payload) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    console.info("[demo] registration", payload);
    return { ok: true };
  }
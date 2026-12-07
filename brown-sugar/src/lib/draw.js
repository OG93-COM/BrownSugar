// Draw rules (shared by the dashboard and the API).
// Eligible = participants whose guess is the closest to the real opening date.
// If someone guessed the exact day, only exact guesses are eligible.

function daysBetween(a, b) {
    const ms = Math.abs(Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`));
    return Math.round(ms / 86400000);
  }
  
  export function getEligible(participants, openingDate) {
    if (!openingDate || participants.length === 0) return { eligible: [], distance: null };
  
    const withDistance = participants.map((p) => ({ p, d: daysBetween(p.guessDate, openingDate) }));
    const distance = Math.min(...withDistance.map((x) => x.d));
    const eligible = withDistance.filter((x) => x.d === distance).map((x) => x.p);
  
    return { eligible, distance };
  }
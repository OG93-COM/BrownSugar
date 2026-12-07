// Converts MongoDB documents into plain objects for the dashboard
// (only the fields the admin needs; dates formatted on the server).

const dateTime = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Tunis",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  
  function formatDateTime(value) {
    return value ? dateTime.format(new Date(value)) : "";
  }
  
  export function toParticipantDTO(doc) {
    return {
      id: String(doc._id),
      fullName: doc.fullName,
      phone: doc.phone,
      guessDate: doc.guessDate,
      createdAt: formatDateTime(doc.createdAt),
    };
  }
  
  export function toWinnerDTO(doc) {
    if (!doc) return null;
    return {
      participantId: String(doc.participant),
      fullName: doc.fullName,
      phone: doc.phone,
      guessDate: doc.guessDate,
      openingDate: doc.openingDate,
      distance: doc.distance,
      eligibleCount: doc.eligibleCount,
      drawnAt: formatDateTime(doc.createdAt),
    };
  }
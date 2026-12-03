"use client";

import { useState } from "react";
import RegistrationForm from "./RegistrationForm";
import SuccessScreen from "./SuccessScreen";

/** Switches between the form and the confirmation screen. */
export default function Campaign() {
  const [registration, setRegistration] = useState(null);

  function handleSuccess(data) {
    setRegistration(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (registration) {
    return <SuccessScreen registration={registration} onReset={() => setRegistration(null)} />;
  }

  return <RegistrationForm onSuccess={handleSuccess} />;
}
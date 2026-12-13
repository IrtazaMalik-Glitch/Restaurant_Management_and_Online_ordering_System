// hooks/useNow.js
// A small custom hook that gives the current time and updates it every second.
// We use it for the live delivery countdowns ("Arriving in 1:23").
import { useEffect, useState } from "react";

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer); // stop the timer when the component is removed
  }, [intervalMs]);

  return now;
}

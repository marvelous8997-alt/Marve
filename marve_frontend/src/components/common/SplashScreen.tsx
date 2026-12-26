
"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, 3900);

    const hideTimer = window.setTimeout(() => {
      setIsVisible(false);
    }, 4900);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`marve-splash-screen ${
        isExiting ? "marve-splash-exit" : ""
      }`}
      role="status"
      aria-label="Loading Marve"
    >
      <div className="marve-splash-logo">
        <svg
          viewBox="0 0 200 200"
          xmlns="http://www.w3.org/2000/svg"
          className="marve-logo-svg"
          fill="none"
        >
          {/* Background Circle */}
          <circle
            cx="100"
            cy="100"
            r="92"
            className="logo-circle"
          />

          {/* Filled Circle */}
          <circle
            cx="100"
            cy="100"
            r="92"
            className="logo-circle-fill"
          />

          {/* Original M Monogram */}
          <path
            d="
              M55 145
              V78
              Q55 68 64 76
              L100 111
              L136 76
              Q145 68 145 78
              V145
            "
            className="logo-m"
          />

          {/* Golden Dot */}
          <circle
            cx="100"
            cy="62"
            r="10.5"
            className="logo-dot"
          />
        </svg>
      </div>
    </div>
  );
}

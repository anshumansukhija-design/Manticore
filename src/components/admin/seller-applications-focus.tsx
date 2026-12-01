"use client";

import { useEffect } from "react";

export function SellerApplicationsFocus({ target }: { target: "application-results" | "application-detail" }) {
  useEffect(() => {
    if (window.location.hash === `#${target}`) {
      document.getElementById(target)?.focus();
    }
  }, [target]);

  return null;
}

"use client";

import { useEffect } from "react";

export default function Pwa() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
        .catch(error => console.warn("BriefCheck service worker unavailable", error));
    }
  }, []);
  return null;
}

"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { useEffect, useState } from "react";

export function Analytics() {
  const [shouldRender, setShouldRender] = useState(false);
  
  useEffect(() => {
    // Só renderiza em produção e no client
    if (process.env.NODE_ENV === "production" && typeof window !== "undefined") {
      setShouldRender(true);
    }
  }, []);
  
  if (shouldRender) {
    return <VercelAnalytics />;
  }
  
  return null;
}
"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { setRouterBridge } from "@/lib/router-bridge";

export function RouterBridge() {
  const router = useRouter();

  useEffect(() => {
    setRouterBridge({
      push: (href: string) => router.push(href),
    });
    return () => setRouterBridge(null);
  }, [router]);

  return null;
}

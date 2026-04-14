"use client";

import { Eye } from "lucide-react";
import { useEffect, useState } from "react";

export function ProfileViewCounter({
  username,
  initialCount
}: {
  username: string;
  initialCount: number;
}) {
  const [viewCount, setViewCount] = useState(initialCount);

  useEffect(() => {
    let cancelled = false;

    async function trackView() {
      try {
        const response = await fetch("/api/profile-view", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            username
          })
        });

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as { viewCount?: number };

        if (!cancelled && typeof data.viewCount === "number") {
          setViewCount(data.viewCount);
        }
      } catch {
        return;
      }
    }

    void trackView();

    return () => {
      cancelled = true;
    };
  }, [username]);

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-sm text-white/70 backdrop-blur">
      <Eye className="h-4 w-4 text-cyan-100" />
      {viewCount}
    </div>
  );
}


"use client";
import { useState } from "react";
import { githubHeatDays, toWeeks } from "@/lib/aggregate";
import type { GhCommit, GhDay } from "@/lib/types";
import { EmptyMessage, ErrorMessage, Hint, Heatmap } from "@/components";

type Detail =
  | { state: "idle" } // 待機中
  | { state: "loading"; date: string } // 読み込み中
  | { state: "ok"; date: string; items: GhCommit[] } // 取得成功
  | { state: "error"; date: string; message: string };

export function GithubActivity({
  days,
  today,
}: {
  days: GhDay[];
  today: string;
}) {
  const [detail, setDetail] = useState<Detail>({ state: "idle" });
  const weeks = toWeeks(githubHeatDays(days));
  const selected = detail.state === "idle" ? null : detail.date;
  // 直近 1 年間のコントリビューション数を合計
  const total = days.reduce((s, d) => s + d.count, 0);

  async function select(date: string) {
    setDetail({ state: "loading", date });
    try {
      const res = await fetch(`/api/github/day?date=${date}`);
      const json = (await res.json()) as {
        ok: boolean;
        items?: GhCommit[];
        message?: string;
      };
      if (!json.ok) throw new Error(json.message);
      setDetail({
        state: "ok",
        date,
        items: json.items ?? [],
      });
    } catch (e) {
      setDetail({
        state: "error",
        date,
        message:
          e instanceof Error && e.message ? e.message : "通信に失敗しました。",
      });
    }
  }

  return (

    // 🔥🔥🔥 ここから 🔥🔥🔥
  )
}


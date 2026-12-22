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
    <section
      id="github-activity"
      className="p-4 md:max-lg:p-4 lg:p-5 mb-5 rounded-card border border-line bg-surface"
    >
      <h3 className="text-base md:max-lg:text-lg lg:text-xl font-bold mb-3 md:max-lg:mb-4 lg:mb-5">
        GitHub の活動
      </h3>
      {/* 🔥 スタイル未調整 */}
      <p className="mb-3 text-xs text-muted">
        直近 1 年: <span className="font-mono text-fg">{total}</span>{" "}
        コントリビューション
      </p>
      <Heatmap
        weeks={weeks}
        variant="github"
        selected={selected}
        today={today}
        onSelect={select}
        describe={(d) => `${d.date}: ${d.value}件`}
      />
      <div className="mt-4">
        {detail.state === "idle" && (
          <Hint>日付をクリックすると、その日の GitHub 活動を表示します。</Hint>
        )}
        {detail.state === "loading" && (
          <Hint>{detail.date} の活動を取得中…</Hint>
        )}
        {detail.state === "error" && (
          <ErrorMessage>{detail.message}</ErrorMessage>
        )}
        {detail.state === "ok" &&
          (detail.items.length === 0 ? (
            <EmptyMessage>該当する GitHub の活動がありません。</EmptyMessage>
          ) : (
            <div className="fade-in">
              <h3 className="mb-2 text-sm font-bold">
                {detail.date} のコミット（{detail.items.length}件）
              </h3>
              <ul className="rounded-card border border-line bg-surface">
                {detail.items.map((c) => (
                  <li
                    key={c.sha + c.repo}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line px-4 py-2.5 text-sm last:border-b-0"
                  >
                    <span className="font-mono text-xs text-sky">{c.repo}</span>
                    <span className="min-w-0 flex-1 truncate" title={c.message}>
                      {c.message}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {c.sha}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  );
}

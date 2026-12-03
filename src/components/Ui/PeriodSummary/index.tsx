"use client";
import { useState } from "react";
import {
  formatDuration,
  formatHours,
  PERIOD_LABEL,
  type Period,
} from "@/lib/aggregate";
import { formatDate } from "@/lib/date";
import { EmptyMessage } from "@/components";

export interface SummaryRow {
  id: string;
  title: string;
  domain: string;
  category: string;
  date: string;
  minutes?: number;
}

const PERIODS: Period[] = ["today", "week", "month"];

// 今日 / 今週 / 今月 のボタン + 選択期間の一覧。
// kind=output: 記事件数、kind=learning: 学習時間の合計
export function PeriodSummary({
  kind,
  buckets,
}: {
  kind: "output" | "learning";
  buckets: Record<Period, SummaryRow[]>;
}) {
  const [period, setPeriod] = useState<Period>("month");
  const prefix = kind === "output" ? "output" : "learning-time";
  const rows = buckets[period];
  const noun = kind === "output" ? "アウトプット" : "学習時間";

  const value = (p: Period) =>
    kind === "output"
      ? `${buckets[p].length}件`
      : `${formatHours(buckets[p].reduce((s, r) => s + (r.minutes ?? 0), 0))}時間`;

  const cols =
    kind === "output"
      ? "md:grid-cols-[minmax(0,1fr)_8rem_8rem_6.5rem]"
      : "md:grid-cols-[minmax(0,1fr)_8rem_8rem_6.5rem_6rem]";

  return (
    <div>
      {/* 🔥🔥🔥🔥🔥🔥 ここから 🔥🔥🔥🔥🔥🔥 */}
      <div className="bg-red-500 grid grid-cols-3 gap-2 sm:gap-3">
        {PERIODS.map((p) => {
          const active = p === period;
          return (
            <button
              key={p}
              id={`${prefix}-${p}-btn`}
              type="button"
              aria-pressed={active}
              onClick={() => setPeriod(p)}
              className={`rounded-card border px-3 py-3 text-left transition-colors sm:px-4 ${
                active
                  ? "border-accent bg-accent/10"
                  : "border-line bg-surface hover:border-accent/60"
              }`}
            >
              <span className="block text-xs text-muted">
                {PERIOD_LABEL[p]}
              </span>
              <span
                className={`mt-0.5 block font-mono text-lg font-bold sm:text-2xl ${active ? "text-accent" : ""}`}
              >
                {value(p)}
              </span>
            </button>
          );
        })}
      </div>

      <h3 id={`${prefix}-list-heading`} className="mb-2 mt-5 text-sm font-bold">
        {PERIOD_LABEL[period]}の{noun}
      </h3>

      {rows.length === 0 ? (
        <EmptyMessage>
          {kind === "output"
            ? "該当するアウトプットがありません。"
            : "該当する学習時間がありません。"}
        </EmptyMessage>
      ) : (
        <ul
          id={`${prefix}-list`}
          className="fade-in max-h-[26rem] overflow-y-auto rounded-card border border-line bg-surface"
        >
          <li
            className={`sticky top-0 hidden border-b border-line bg-surface2 px-4 py-2 text-xs text-muted md:grid md:gap-3 ${cols}`}
          >
            <span>タイトル</span>
            <span>学習分野</span>
            <span>カテゴリ</span>
            <span>日付</span>
            {kind === "learning" && (
              <span className="text-right">学習時間</span>
            )}
          </li>
          {rows.map((r) => (
            <li
              key={r.id}
              className={`grid gap-x-3 gap-y-1 border-b border-line px-4 py-3 text-sm last:border-b-0 ${cols}`}
            >
              <span className="truncate font-medium" title={r.title}>
                {r.title}
              </span>
              <span className="text-xs text-muted md:text-sm md:text-fg">
                {r.domain}
              </span>
              <span className="text-xs text-muted md:text-sm md:text-fg">
                {r.category}
              </span>
              <span className="font-mono text-xs text-muted md:text-sm md:text-fg">
                {formatDate(r.date)}
              </span>
              {kind === "learning" && (
                <span className="font-mono text-xs md:text-right md:text-sm">
                  {formatDuration(r.minutes ?? 0)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

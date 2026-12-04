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

  const value = (p: Period) => {
    const number =
      kind === "output"
        ? buckets[p].length
        : formatHours(buckets[p].reduce((s, r) => s + (r.minutes ?? 0), 0));

    const unit = kind === "output" ? "件" : "時間";

    return (
      <>
        <span className="text-2xl sm:text-3xl">{number}</span>
        <span className="ml-1 md:ml-2 text-base md:text-xl">{unit}</span>
      </>
    );
  };

  const cols =
    kind === "output"
      ? "md:grid-cols-[minmax(0,1fr)_8rem_8rem_6.5rem]"
      : "md:grid-cols-[minmax(0,1fr)_8rem_8rem_6.5rem_6rem]";

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 md:gap-3">
        {/* p: "today", "week", "month" が順番に入る */}
        {PERIODS.map((p) => {
          // p: ループしている期間と period: 現在選択されている期間を判定
          const active = p === period;
          return (
            <button
              key={p}
              id={`${prefix}-${p}-btn`}
              type="button"
              aria-pressed={active}
              onClick={() => setPeriod(p)}
              className={`rounded-card border px-2 pt-2 pb-6 md:px-4 md:pt-4 md:pb-8 text-left transition-colors ${
                active
                  ? "border-accent bg-accent/10"
                  : "border-line bg-surface hover:border-accent/60"
              }`}
            >
              <span className="block text-sm md:max-lg:text-base lg:text-lg text-muted">
                {PERIOD_LABEL[p]}
              </span>
              <span
                className={`mt-0.5 block text-center font-bold ${active ? "text-accent" : ""}`}
              >
                {value(p)}
              </span>
            </button>
          );
        })}
      </div>

      <h3 id={`${prefix}-list-heading`} className="mt-8 mb-5 font-bold">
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
          className="fade-in max-h-104 overflow-y-auto rounded-card border border-line bg-surface"
        >
          <li
            // 🔥🔥🔥🔥🔥 ここから 🔥🔥🔥🔥🔥
            className={`sticky top-0 hidden border-b border-line px-4 py-2 text-muted bg-surface2 md:grid md:gap-3 ${cols}`}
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

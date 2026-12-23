"use client";

import { useState } from "react";
import { formatDuration, LearnHeatDaysByYear, toWeeks } from "@/lib/aggregate";
import { formatDate } from "@/lib/date";
import type { LearnSession } from "@/lib/types";
import { Heatmap, EmptyMessage, Hint } from "@/components";
import { fetchLearnSessionsByYear } from "@/lib/learn-action";

export function LearningTimeActivity({
  sessions: initialSessions,
  firstYear,
  today,
}: {
  sessions: LearnSession[];
  firstYear: number;
  today: string;
}) {
  const currentYear = Number(today.slice(0, 4));

  const [year, setYear] = useState(currentYear);
  const [sessions, setSessions] = useState(initialSessions);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const days = LearnHeatDaysByYear(sessions, year);
  const weeks = toWeeks(days);
  const total = days.reduce((s, d) => s + d.value, 0);
  const items = selected ? sessions.filter((s) => s.date === selected) : [];

  async function changeYear(nextYear: number) {
    if (nextYear === year || loading) return;

    setLoading(true);
    setError(null);
    setSelected(null);

    try {
      const result = await fetchLearnSessionsByYear(today, nextYear);
      setSessions(result);
      setYear(nextYear);
    } catch {
      setError("学習記録を取得できませんでした。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="learning-time-activity">
      <div className="mb-4 flex flex-wrap gap-2">
        {Array.from(
          { length: currentYear - firstYear + 1 },
          (_, i) => currentYear - i,
        ).map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => changeYear(y)}
            disabled={loading}
            aria-pressed={year === y}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
              year === y
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface text-muted hover:bg-surface-hover"
            }`}
          >
            {y}
          </button>
        ))}
      </div>

      <p className="mb-3 text-xs text-muted">
        {year} 年の合計:{" "}
        <span className="font-mono text-fg">{formatDuration(total)}</span>
      </p>

      {loading ? (
        <Hint>読み込み中...</Hint>
      ) : error ? (
        <EmptyMessage>{error}</EmptyMessage>
      ) : (
        <>
          <Heatmap
            weeks={weeks}
            variant="learn"
            selected={selected}
            today={today}
            onSelect={setSelected}
            describe={(d) => `${d.date}: ${formatDuration(d.value)}`}
          />

          <div className="mt-4">
            {!selected ? (
              <Hint>日付をクリックすると、その日の学習時間を表示します。</Hint>
            ) : items.length === 0 ? (
              <EmptyMessage>該当する学習時間がありません。</EmptyMessage>
            ) : (
              <div className="fade-in">
                <h3 className="mb-2 text-sm font-bold">
                  {formatDate(selected)} の学習（合計{" "}
                  {formatDuration(items.reduce((s, i) => s + i.minutes, 0))}）
                </h3>
                <ul className="rounded-card border border-line bg-surface">
                  {items.map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line px-4 py-2.5 text-sm last:border-b-0"
                    >
                      <span className="min-w-0 flex-1 truncate" title={s.title}>
                        {s.title}
                      </span>
                      <span className="text-xs text-muted">
                        {s.domain} / {s.category}
                      </span>
                      <span className="font-mono text-xs">
                        {formatDuration(s.minutes)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

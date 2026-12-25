"use client";

import { useState } from "react";
import { formatDuration, LearnHeatDaysByYear, toWeeks } from "@/lib/aggregate";
import { formatDate } from "@/lib/date";
import type { LearnSession } from "@/lib/types";
import { Heatmap, EmptyMessage, Hint } from "@/components";
import { ActivityLayout } from "../ActivityLayout";
import { ActivityYearSelector } from "@/components/Activity/ActivityYearSelector";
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
  const years = Array.from(
    { length: currentYear - firstYear + 1 },
    (_, i) => currentYear - i,
  );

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
    <ActivityLayout
      id="learning-time-activity"
      title="学習時間の記録"
      yearSelector={
        <ActivityYearSelector
          years={years}
          selectedYear={year}
          onChange={changeYear}
          disabled={loading}
        />
      }
      summary={
        <p className="mb-4 md:max-lg:mb-5 lg:mb-6 text-base text-muted">
          {year} 年の合計:{" "}
          <span className="font-bold text-base text-fg">
            {formatDuration(total)}
          </span>
        </p>
      }
    >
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
                <h3 className="mb-4 font-bold">
                  {formatDate(selected)} の学習（合計{" "}
                  {formatDuration(items.reduce((s, i) => s + i.minutes, 0))}）
                </h3>
                <div className="overflow-x-auto">
                  <ul className="min-w-150 rounded-card border border-line bg-surface">
                    {items.map((s) => (
                      <li
                        key={s.id}
                        className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line px-4 py-3 last:border-b-0 md:grid-cols-[minmax(0,1fr)_8rem_8rem_6.5rem_6rem]"
                      >
                        <span
                          className="min-w-0 flex-1 truncate"
                          title={s.title}
                        >
                          {s.title}
                        </span>
                        <span className="text-muted">
                          {s.domain} / {s.category}
                        </span>
                        <span className="text-muted font-bold">
                          {formatDuration(s.minutes)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </ActivityLayout>
  );
}

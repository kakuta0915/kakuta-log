"use client";
import { useState } from "react";
import { formatDuration, LearnHeatDays, toWeeks } from "@/lib/aggregate";
import { formatDate } from "@/lib/date";
import type { LearnSession } from "@/lib/types";
import { Heatmap, EmptyMessage, Hint } from "@/components";

export function LearningTimeActivity({
  sessions,
  today,
}: {
  sessions: LearnSession[];
  today: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const days = LearnHeatDays(sessions, today);
  const weeks = toWeeks(days);
  const total = days.reduce((s, d) => s + d.value, 0);
  const items = selected ? sessions.filter((s) => s.date === selected) : [];

  return (
    <div id="learning-time-activity">
      <p className="mb-3 text-xs text-muted">
        直近 1 年の合計:{" "}
        <span className="font-mono text-fg">{formatDuration(total)}</span>
      </p>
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
    </div>
  );
}

"use client";
import { useMemo, useState } from "react";
import { EmptyMessage, Hint } from "@/components";
import { addDays, addMonthsStart, endOfMonth, startOfMonth } from "@/lib/date";
import type { FlatTask, ParentTask } from "@/lib/types";
import { TaskDetailPanel } from "../TaskDetailPanel";
import { Timeline, type TimelineRow, type TimelineSegment } from "../Timeline";
import { compareTasks, overlaps, TASK_COLORS, toFlat } from "../Utils";

type Range = "month" | "3month";

// 進行中のタスクのガントチャート（親の下に子をネスト。今月 / 3ヶ月 切替）
export function TaskGantt({
  parents,
  today,
}: {
  parents: ParentTask[];
  today: string;
}) {
  const [range, setRange] = useState<Range>("month");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rangeStart = startOfMonth(today);
  const rangeEnd =
    range === "month"
      ? endOfMonth(today)
      : endOfMonth(addMonthsStart(today, 2));

  const { rows, flatById } = useMemo(() => {
    const rows: TimelineRow[] = [];
    const flatById = new Map<string, FlatTask>();
    // 親・子ともに【進行中】かつ実行期間が設定されたタスクのみ
    const ps = parents
      .filter((p) => p.progress === "進行中" && p.start)
      .sort((a, b) => compareTasks(a, b));

    ps.forEach((p, i) => {
      const kids = p.children
        .filter(
          (c) =>
            c.progress === "進行中" &&
            c.start &&
            overlaps(c, rangeStart, rangeEnd),
        )
        .sort((a, b) => compareTasks(a, b));
      if (!overlaps(p, rangeStart, rangeEnd) && kids.length === 0) return;
      const color = TASK_COLORS[i % TASK_COLORS.length];
      rows.push({
        id: p.id,
        label: p.name,
        depth: 0,
        hasChildren: kids.length > 0,
        isLastChild: false,
        color,
        faded: false,
        start: p.start,
        end: p.end,
      });
      flatById.set(p.id, toFlat(p, "親"));
      kids.forEach((c, k) => {
        rows.push({
          id: c.id,
          label: c.name,
          depth: 1,
          hasChildren: false,
          isLastChild: k === kids.length - 1,
          color,
          faded: false,
          start: c.start,
          end: c.end,
        });
        flatById.set(c.id, toFlat(c, "子", p.name));
      });
    });
    return { rows, flatById };
  }, [parents, rangeStart, rangeEnd]);

  const segments: TimelineSegment[] = useMemo(() => {
    if (range === "month") {
      const n = Number(rangeEnd.slice(8, 10));
      return Array.from({ length: n }, (_, i) => ({
        key: String(i + 1),
        label: String(i + 1),
        span: 1,
      }));
    }
    return [0, 1, 2].map((i) => {
      const s = addMonthsStart(today, i);
      return {
        key: s,
        label: `${Number(s.slice(5, 7))}月`,
        span: Number(endOfMonth(s).slice(8, 10)),
      };
    });
  }, [range, rangeEnd, today]);

  const selected = selectedId ? flatById.get(selectedId) : undefined;

  return (
    <div id="task-list">
      <div className="mb-3 inline-flex rounded-full border border-line bg-surface2 p-1">
        {(
          [
            ["month", "今月"],
            ["3month", "3ヶ月"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            aria-pressed={range === k}
            onClick={() => setRange(k)}
            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${range === k ? "bg-accent font-bold text-bg" : "text-muted hover:text-fg"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyMessage>該当するタスクがありません。</EmptyMessage>
      ) : (
        <>
          <Timeline
            rows={rows}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            segments={segments}
            dayGrid={range === "month"}
            today={today}
            selectedId={selectedId}
            onSelectRow={setSelectedId}
            minWidth={range === "month" ? 760 : 700}
          />
          <div className="mt-3">
            {selected ? (
              <TaskDetailPanel task={selected} />
            ) : (
              <Hint>
                タスクをクリックすると詳細を表示します。（縦線は今日:{" "}
                {addDays(today, 0)}）
              </Hint>
            )}
          </div>
        </>
      )}
    </div>
  );
}

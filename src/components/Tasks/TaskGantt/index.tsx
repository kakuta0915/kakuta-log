"use client";
import { useMemo, useState } from "react";
import { EmptyMessage, Hint } from "@/components";
import { addMonthsStart, endOfMonth, startOfMonth } from "@/lib/date";
import type { FlatTask, ParentTask } from "@/lib/types";
import { TaskDetailPanel } from "../TaskDetailPanel";
import { Timeline, type TimelineRow, type TimelineSegment } from "../Timeline";
import { compareTasks, overlaps, TASK_COLORS, toFlat } from "../Utils";

type Range = "month" | "quarter" | "year";

// 進行中のタスクのガントチャート（親の下に子をネスト。今月 / 今期 / 年 切替）
export function TaskGantt({
  parents,
  today,
}: {
  parents: ParentTask[];
  today: string;
}) {
  const [range, setRange] = useState<Range>("month");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentMonth = Number(today.slice(5, 7));
  const quarterStartMonth = Math.floor((currentMonth - 1) / 3) * 3 + 1;
  const quarterStart = `${today.slice(0, 4)}-${String(quarterStartMonth).padStart(2, "0")}-01`;
  const yearStart = `${today.slice(0, 4)}-01-01`;

  const rangeStart =
    range === "month"
      ? startOfMonth(today)
      : range === "quarter"
        ? quarterStart
        : yearStart;

  const rangeEnd =
    range === "month"
      ? endOfMonth(today)
      : range === "quarter"
        ? endOfMonth(addMonthsStart(quarterStart, 2))
        : `${today.slice(0, 4)}-12-31`;

  const { rows, flatById } = useMemo(() => {
    const rows: TimelineRow[] = [];
    const flatById = new Map<string, FlatTask>();
    // 親タスクのフィルターとソート
    const ps = parents
      .filter(
        (p) => range !== "month" || (!p.progress.includes("完了") && p.start),
      )
      .filter((p) => p.start && overlaps(p, rangeStart, rangeEnd))
      .sort((a, b) => compareTasks(a, b));

    ps.forEach((p, i) => {
      // 子タスクのフィルターとソート
      const kids = p.children
        .filter(
          (c) => range !== "month" || (!c.progress.includes("完了") && c.start),
        )
        .filter((c) => c.start && overlaps(c, rangeStart, rangeEnd))
        .sort((a, b) => compareTasks(a, b));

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
        progress: p.progress,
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
          progress: c.progress,
        });
        flatById.set(c.id, toFlat(c, "子", p.name));
      });
    });
    return { rows, flatById };
  }, [parents, rangeStart, rangeEnd, range]);

  const segments: TimelineSegment[] = useMemo(() => {
    if (range === "month") {
      const n = Number(rangeEnd.slice(8, 10));
      return Array.from({ length: n }, (_, i) => ({
        key: String(i + 1),
        label: String(i + 1),
        span: 1,
      }));
    }

    const monthCount = range === "quarter" ? 3 : 12;
    const startMonth = range === "quarter" ? quarterStartMonth : 1;

    return Array.from({ length: monthCount }, (_, i) => {
      const s = addMonthsStart(
        `${today.slice(0, 4)}-${String(startMonth).padStart(2, "0")}-01`,
        i,
      );
      return {
        key: s,
        label: `${Number(s.slice(5, 7))}月`,
        span: Number(endOfMonth(s).slice(8, 10)),
      };
    });
  }, [range, rangeEnd, today, quarterStartMonth]);

  const selected = selectedId ? flatById.get(selectedId) : undefined;

  return (
    <div id="task-list" className={selectedId ? "pb-[85dvh] lg:pb-0" : ""}>
      <div className="inline-flex rounded-full border border-line bg-surface2 p-1 mb-3">
        {(
          [
            ["month", "今月"],
            ["quarter", "今期"],
            ["year", "年"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            aria-pressed={range === k}
            onClick={() => setRange(k)}
            className={`rounded-full px-4 md:max-lg:px-5 lg:px-6 py-1.5 md:max-lg:py-2 lg:py-2 text-sm md:max-lg:text-sm lg:text-base transition-colors ${range === k ? "bg-accent font-bold text-bg" : "text-muted hover:text-fg"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyMessage>該当するタスクがありません。</EmptyMessage>
      ) : (
        //  {/* 💦💦💦 レイアウト未調整 */}
        // <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        //   <div className="min-w-0">
        //     <Timeline
        //       rows={rows}
        //       rangeStart={rangeStart}
        //       rangeEnd={rangeEnd}
        //       segments={segments}
        //       dayGrid={range === "month"}
        //       today={today}
        //       selectedId={selectedId}
        //       onSelectRow={setSelectedId}
        //       onSelectSegment={(key) => key}
        //       minWidth={
        //         range === "month" ? 1100 : range === "quarter" ? 1100 : 1500
        //       }
        //     />
        //   </div>

        //   {selected && (
        //     <aside className="fixed inset-x-0 top-18 z-40 max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-line bg-surface p-4 shadow-lg lg:static lg:max-h-none lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:top-18 lg:self-start">
        //       <TaskDetailPanel task={selected} />
        //     </aside>
        //   )}
        // </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <Timeline
              rows={rows}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              segments={segments}
              dayGrid={range === "month"}
              today={today}
              selectedId={selectedId}
              onSelectRow={setSelectedId}
              onSelectSegment={(key) => key}
              minWidth={
                range === "month" ? 1100 : range === "quarter" ? 1100 : 1500
              }
            />
          </div>

          {selected && (
            <>
              {/* モバイル・タブレット用 */}
              <div
                className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                onClick={() => setSelectedId(null)}
              />

              <aside className="task-detail-mobile fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl border border-line bg-surface p-4 shadow-xl lg:hidden">
                <div className="mb-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="bg-red-200 rounded-full px-3 py-1 text-sm text-muted hover:bg-surface2"
                  >
                    閉じる ✕
                  </button>
                </div>
                <TaskDetailPanel task={selected} />
              </aside>

              {/* デスクトップ用 */}
              <aside className="task-detail-mobile fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl border border-line bg-surface p-4 shadow-xl lg:hidden">
                <TaskDetailPanel task={selected} />
              </aside>
            </>
          )}
        </div>
      )}
    </div>
  );
}

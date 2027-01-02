"use client";
import { useEffect, useMemo, useRef, useState } from "react";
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
  const [isClosing, setIsClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCloseDetail = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
    }

    setIsClosing(true);

    closeTimer.current = setTimeout(() => {
      setSelectedId(null);
      setIsClosing(false);
      closeTimer.current = null;
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
      }
    };
  }, []);

  // 詳細パネル表示中はモバイル・タブレットのみ背景ページのスクロールを禁止
  useEffect(() => {
    if (!selectedId || window.matchMedia("(min-width: 1024px)").matches) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [selectedId]);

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
    <div id="task-list">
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
                className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-500 ease-in-out lg:hidden ${
                  isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
                onClick={handleCloseDetail}
              />
              <aside
                className={`task-detail-mobile fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl border border-line bg-surface px-3 py-2 shadow-xl transition-transform duration-500 ease-in-out lg:hidden ${
                  isClosing ? "translate-y-full" : "translate-y-0"
                }`}
              >
                <div className="mb-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleCloseDetail}
                    className="rounded-full px-3 py-1 text-sm text-muted hover:bg-surface2"
                  >
                    閉じる ✕
                  </button>
                </div>
                <TaskDetailPanel task={selected} />
              </aside>
            </>
          )}

          {/* デスクトップ用 */}
          <aside className="hidden min-w-0 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-72px)] lg:self-start lg:overflow-y-auto">
            {selected ? (
              <TaskDetailPanel task={selected} />
            ) : (
              <Hint>タスクをクリックすると詳細を表示します。</Hint>
            )}
          </aside>
        </div>
      )}

      {/* 詳細パネル用の余白 */}
      {selectedId && (
        <div
          className="h-[85dvh] transition-[height] duration-500 ease-in-out lg:hidden"
          style={{ height: isClosing ? 0 : "85dvh" }}
        />
      )}
    </div>
  );
}

"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { daysInclusive, diffDays, type Ymd } from "@/lib/date";

export interface TimelineRow {
  id: string;
  label: string;
  depth: 0 | 1;
  hasChildren: boolean;
  isLastChild: boolean;
  color: string;
  faded: boolean;
  start?: Ymd;
  end?: Ymd;
  progress: string;
}

export interface TimelineSegment {
  key: string;
  label: string;
  span: number; // 日数（幅の比率）
}

const ROW_H = "min-h-10";
const TIMELINE_GUTTER = 18;

// ガントチャート風の描画（開始日〜終了日、親の下に子をネストしてラインで接続）
export function Timeline({
  rows,
  rangeStart,
  rangeEnd,
  segments,
  dayGrid,
  today,
  selectedId,
  onSelectRow,
  onSelectSegment,
  minWidth = 720,
}: {
  rows: TimelineRow[];
  rangeStart: Ymd;
  rangeEnd: Ymd;
  segments: TimelineSegment[];
  dayGrid: boolean;
  today: Ymd;
  selectedId: string | null;
  onSelectRow: (id: string) => void;
  onSelectSegment?: (key: string) => void;
  minWidth?: number;
}) {
  const [taskNameWidth, setTaskNameWidth] = useState(220);
  const contentRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());

  // useEffect(() => {
  //   if (!selectedId || window.matchMedia("(min-width: 1024px)").matches) {
  //     return;
  //   }

  //   const frame = window.requestAnimationFrame(() => {
  //     const row = rowRefs.current.get(selectedId);
  //     if (!row) return;

  //     const top = row.getBoundingClientRect().top + window.scrollY - 110;

  //     window.scrollTo({
  //       top: Math.max(0, top),
  //       behavior: "smooth",
  //     });
  //   });

  //   return () => window.cancelAnimationFrame(frame);
  // }, [selectedId]);

  useEffect(() => {
    if (!selectedId || window.matchMedia("(min-width: 1024px)").matches) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      const row = rowRefs.current.get(selectedId);
      const panel = document.querySelector<HTMLElement>(".task-detail-mobile");

      if (!row || !panel) return;

      const rowRect = row.getBoundingClientRect();
      const panelTop = panel.getBoundingClientRect().top;
      const margin = 16;

      const targetTop = window.scrollY + rowRect.bottom - panelTop + margin;

      if (rowRect.bottom > panelTop - margin) {
        window.scrollTo({
          top: targetTop,
          behavior: "smooth",
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [selectedId]);

  const total = daysInclusive(rangeStart, rangeEnd);
  const todayPos =
    diffDays(today, rangeStart) >= 0 && diffDays(rangeEnd, today) >= 0
      ? ((diffDays(today, rangeStart) + 0.5) / total) * 100
      : null;

  const boundaries = segments.slice(0, -1).map((_, i) => {
    const accumulated = segments
      .slice(0, i + 1)
      .reduce((sum, s) => sum + s.span, 0);

    return (accumulated / total) * 100;
  });

  function bar(r: TimelineRow) {
    if (!r.start) return null;
    const end = r.end ?? r.start;
    if (diffDays(end, rangeStart) < 0 || diffDays(r.start, rangeEnd) > 0)
      return null;
    const s = diffDays(r.start, rangeStart) < 0 ? rangeStart : r.start;
    const e = diffDays(end, rangeEnd) > 0 ? rangeEnd : end;
    return {
      left: (diffDays(s, rangeStart) / total) * 100,
      width: ((diffDays(e, s) + 1) / total) * 100,
    };
  }

  function handleResize(e: PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleResizeMove(e: PointerEvent<HTMLDivElement>) {
    if (e.buttons !== 1 || !contentRef.current) return;

    const rect = contentRef.current.getBoundingClientRect();
    const width = e.clientX - rect.left;

    setTaskNameWidth(Math.min(480, Math.max(120, width)));
  }

  const cellBg = dayGrid
    ? {
        backgroundImage:
          "linear-gradient(to right, color-mix(in srgb, var(--border) 55%, transparent) 1px, transparent 1px)",
        backgroundSize: `${100 / total}% 100%`,
      }
    : undefined;

  // 各タスク行の背景色を作成して、rowBackgrounds という配列に格納する処理
  // r：現在処理しているタスク i：現在のタスクのインデックス（配列の番号）
  const rowBackgrounds = rows.map((r, i) => {
    const parentRow =
      // 0 は親タスク・1 は子タスク
      r.depth === 0
        ? r
        : [...rows.slice(0, i)].reverse().find((row) => row.depth === 0);

    return `color-mix(in srgb, ${parentRow?.color ?? r.color} 8%, var(--surface))`;
  });

  return (
    <div className="overflow-x-auto overflow-y-clip rounded-card border border-line bg-surface">
      <div ref={contentRef} className="relative" style={{ minWidth }}>
        {/* 軸 */}
        <div
          className="sticky top-18 z-30 grid border-b border-line bg-surface2"
          style={{
            gridTemplateColumns: `${taskNameWidth}px minmax(0, 1fr)`,
          }}
        >
          <div className="border-r border-line px-1 md:max-lg:px-2 lg:px-2 py-2 text-muted font-bold">
            タスク名
          </div>
          <div className="flex min-w-0">
            <div style={{ width: TIMELINE_GUTTER }} className="shrink-0" />
            <div className="flex min-w-0 flex-1">
              {segments.map((s, i) => {
                const left = i === 0 ? 0 : boundaries[i - 1];
                const right = i === segments.length - 1 ? 100 : boundaries[i];
                const width = right - left;

                return onSelectSegment ? (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => onSelectSegment(s.key)}
                    style={{ width: `${width}%` }}
                    className="box-border min-w-0 shrink-0 border-l border-line text-center text-muted font-bold py-2 transition-colors first:border-l-0 hover:bg-accent/10 hover:text-accent"
                  >
                    {s.label}
                  </button>
                ) : (
                  <span
                    key={s.key}
                    style={{ width: `${width}%` }}
                    className="box-border min-w-0 shrink-0 border-l border-line bg-accent text-center text-muted font-bold"
                  >
                    {s.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
        {rows.map((r, index) => {
          const b = bar(r);
          const selected = selectedId === r.id;

          const nextParentIndex = rows.findIndex(
            (row, i) => i > index && row.depth === 0,
          );

          const childRows =
            r.depth === 0 && r.hasChildren
              ? rows.slice(
                  index + 1,
                  nextParentIndex === -1 ? undefined : nextParentIndex,
                )
              : [];

          return (
            <div
              key={r.id}
              ref={(el) => {
                if (el) {
                  rowRefs.current.set(r.id, el);
                } else {
                  rowRefs.current.delete(r.id);
                }
              }}
              className={`grid border-b border-line last:border-b-0 ${ROW_H}`}
              style={{
                gridTemplateColumns: `${taskNameWidth}px minmax(0, 1fr)`,
                background: selected
                  ? `color-mix(in srgb, ${rows[index].depth === 0 ? rows[index].color : ([...rows.slice(0, index)].reverse().find((row) => row.depth === 0)?.color ?? rows[index].color)} 20%, var(--surface))`
                  : rowBackgrounds[index],
              }}
            >
              {/* ラベル + ツリーライン */}
              <button
                type="button"
                onClick={() => onSelectRow(r.id)}
                title={r.label}
                className={`relative flex h-full items-center border-r border-line py-2 text-left ${r.faded ? "text-muted" : ""} ${r.depth === 0 ? "pl-7 font-bold" : "pl-9"}`}
              >
                {r.depth === 0 ? (
                  <>
                    <span
                      className="z-10 absolute left-2 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
                      style={{
                        background: r.color,
                        opacity: r.faded ? 0.4 : 1,
                      }}
                    />
                    {r.hasChildren && (
                      <span className="absolute bottom-0 left-3.25 top-1/2 w-px bg-line" />
                    )}
                  </>
                ) : (
                  <>
                    <span
                      className="absolute left-3.25 top-0 w-px bg-line"
                      style={{ height: r.isLastChild ? "50%" : "100%" }}
                    />
                    <span className="absolute left-3.25 top-1/2 h-px w-3.5 bg-line" />
                  </>
                )}
                <span className="truncate pr-2">{r.label}</span>
              </button>

              {/* グラフを表示 */}
              <div className="relative flex min-w-0">
                <div className="shrink-0" style={{ width: TIMELINE_GUTTER }} />
                <div className="relative min-w-0 flex-1" style={cellBg}>
                  {!dayGrid &&
                    boundaries.map((x, i) => (
                      <span
                        key={i}
                        className="absolute inset-y-0 w-px bg-line"
                        style={{ left: `${x}%` }}
                      />
                    ))}

                  {todayPos !== null && (
                    <span
                      className="absolute inset-y-0 w-0.5 bg-accent/70"
                      style={{ left: `${todayPos}%` }}
                    />
                  )}

                  {/* 親タスクから子タスクへつなぐ線 */}
                  {b && childRows.length > 0 && (
                    <div
                      className="pointer-events-none absolute inset-x-0 top-1/2 z-10"
                      style={{ height: childRows.length * 40 }}
                    >
                      <span
                        className="absolute top-0 w-px"
                        style={{
                          left: `calc(${b.left}% - 0.5rem)`,
                          height: childRows.length * 40,
                          background: r.color,
                          opacity: 0.3,
                        }}
                      />

                      {childRows.map((child, childIndex) => {
                        const childBar = bar(child);
                        if (!childBar) return null;

                        return (
                          <span
                            key={child.id}
                            className="absolute h-px"
                            style={{
                              left: `calc(${Math.min(b.left, childBar.left)}% - ${b.left <= childBar.left ? "0.5rem" : "0rem"})`,
                              top: (childIndex + 1) * 40,
                              width: `calc(${Math.abs(childBar.left - b.left)}% + ${b.left <= childBar.left ? "0.5rem" : "0rem"})`,
                              background: r.color,
                              opacity: 0.3,
                            }}
                          />
                        );
                      })}
                    </div>
                  )}

                  {b && (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectRow(r.id)}
                        title={`${r.label}${r.start ? `（${r.start}${r.end ? ` 〜 ${r.end}` : ""}）` : ""}`}
                        className={`absolute z-20 rounded-md transition-[filter] hover:brightness-110 ${r.depth === 0 ? "top-2 h-6" : "top-2.5 h-5"} ${
                          selected
                            ? "outline-2 outline-offset-1 outline-fg"
                            : ""
                        } ${r.faded ? "border border-dashed" : ""}`}
                        style={{
                          left: `${b.left}%`,
                          width: `max(${b.width}%, 8px)`,
                          background: r.faded ? "transparent" : r.color,
                          borderColor: r.color,
                          opacity: r.depth === 1 && !r.faded ? 0.5 : 1,
                        }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2 text-xs md:max-lg:text-sm lg:text-base text-muted"
                        style={{ left: `calc(${b.left + b.width}% + 0px)` }}
                      >
                        {r.progress}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="タスク名の幅を変更"
          className="absolute top-0 z-20 h-full w-2 -translate-x-1/2 cursor-col-resize touch-none border-l border-line hover:border-accent hover:bg-accent/20"
          style={{ left: taskNameWidth }}
          onPointerDown={handleResize}
          onPointerMove={handleResizeMove}
        />
      </div>
    </div>
  );
}

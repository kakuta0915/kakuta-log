"use client";
import { useEffect, useRef } from "react";
import type { HeatDay } from "@/lib/aggregate";

const LEVEL_LABEL = { github: ["少", "多"], learn: ["少", "多"] } as const;

export function Heatmap({
  weeks,
  variant,
  selected,
  today,
  onSelect,
  describe,
}: {
  weeks: (HeatDay | null)[][];
  variant: "github" | "learn";
  selected: string | null;
  today: string;
  onSelect: (date: string) => void;
  describe: (d: HeatDay) => string;
}) {
  // 狭い画面では最新日時（右端）が見えるように初期スクロールする。
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks.length]);

  // 各週を調べて、その週に月の 1 日が含まれていれば、月のラベルを作成する処理
  const monthLabels = weeks.map((w) => {
    // 日付の末尾が -01 になっているかを調べる
    const first = w.find((d) => d && d.date.endsWith("-01"));
    return first ? `${Number(first.date.slice(5, 7))}月` : "";
  });

  return (
    <div>
      <div>
        <div
          ref={scroller}
          className="w-fit max-w-full overflow-x-auto border border-line bg-surface p-2 md:max-lg:p-3 lg:p-3"
        >
          <div className="hm-container inline-block min-w-max">
            <div className="flex gap-0.75 mb-1 pl-0 text-muted text-xs md:max-lg:text-sm lg:text-base">
              {weeks.map((_, i) => (
                <span
                  key={i}
                  className="w-(--hm) overflow-visible whitespace-nowrap"
                >
                  {monthLabels[i]}
                </span>
              ))}
            </div>
            <div
              className="flex gap-0.75"
              role="grid"
              aria-label={
                variant === "github" ? "GitHub の活動" : "学習時間の記録"
              }
            >
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-0.75">
                  {week.map((d, di) =>
                    d ? (
                      <button
                        key={di}
                        type="button"
                        onClick={() => onSelect(d.date)}
                        title={describe(d)}
                        aria-label={describe(d)}
                        aria-pressed={selected === d.date}
                        className={`hm-cell hm-${variant}-${d.level} cursor-pointer transition-transform hover:scale-125 ${
                          selected === d.date
                            ? "outline-2 outline-offset-1 outline-fg"
                            : d.date === today
                              ? "outline-1 outline-offset-1 outline-accent"
                              : ""
                        }`}
                      />
                    ) : (
                      <span key={di} className="hm-cell opacity-0" />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="hm-container mt-2 flex items-center gap-1.5 text-xs text-muted">
          <span>{LEVEL_LABEL[variant][0]}</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className={`hm-cell hm-${variant}-${l}`} />
          ))}
          <span>{LEVEL_LABEL[variant][1]}</span>
          {variant === "learn" && (
            <span className="ml-3">〜1h / 1〜3h / 3〜5h / 5h〜</span>
          )}
        </div>
      </div>
    </div>
  );
}

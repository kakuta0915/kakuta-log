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
      {/* 🔥🔥🔥🔥🔥 後で実装 🔥🔥🔥🔥🔥 */}
      <div ref={scroller} className="bg-red-400">
        ヒートマップコンポ
      </div>
    </div>
  );
}

import {
  addDays,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  type Ymd,
} from "./date";
import type { GhDay, LearnSession } from "./types";

// 期間の定義
export type Period = "today" | "week" | "month";
export const PERIOD_LABEL: Record<Period, string> = {
  today: "今日",
  week: "今週",
  month: "今月",
};

// 指定した期間にデータが含まれるか判定
export function inPeriod(date: Ymd, period: Period, today: Ymd): boolean {
  if (period === "today") return date === today; // 🔥 dateにはいつの日付が入る？
  if (period === "week")
    return date >= startOfWeek(today) && date <= endOfWeek(today); // 🔥 dateには該当する週がすでに入っているの？いつ入った？
  return date >= startOfMonth(today) && date <= endOfMonth(today);
}

// データを期間ごとに分類
export function bucketByPeriod<T extends { date: Ymd }>(
  items: T[],
  today: Ymd,
): Record<Period, T[]> {
  // データを日付の降順に並べる（a.date が b.date より古い場合: 1 それ以外の場合: -1）
  const sorted = [...items].sort((a, b) => (a.date < b.date ? 1 : -1));
  return {
    today: sorted.filter((i) => inPeriod(i.date, "today", today)), // 🔥 各引数に何が入っていいて、何をしているのか？
    week: sorted.filter((i) => inPeriod(i.date, "week", today)),
    month: sorted.filter((i) => inPeriod(i.date, "month", today)),
  };
}

// 学習時間を時間単位の文字列に変換
export function formatHours(minutes: number): string {
  // 分単位の数値を、時間単位の小数に変換（例: 30 → "0.5", 60 → "1"）
  return String(Math.round((minutes / 60) * 10) / 10);
}

// 「○時間○分」という形式の文字列に変換
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}分`;
  return m === 0 ? `${h}時間` : `${h}時間${m}分`;
}

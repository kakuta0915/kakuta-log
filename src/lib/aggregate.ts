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
  if (period === "today") return date === today;
  if (period === "week")
    return date >= startOfWeek(today) && date <= endOfWeek(today);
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
    today: sorted.filter((i) => inPeriod(i.date, "today", today)),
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

// ヒートマップ用のデータ型を定義
export interface HeatDay {
  date: Ymd;
  value: number;
  level: 0 | 1 | 2 | 3 | 4;
}

// 学習時間（分）を 4 段階に分類: 〜1h / 1〜3h / 3〜5h / 5h〜
export function LearnLevel(minutes: number): HeatDay["level"] {
  if (minutes <= 0) return 0;
  if (minutes <= 60) return 1;
  if (minutes <= 180) return 2;
  if (minutes <= 300) return 3;
  return 4;
}

// 学習記録を日付ごとに集計（sessions: 学習記録の配列）
export function LearnHeatDays(sessions: LearnSession[], today: Ymd): HeatDay[] {
  // 日付ごとの学習時間を保存（Ymd: 今日の日付, number: その日の学習時間の合計）
  const byDate = new Map<Ymd, number>();
  for (const s of sessions)
    // 指定した日付に保存されている学習時間を取得、無ければ 0 し、今回の記録の学習時間を加算して保存
    byDate.set(s.date, (byDate.get(s.date) ?? 0) + s.minutes);
  const days: HeatDay[] = [];
  // 過去 365 日分の日付を作成
  for (let i = 364; i >= 0; i--) {
    const date = addDays(today, -i);
    const value = byDate.get(date) ?? 0;
    days.push({ date, value, level: LearnLevel(value) });
  }
  return days;
}

// 指定した年の学習記録を日付ごとに集計
export function LearnHeatDaysByYear(
  sessions: LearnSession[],
  year: number,
): HeatDay[] {
  const byDate = new Map<Ymd, number>();

  for (const s of sessions) {
    byDate.set(s.date, (byDate.get(s.date) ?? 0) + s.minutes);
  }

  const days: HeatDay[] = [];

  for (
    let date = `${year}-01-01` as Ymd;
    date <= (`${year}-12-31` as Ymd);
    date = addDays(date, 1)
  ) {
    const value = byDate.get(date) ?? 0;
    days.push({ date, value, level: LearnLevel(value) });
  }

  return days;
}

// GitHub の活動データをヒートマップ用に変換
export function githubHeatDays(days: GhDay[]): HeatDay[] {
  return days.map((d) => ({ date: d.date, value: d.count, level: d.level }));
}

// 日曜始まりの週ごとの配列に並べ替える（先頭週は null で埋める）
export function toWeeks(days: HeatDay[]): (HeatDay | null)[][] {
  if (days.length === 0) return [];
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells: (HeatDay | null)[] = [...Array<null>(first).fill(null), ...days];
  const weeks: (HeatDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

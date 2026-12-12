import { diffDays, type Ymd } from "@/lib/date";
import {
  PROGRESS_ORDER,
  type FlatTask,
  type ParentTask,
  type TaskBase,
} from "@/lib/types";

export const TASK_COLORS = [
  "#2f9c86",
  "#3b63c9",
  "#b8497a",
  "#c98a2b",
  "#7c5fb0",
  "#4aa8de",
  "#7cb342",
  "#e04a3f",
];

// 期限 = 終了日（期間指定時）/ 開始日（開始日のみ指定時）
export function deadlineOf(
  t: Pick<TaskBase, "start" | "end">,
): Ymd | undefined {
  return t.end ?? t.start;
}

//  完了日（未設定なら期限で代替）
export function completedDateOf(t: TaskBase): Ymd | undefined {
  return t.completed ?? deadlineOf(t);
}

// 進捗 昇順 → 期限（asc: 近い順 / desc: 新しい順）→ 優先度（高い順）
export function compareTasks(
  a: TaskBase,
  b: TaskBase,
  deadlineOrder: "asc" | "desc" = "asc",
): number {
  const pa = PROGRESS_ORDER.indexOf(
    a.progress as (typeof PROGRESS_ORDER)[number],
  );
  const pb = PROGRESS_ORDER.indexOf(
    b.progress as (typeof PROGRESS_ORDER)[number],
  );
  if (pa !== pb) return pa - pb;
  const da = deadlineOf(a);
  const db = deadlineOf(b);
  if (da !== db) {
    if (!da) return 1;
    if (!db) return -1;
    return deadlineOrder === "asc" ? (da < db ? -1 : 1) : da < db ? 1 : -1;
  }
  return b.priority - a.priority;
}

export function flattenTasks(parents: ParentTask[]): FlatTask[] {
  return parents.flatMap((p) => [
    { ...p, kind: "親" as const },
    ...p.children.map((c) => ({
      ...c,
      kind: "子" as const,
      parentName: p.name,
    })),
  ]);
}

export function toFlat(
  t: TaskBase,
  kind: "親" | "子",
  parentName?: string,
): FlatTask {
  return { ...t, kind, parentName };
}

export const stars = (n: number) => (n > 0 ? "☆".repeat(n) : "-");

export function overlaps(
  t: Pick<TaskBase, "start" | "end">,
  rangeStart: Ymd,
  rangeEnd: Ymd,
): boolean {
  if (!t.start) return false;
  const end = t.end ?? t.start;
  return diffDays(end, rangeStart) >= 0 && diffDays(t.start, rangeEnd) <= 0;
}

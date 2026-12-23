// 指定した年の学習記録を取得する処理
"use server";

import { fetchLearnSessions } from "@/lib/notion";
import type { Ymd } from "@/lib/date";

export async function fetchLearnSessionsByYear(today: string, year: number) {
  const result = await fetchLearnSessions(today as Ymd, year);
  return result.sessions;
}

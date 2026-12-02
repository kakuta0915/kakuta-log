"use client";
import { useState } from "react";
import {
  formatDuration,
  formatHours,
  PERIOD_LABEL,
  type Period,
} from "@/lib/aggregate";
import { formatDate } from "@/lib/date";
import { EmptyMessage } from "../Primitives";

export interface SummaryRow {
  id: string;
  title: string;
  domain: string;
  category: string;
  date: string;
  minutes: number;
}

const PERIODS: Period[] = ["today", "week", "month"];

// 今日 / 今週 / 今月 のボタン + 選択期間の一覧。
// kind=output: 記事件数、kind=learning: 学習時間の合計
export function PeriodSummary({ kind, buckets }): {
  kind: "output" | "learning";
};

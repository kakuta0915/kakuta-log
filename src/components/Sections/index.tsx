// 各ページで共通のデータ付きセクション（サーバーコンポーネント）
import type { Loaded } from "@/lib/errors";
import { bucketByPeriod } from "@/lib/aggregate";
import { lastMonthKeys, monthKey } from "@/lib/date";
import type { GhDay, BlogArticle, ParentTask, LearnSession } from "@/lib/types";
import {
  ErrorMessage,
  PeriodSummary,
  SummaryRow,
  GithubActivity,
  LearningTimeActivity,
} from "@/components";
// import {
//   MonthlyBreakdown,
//   type MonthlyRecord,
// } from "@/components/monthly/MonthlyBreakdown";
import { TaskGantt } from "@/components/Tasks/TaskGantt";

export function OutputSummary({
  result,
  today,
}: {
  result: Loaded<BlogArticle[]>;
  today: string;
}) {
  if (!result.ok) return <ErrorMessage>{result.message}</ErrorMessage>;
  const rows: SummaryRow[] = result.data;
  return <PeriodSummary kind="output" buckets={bucketByPeriod(rows, today)} />;
}

export function LearningSummary({
  result,
  today,
}: {
  result: Loaded<LearnSession[]>;
  today: string;
}) {
  if (!result.ok) return <ErrorMessage>{result.message}</ErrorMessage>;
  const rows: SummaryRow[] = result.data;
  return (
    <PeriodSummary kind="learning" buckets={bucketByPeriod(rows, today)} />
  );
}

export function GithubSection({
  result,
  today,
}: {
  result: Loaded<{
    days: GhDay[];
    total: number;
    firstYear: number;
  }>;
  today: string;
}) {
  if (!result.ok) return <ErrorMessage>{result.message}</ErrorMessage>;

  return (
    <GithubActivity
      days={result.data.days}
      total={result.data.total}
      firstYear={result.data.firstYear}
      today={today}
    />
  );
}

export function LearnHeatSection({
  result,
  today,
}: {
  result: Loaded<{
    sessions: LearnSession[];
    firstYear: number;
  }>;
  today: string;
}) {
  if (!result.ok) return <ErrorMessage>{result.message}</ErrorMessage>;

  return (
    <LearningTimeActivity
      sessions={result.data.sessions}
      firstYear={result.data.firstYear}
      today={today}
    />
  );
}

export function TaskGanttSection({
  result,
  today,
}: {
  result: Loaded<ParentTask[]>;
  today: string;
}) {
  if (!result.ok) return <ErrorMessage>{result.message}</ErrorMessage>;
  return <TaskGantt parents={result.data} today={today} />;
}

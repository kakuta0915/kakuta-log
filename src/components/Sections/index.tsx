// 各ページで共通のデータ付きセクション（サーバーコンポーネント）
import type { Loaded } from "@/lib/errors";
import { bucketByPeriod } from "@/lib/aggregate";
import { lastMonthKeys, monthKey } from "@/lib/date";
import type { GhDay, BlogArticle, ParentTask, LearnSession } from "@/lib/types";
import { ErrorMessage } from "@/components/Ui/Primitives";
import { PeriodSummary, type SummaryRow } from "@/components/ui/PeriodSummary";
import { GithubActivity } from "@/components/activity/GithubActivity";
import { LearningTimeActivity } from "@/components/activity/LearningTimeActivity";
import {
  MonthlyBreakdown,
  type MonthlyRecord,
} from "@/components/monthly/MonthlyBreakdown";
import { TaskGantt } from "@/components/tasks/TaskGantt";

// 実装を最優先に進めてまずはアプリの完成を目指す

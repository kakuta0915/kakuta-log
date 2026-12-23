import { loadWith, type Loaded } from "./errors";
import { fetchBlogArticles } from "./microcms";
import { fetchLearnSessions, fetchFirstLearnYear, fetchTasks } from "./notion";
import { fetchContributions, fetchFirstCommitYear } from "./github";
import type { Ymd } from "./date";
import type { GhDay, BlogArticle, ParentTask, LearnSession } from "./types";

// ページから呼ぶサーバー側ローダー。
// 各 API からデータを取得し、失敗した場合はエラーとして扱う。
export function loadOutputs(today: Ymd): Promise<Loaded<BlogArticle[]>> {
  return loadWith("microCMS", () => fetchBlogArticles(today));
}

export function loadLearnSessions(today: Ymd): Promise<Loaded<LearnSession[]>> {
  return loadWith(
    "Notion(学習時間)",
    async () => (await fetchLearnSessions(today)).sessions,
  );
}

export function loadLearnSessionsByYear(
  today: Ymd,
  year: number,
): Promise<Loaded<{ sessions: LearnSession[]; firstYear: number }>> {
  return loadWith("Notion(学習時間)", async () => {
    const [result, firstYear] = await Promise.all([
      fetchLearnSessions(today, year),
      fetchFirstLearnYear(),
    ]);

    return {
      sessions: result.sessions,
      firstYear,
    };
  });
}

export function loadContributions(
  year: number,
): Promise<Loaded<{ days: GhDay[]; total: number; firstYear: number }>> {
  return loadWith("GitHub", async () => {
    const [contribution, firstYear] = await Promise.all([
      fetchContributions(year),
      fetchFirstCommitYear(),
    ]);

    return {
      ...contribution,
      firstYear,
    };
  });
}

export function loadTasks(): Promise<Loaded<ParentTask[]>> {
  return loadWith("Notion(タスク)", () => fetchTasks());
}

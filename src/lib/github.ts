import { HttpError } from "./errors";
import type { GhCommit, GhDay } from "./types";

// GitHub API にリクエストを送る際に必要なヘッダー情報を作成
function headers(): HeadersInit {
  const h: Record<string, string> = {
    // 受け取りたいデータの形式を指定
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN)
    h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

// 指定した年のコントリビューションを GitHub 公式 API から取得
export async function fetchContributions(
  year: number,
): Promise<{ days: GhDay[]; total: number }> {
  const user = process.env.GITHUB_USERNAME!;

  if (!process.env.GITHUB_TOKEN) {
    throw new Error("GITHUB_TOKEN が設定されていません。");
  }

  const from = new Date(Date.UTC(year, 0, 1));
  const to = new Date(Date.UTC(year + 1, 0, 1) - 1000);

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      query,
      variables: {
        login: user,
        from: from.toISOString(),
        to: to.toISOString(),
      },
    }),
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) throw new HttpError(res.status);

  const json = (await res.json()) as {
    data?: {
      user: {
        contributionsCollection: {
          contributionCalendar: {
            totalContributions: number;
            weeks: {
              contributionDays: {
                date: string;
                contributionCount: number;
                contributionLevel:
                  | "NONE"
                  | "FIRST_QUARTILE"
                  | "SECOND_QUARTILE"
                  | "THIRD_QUARTILE"
                  | "FOURTH_QUARTILE";
              }[];
            }[];
          };
        };
      } | null;
    };
    errors?: { message: string }[];
  };

  if (json.errors?.length) {
    throw new Error(
      `GitHub GraphQL API エラー: ${json.errors.map((e) => e.message).join(", ")}`,
    );
  }

  const calendar =
    json.data?.user?.contributionsCollection.contributionCalendar;

  if (!calendar) {
    throw new Error(
      "GitHub のコントリビューション情報を取得できませんでした。",
    );
  }

  const levels = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  } as const;

  const days: GhDay[] = calendar.weeks.flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: levels[day.contributionLevel],
    })),
  );

  return {
    days,
    total: calendar.totalContributions,
  };
}

// GitHub で最初にコントリビューションした年を取得
export async function fetchFirstCommitYear(): Promise<number> {
  const user = process.env.GITHUB_USERNAME!;

  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionYears
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      query,
      variables: {
        login: user,
      },
    }),
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) throw new HttpError(res.status);

  const json = (await res.json()) as {
    data?: {
      user: {
        contributionsCollection: {
          contributionYears: number[];
        };
      } | null;
    };
    errors?: { message: string }[];
  };

  if (json.errors?.length) {
    throw new Error(
      `GitHub GraphQL API エラー: ${json.errors.map((e) => e.message).join(", ")}`,
    );
  }

  const years = json.data?.user?.contributionsCollection.contributionYears;

  if (!years?.length) {
    throw new Error("コントリビューションの年を取得できませんでした。");
  }

  return Math.min(...years);
}

// 指定された日付のコミット情報を取得
export async function fetchCommitsOfDay(date: string): Promise<GhCommit[]> {
  const user = process.env.GITHUB_USERNAME!;
  const range = `${date}T00:00:00+09:00..${date}T23:59:59+09:00`;
  const q = `author:${user} author-date:${range}`;

  const res = await fetch(
    `https://api.github.com/search/commits?q=${encodeURIComponent(q)}&sort=author-date&order=desc&per_page=50`,
    {
      headers: headers(),
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(20_000),
    },
  );

  if (!res.ok) throw new HttpError(res.status);

  // API から取得したデータの形式を指定
  const json = (await res.json()) as {
    items: {
      sha: string;
      html_url: string;
      commit: { message: string; author: { date: string } };
      repository: { full_name: string; html_url: string };
    }[];
  };

  // アプリで使いやすい形式に変換
  return json.items.map((i) => ({
    sha: i.sha.slice(0, 7),
    repo: i.repository.full_name,
    repoUrl: i.repository.html_url,
    url: i.html_url,
    message: i.commit.message.split("\n")[0],
    time: i.commit.author.date,
  }));
}

/* 補足
・!: TypeScript に対して「この値は undefined や null ではない」と伝える記号
・author:${user}: 指定したユーザーが作成者であるコミット。
・author-date:${range}: 指定した日時の範囲内に作成されたコミット。
*/

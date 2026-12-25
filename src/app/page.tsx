import { Suspense } from "react";
import { connection } from "next/server";

import {
  PageTitle,
  SectionHeading,
  ErrorMessage,
  EmptyMessage,
  Hint,
  LearningSummary,
  OutputSummary,
  GithubSection,
  LearnHeatSection,
  TaskGanttSection,
} from "@/components";

import {
  loadOutputs,
  loadLearnSessions,
  loadLearnSessionsByYear,
  loadContributions,
  loadTasks,
} from "@/lib/data";
import { todayJst } from "@/lib/date";
import { getSessionSafe } from "@/lib/session";

export default function Home() {
  return (
    // Cache Components が有効な場合、Date.now() や動的なデータ取得を伴う処理を <Suspense> で囲む必要がある
    <Suspense fallback={<div>読み込み中...</div>}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();

  const today = todayJst();
  const session = await getSessionSafe();
  const authed = Boolean(session);
  const currentYear = Number(today.slice(0, 4));

  const [outputs, learn, learnActivity, github, tasks] = await Promise.all([
    loadOutputs(today),
    loadLearnSessions(today),
    loadLearnSessionsByYear(today, currentYear),
    loadContributions(currentYear),
    authed ? loadTasks() : Promise.resolve(null), // タスクは認証済みの場合のみ取得・表示する
  ]);

  return (
    <>
      <PageTitle sub="学習状況やタスクを確認できます">ホーム画面</PageTitle>

      <SectionHeading id="output">アウトプットセクション</SectionHeading>
      <OutputSummary result={outputs} today={today} />

      <SectionHeading id="learning-time-heading">直近の学習時間</SectionHeading>
      <LearningSummary result={learn} today={today} />

      <SectionHeading id="activity">活動状況セクション</SectionHeading>
      <GithubSection result={github} today={today} />

      {/* 🔥 スタイル調整中 */}

      <LearnHeatSection result={learnActivity} today={today} />

      {/* 🔥🔥 タスクリスト 🔥🔥 */}
      {tasks && (
        <>
          <SectionHeading id="task-heading">タスク</SectionHeading>
          <TaskGanttSection result={tasks} today={today} />
        </>
      )}
    </>
  );
}

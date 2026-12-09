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
} from "@/components";

import {
  loadOutputs,
  loadLearnSessions,
  loadContributions,
  loadTasks,
} from "@/lib/data";
import { todayJst } from "@/lib/date";
import { getSessionSafe } from "@/lib/session";

export default async function Home() {
  const today = todayJst();
  const session = await getSessionSafe();
  const authed = Boolean(session);

  const [outputs, learn, github, tasks] = await Promise.all([
    loadOutputs(today),
    loadLearnSessions(today),
    loadContributions(),
    // タスクは認証済みの場合のみ取得・表示する
    authed ? loadTasks() : Promise.resolve(null),
  ]);
  return (
    <>
      <PageTitle sub="学習状況やタスクを確認できます">ホーム画面</PageTitle>

      {/* 🔥🔥 アウトプット 🔥🔥 */}
      <SectionHeading id="output">アウトプットセクション</SectionHeading>
      <OutputSummary result={outputs} today={today} />

      <SectionHeading id="learning-time-heading">直近の学習時間</SectionHeading>
      <LearningSummary result={learn} today={today} />

      {/* 🔥🔥 ヒートマップ 🔥🔥 */}
      <SectionHeading id="activity">活動状況セクション</SectionHeading>
      <section>
        <h3>GitHub の活動</h3>
        <GithubSection result={github} today={today} />
      </section>
      <section>
        <h3>学習時間の記録</h3>
        <LearnHeatSection result={learn} today={today} />
      </section>

      <SectionHeading id="tasks">タスクリストセクション</SectionHeading>
      <ErrorMessage>エラーメッセージの表示確認</ErrorMessage>
      <EmptyMessage>データがない場合の表示確認</EmptyMessage>
      <Hint>補足情報の表示確認</Hint>
    </>
  );
}

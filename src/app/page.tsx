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
} from "@/components";
import { loadOutputs, loadLearnSessions, loadTasks } from "@/lib/data";
import { todayJst } from "@/lib/date";
import { getSessionSafe } from "@/lib/session";

export default async function Home() {
  await connection();
  const today = todayJst();
  const session = await getSessionSafe();
  const authed = Boolean(session);

  const [outputs, learn, github, tasks] = await Promise.all([
    loadOutputs(today),
    loadLearnSessions(today),
    // loadContributions(today),
    // タスクは認証済みの場合のみ取得・表示する
    authed ? loadTasks(today) : Promise.resolve(null),
  ]);
  return (
    <>
      <h1 className="bg-accent py-5 mb-5">ホーム画面</h1>
      <div className="bg-amber py-5 mb-5">アウトプットセクション</div>
      <div className="bg-coral py-5 mb-5">今日のアウトプットセクション</div>
      <div className="bg-sky py-5 mb-5">活動状況セクション</div>
      <div className="bg-danger py-5 mb-5">タスクリストセクション</div>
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

      <SectionHeading id="tasks">タスクリストセクション</SectionHeading>
      <ErrorMessage>エラーメッセージの表示確認</ErrorMessage>
      <EmptyMessage>データがない場合の表示確認</EmptyMessage>
      <Hint>補足情報の表示確認</Hint>
    </>
  );
}

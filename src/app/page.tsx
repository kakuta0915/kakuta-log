import {
  PageTitle,
  SectionHeading,
  Card,
  ErrorMessage,
  EmptyMessage,
  Hint,
} from "@/components";

export default async function Home() {
  return (
    <>
      <h1 className="bg-accent py-5 mb-5">ホーム画面</h1>
      <div className="bg-amber py-5 mb-5">アウトプットセクション</div>
      <div className="bg-coral py-5 mb-5">今日のアウトプットセクション</div>
      <div className="bg-sky py-5 mb-5">活動状況セクション</div>
      <div className="bg-danger py-5 mb-5">タスクリストセクション</div>

      <PageTitle sub="学習状況やタスクを確認できます">ホーム画面</PageTitle>

      <SectionHeading id="output">アウトプットセクション</SectionHeading>
      <Card>アウトプットセクション</Card>

      <SectionHeading id="today-output">
        今日のアウトプットセクション
      </SectionHeading>
      <Card>今日のアウトプットセクション</Card>

      <SectionHeading id="activity">活動状況セクション</SectionHeading>
      <Card>活動状況セクション</Card>

      <SectionHeading id="tasks">タスクリストセクション</SectionHeading>
      <Card>タスクリストセクション</Card>

      <ErrorMessage>エラーメッセージの表示確認</ErrorMessage>

      <EmptyMessage>データがない場合の表示確認</EmptyMessage>

      <Hint>補足情報の表示確認</Hint>
    </>
  );
}

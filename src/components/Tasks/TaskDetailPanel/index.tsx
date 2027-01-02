import { formatDate } from "@/lib/date";
import type { FlatTask } from "@/lib/types";
import { deadlineOf, stars } from "../Utils";

export function TaskDetailPanel({ task }: { task: FlatTask }) {
  const period = task.start
    ? task.end
      ? `${formatDate(task.start)} 〜 ${formatDate(task.end)}`
      : formatDate(task.start)
    : "未設定";
  const deadline = deadlineOf(task);
  const rows: [string, string][] = [
    ["タスク種別", task.kind + "タスク"],
    ["実行期間", period],
    ["期限", deadline ? formatDate(deadline) : "未設定"],
    ["進捗", task.progress || "-"],
    ["優先度", stars(task.priority)],
    [
      "カテゴリ",
      task.category
        ? `${task.category}${task.domain ? `（${task.domain}）` : ""}`
        : "-",
    ],
    ["完了日", task.completed ? formatDate(task.completed) : "-"],
  ];
  if (task.parentName) rows.splice(1, 0, ["親タスク", task.parentName]);

  return (
    <div className="fade-in rounded-card border border-accent/50 bg-surface p-2">
      <h4 className="mb-3 font-bold lg:text-base">{task.name}</h4>
      <dl className="grid grid-cols-[6rem_1fr] gap-x-2 gap-y-2.5">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted lg:text-base">{k}</dt>
            <dd className="text-base">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

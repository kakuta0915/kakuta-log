"use client";
import { useState } from "react";
import { githubHeatDays, toWeeks } from "@/lib/aggregate";
import type { GhCommit, GhDay } from "@/lib/types";
import { EmptyMessage, ErrorMessage, Hint, Heatmap } from "@/components";

type Detail =
  | { state: "idle" }
  | { state: "loading"; date: string }
  | { state: "ok"; date: string; items: GhCommit[] }
  | { state: "error"; date: string; message: string };

export function GithubActivity({
  days: initialDays,
  firstYear,
  today,
  total: initialTotal,
}: {
  days: GhDay[];
  firstYear: number;
  today: string;
  total: number;
}) {
  const currentYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const [days, setDays] = useState(initialDays);
  const [total, setTotal] = useState(initialTotal);
  const [yearLoading, setYearLoading] = useState(false);
  const [yearError, setYearError] = useState("");
  const [detail, setDetail] = useState<Detail>({ state: "idle" });

  const weeks = toWeeks(githubHeatDays(days));
  const selected = detail.state === "idle" ? null : detail.date;

  const years = Array.from(
    { length: currentYear - firstYear + 1 },
    (_, i) => currentYear - i,
  );

  async function selectYear(nextYear: number) {
    if (nextYear === year || yearLoading) return;

    setYearLoading(true);
    setYearError("");
    setDetail({ state: "idle" });

    try {
      const res = await fetch(`/api/github/year?year=${nextYear}`);
      const json = (await res.json()) as {
        ok: boolean;
        days?: GhDay[];
        total?: number;
        message?: string;
      };

      if (!json.ok) throw new Error(json.message);

      setDays(json.days ?? []);
      setTotal(json.total ?? 0);
      setYear(nextYear);
    } catch (e) {
      setYearError(
        e instanceof Error && e.message ? e.message : "通信に失敗しました。",
      );
    } finally {
      setYearLoading(false);
    }
  }

  async function select(date: string) {
    setDetail({ state: "loading", date });

    try {
      const res = await fetch(`/api/github/day?date=${date}`);
      const json = (await res.json()) as {
        ok: boolean;
        items?: GhCommit[];
        message?: string;
      };

      if (!json.ok) throw new Error(json.message);

      setDetail({
        state: "ok",
        date,
        items: json.items ?? [],
      });
    } catch (e) {
      setDetail({
        state: "error",
        date,
        message:
          e instanceof Error && e.message ? e.message : "通信に失敗しました。",
      });
    }
  }

  return (
    <section
      id="github-activity"
      className="p-4 md:max-lg:p-4 lg:p-5 mb-5 rounded-card border border-line bg-surface"
    >
      <h3 className="text-base md:max-lg:text-lg lg:text-xl font-bold mb-3 md:max-lg:mb-4 lg:mb-5">
        GitHub の活動
      </h3>

      <div className="mb-3 flex flex-wrap gap-2">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => selectYear(y)}
            disabled={yearLoading}
            className={`rounded-md border px-3 py-1.5 text-sm md:max-lg:text-base lg:text-base transition-colors ${
              year === y
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface2 text-muted hover:border-accent hover:text-fg"
            } disabled:cursor-wait disabled:opacity-50`}
          >
            {y}
          </button>
        ))}
      </div>
      <p className="mb-4 md:max-lg:mb-5 lg:mb-6 text-base text-muted">
        {year}年: <span className="font-bold text-base text-fg">{total}</span>{" "}
        コミット
      </p>

      {yearError && <ErrorMessage>{yearError}</ErrorMessage>}

      {yearLoading ? (
        <Hint>{year} 年の活動を取得中…</Hint>
      ) : (
        <Heatmap
          weeks={weeks}
          variant="github"
          selected={selected}
          today={today}
          onSelect={select}
          describe={(d) => `${d.date}: ${d.value}件`}
        />
      )}

      <div className="mt-4">
        {detail.state === "idle" && (
          <Hint>日付をクリックすると、その日の GitHub 活動を表示します。</Hint>
        )}
        {detail.state === "loading" && (
          <Hint>{detail.date} の活動を取得中…</Hint>
        )}
        {detail.state === "error" && (
          <ErrorMessage>{detail.message}</ErrorMessage>
        )}
        {detail.state === "ok" &&
          (detail.items.length === 0 ? (
            <EmptyMessage>該当する GitHub の活動がありません。</EmptyMessage>
          ) : (
            <div className="fade-in">
              <h3 className="mb-4 font-bold">
                {detail.date} のコミット（{detail.items.length}件）
              </h3>
              <div className="overflow-x-auto rounded-card border border-line bg-surface">
                <ul className="min-w-160">
                  {detail.items.map((c) => (
                    <li
                      key={c.sha + c.repo}
                      className="flex flex-nowrap items-baseline gap-x-3 border-b border-line px-4 py-3 last:border-b-0"
                    >
                      <span className="shrink-0 text-sky">{c.repo}</span>
                      <span
                        className="min-w-0 flex-1 truncate"
                        title={c.message}
                      >
                        {c.message}
                      </span>
                      <span className="shrink-0 text-muted">{c.sha}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}

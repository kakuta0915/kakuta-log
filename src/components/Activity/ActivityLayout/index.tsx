// 外枠・タイトル・年選択・年間サマリー・ヒートマップの配置
import type { ReactNode } from "react";

type ActivityLayoutProps = {
  id: string;
  title: string;
  yearSelector: ReactNode;
  summary?: ReactNode;
  children: ReactNode;
  detail?: ReactNode;
};

export function ActivityLayout({
  id,
  title,
  yearSelector,
  summary,
  children,
}: ActivityLayoutProps) {
  return (
    <section
      id={id}
      className="mb-5 rounded-card border border-line bg-surface p-4 md:max-lg:p-4 lg:p-5"
    >
      <h3 className="mb-3 text-base font-bold md:max-lg:mb-4 md:max-lg:text-lg lg:mb-5 lg:text-xl">
        {title}
      </h3>
      {yearSelector}
      {summary}
      {children}
    </section>
  );
}

import type { ReactNode } from "react";

// 保留（後で使う可能性あり。）
export function PageTitle({
  children,
  sub,
}: {
  children: ReactNode;
  sub?: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
        {children}
      </h1>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}

export function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      // 🔥🔥🔥🔥🔥🔥今ここ🔥🔥🔥🔥🔥🔥
      className="font-bold text-xl md:max-lg:text-2xl lg:text-3xl"
      // className="mb-3 mt-10 flex items-center gap-3  font-bold first:mt-0"
    >
      <span className="h-5 w-1 rounded-full bg-accent" />
      {children}
    </h2>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-card border border-line bg-surface p-4 sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
    >
      {children}
    </p>
  );
}

export function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
      {children}
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="px-1 py-3 text-sm text-muted">{children}</p>;
}

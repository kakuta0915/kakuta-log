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
    <div className="mb-7 md:max-lg:mb-8">
      <h1 className="font-extrabold text-2xl md:max-lg:text-3xl lg:text-4xl">
        {children}
      </h1>
      {sub && <p className="mt-1 md:max-lg:mt-2 lg:mt-2 text-muted">{sub}</p>}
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
      className="flex items-center gap-3 font-bold text-xl md:max-lg:text-2xl lg:text-3xl mt-6 md:max-lg:mt-7 lg:mt-8 mb-4 md:max-lg:mb-5 lg:mb-5"
    >
      <span className="self-stretch w-2.5 bg-accent" />
      {children}
    </h2>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-base md:max-lg:text-base lg:text-lg text-danger"
    >
      {children}
    </p>
  );
}

export function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-base md:max-lg:text-base lg:text-lg text-muted">
      {children}
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="px-1 py-3 text-sm md:max-lg:text-sm lg:text-base text-muted">
      {children}
    </p>
  );
}

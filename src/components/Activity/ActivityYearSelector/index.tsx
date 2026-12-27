type ActivityYearSelectorProps = {
  years: number[];
  selectedYear: number;
  onChange: (year: number) => void;
  disabled?: boolean;
};

export function ActivityYearSelector({
  years,
  selectedYear,
  onChange,
  disabled = false,
}: ActivityYearSelectorProps) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {years.map((year) => (
        <button
          key={year}
          type="button"
          onClick={() => onChange(year)}
          disabled={disabled}
          aria-pressed={selectedYear === year}
          className={`rounded-md border px-3 py-1.5 text-sm md:max-lg:text-base lg:text-base transition-colors ${
            selectedYear === year
              ? "border-accent bg-accent text-white"
              : "border-line bg-surface2 text-muted hover:border-accent hover:text-fg"
          } disabled:cursor-wait disabled:opacity-50`}
        >
          {year}
        </button>
      ))}
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import { useT } from "@/components/site/shared";
import type { Tournament } from "./data";

/** Day/month set large, year underneath: events are found by when they happened. */
export function EventDate({ date, className = "" }: { date: string; className?: string }) {
  const [year, month, day] = date.split("-");
  return (
    <time dateTime={date} className={`block leading-none font-bold tabular-nums ${className}`}>
      {day}/{month}
      <span className="mt-[0.35em] block text-[0.42em] font-medium">{year}</span>
    </time>
  );
}

export function Facts({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className="grid gap-x-10 gap-y-5 rounded-2xl bg-blush p-6 min-[680px]:grid-cols-2 min-[680px]:p-8">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[0.9375rem]">{label}</dt>
          <dd className="mt-0.5 text-[1.0625rem] leading-snug font-bold text-oxblood">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EventSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h3 className="text-[1.375rem] leading-snug font-bold text-oxblood">{title}</h3>
      <div className="mt-4 max-w-[66ch] space-y-4 font-read text-[1.125rem] leading-[1.7]">{children}</div>
    </section>
  );
}

const steps = [
  { key: "first", place: 1, block: "h-[132px] bg-oxblood text-cream", order: "min-[560px]:order-2" },
  { key: "second", place: 2, block: "h-[92px] bg-ruby text-cream", order: "min-[560px]:order-1" },
  { key: "third", place: 3, block: "h-[62px] bg-rose text-wine", order: "min-[560px]:order-3" },
] as const;

export function Podium({ results }: { results: NonNullable<Tournament["results"]> }) {
  const t = useT();
  const filled = steps.filter((step) => results[step.key]);

  if (filled.length === 1) {
    return (
      <div className="on-dark flex flex-wrap items-baseline gap-x-6 gap-y-1 rounded-2xl rounded-tl-[48px] bg-oxblood px-8 py-7 text-cream">
        <span>{t("Vô địch", "Champion")}</span>
        <strong className="text-[1.625rem] leading-tight">{results.first}</strong>
      </div>
    );
  }

  return (
    <ol className="grid max-w-[640px] items-end gap-3 min-[560px]:grid-cols-3 min-[560px]:gap-0">
      {filled.map((step) => (
        <li
          key={step.key}
          className={`flex items-center gap-4 min-[560px]:flex-col min-[560px]:gap-3 ${step.order}`}
        >
          <span className="order-2 text-[1.0625rem] leading-snug font-bold text-balance text-oxblood min-[560px]:order-1 min-[560px]:px-2 min-[560px]:text-center">
            {results[step.key]}
          </span>
          <span
            className={`order-1 flex shrink-0 items-center justify-center text-[1.75rem] font-bold max-[559px]:size-14 max-[559px]:rounded-xl min-[560px]:order-2 min-[560px]:w-full min-[560px]:rounded-t-lg min-[560px]:text-[2.25rem] ${step.block}`}
          >
            {step.place}
          </span>
        </li>
      ))}
    </ol>
  );
}

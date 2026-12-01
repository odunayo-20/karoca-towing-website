import { fill } from "@/lib/admin/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Jobs per day as bars. Plain SVG: no chart library, and the same numbers are
 * available to screen readers as a table.
 */
export function DailyBars({
  data,
  text,
}: {
  data: { day: string; label: string; count: number }[];
  text: { ariaLabel: string; caption: string; day: string; jobs: string };
}) {
  const max = Math.max(1, ...data.map((item) => item.count));
  const width = 560;
  const height = 160;
  const gap = 8;
  const bar = (width - gap * (data.length - 1)) / data.length;
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <figure className="px-4 pt-3 pb-4">
      <svg
        viewBox={`0 0 ${width} ${height + 22}`}
        role="img"
        aria-label={fill(text.ariaLabel, { days: data.length, total })}
        className="h-auto w-full"
      >
        {[0, 0.5, 1].map((line) => (
          <line
            key={line}
            x1="0"
            x2={width}
            y1={height - line * height}
            y2={height - line * height}
            className="stroke-border"
            strokeDasharray={line === 0 ? undefined : "3 4"}
          />
        ))}
        {data.map((item, index) => {
          const h = Math.max(item.count === 0 ? 2 : 4, (item.count / max) * (height - 8));
          const x = index * (bar + gap);
          const last = index === data.length - 1;
          return (
            <g key={item.day}>
              <rect
                x={x}
                y={height - h}
                width={bar}
                height={h}
                rx="3"
                className={cn(last ? "fill-primary" : item.count === 0 ? "fill-border" : "fill-ink")}
              />
              {item.count > 0 ? (
                <text x={x + bar / 2} y={height - h - 5} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                  {item.count}
                </text>
              ) : null}
              {index === 0 || index === Math.floor(data.length / 2) || last ? (
                <text
                  x={index === 0 ? x : last ? x + bar : x + bar / 2}
                  y={height + 16}
                  textAnchor={index === 0 ? "start" : last ? "end" : "middle"}
                  className="fill-muted-foreground text-[10px]"
                >
                  {item.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        <table>
          <caption>{text.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{text.day}</th>
              <th scope="col">{text.jobs}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.day}>
                <th scope="row">{item.label}</th>
                <td>{item.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}

/** Labelled horizontal bars, for a breakdown that adds up to a whole. */
export function BreakdownBars({ items }: { items: { label: string; count: number }[] }) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  if (total === 0) return null;
  const max = Math.max(...items.map((item) => item.count));
  return (
    <ul className="flex flex-col gap-3 p-4">
      {items.map((item) => (
        <li key={item.label} className="flex flex-col gap-1">
          <span className="flex items-baseline justify-between gap-2 text-sm">
            <span>{item.label}</span>
            <span className="tabular-nums text-muted-foreground">
              {item.count} · {Math.round((item.count / total) * 100)}%
            </span>
          </span>
          <span className="h-2 overflow-hidden rounded-full bg-muted">
            <span className="block h-full rounded-full bg-ink" style={{ width: `${(item.count / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

import type { ReactNode } from "react";

import { fill } from "@/lib/admin/i18n/config";
import { arrivalBinCount, arrivalBinSize } from "@/lib/admin/analytics-summary";

/**
 * Charts for the analytics page. Plain SVG, rendered on the server: no chart
 * library, hover text through <title>, and every chart offers its numbers as a
 * table underneath for keyboard and screen reader users.
 */

/** The numbers behind a chart, folded away until asked for. */
export function ChartTable({ summary, head, rows }: { summary: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <details className="border-t border-border px-4 py-2 text-sm">
      <summary className="min-h-9 cursor-pointer py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">{summary}</summary>
      <div className="max-h-72 overflow-auto pb-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground">
              {head.map((cell, index) => (
                <th key={cell} scope="col" className={index === 0 ? "py-1.5 text-start font-medium" : "py-1.5 text-end font-medium"}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-t border-border">
                {row.map((cell, column) =>
                  column === 0 ? (
                    <th key={column} scope="row" className="py-1.5 text-start font-normal">{cell}</th>
                  ) : (
                    <td key={column} className="py-1.5 text-end tabular-nums">{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** A top value for an axis that is a round number at or above the data. */
function niceTop(max: number) {
  if (max <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(max));
  for (const factor of [1, 2, 2.5, 5, 10]) if (factor * step >= max) return factor * step;
  return max;
}

/** Two lines over the days of the period. */
export function RequestsLine({
  days,
  text,
}: {
  days: { day: string; label: string; requests: number; completed: number }[];
  text: { ariaLabel: string; requests: string; completed: string };
}) {
  const width = 640;
  const height = 220;
  const margin = { left: 34, right: 8, top: 10, bottom: 24 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const top = niceTop(Math.max(0, ...days.map((day) => day.requests)));
  const x = (index: number) => margin.left + (days.length < 2 ? 0 : (index * innerWidth) / (days.length - 1));
  const y = (value: number) => margin.top + innerHeight - (value / top) * innerHeight;
  const path = (key: "requests" | "completed") =>
    days.map((day, index) => `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(day[key]).toFixed(1)}`).join("");
  const labelled = new Set([0, Math.floor((days.length - 1) / 2), days.length - 1]);

  return (
    <div className="px-4 pt-3 pb-3">
      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-0.5 w-4 bg-ink" />{text.requests}</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-0.5 w-4 border-t-2 border-dashed border-blue-600" />{text.completed}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={fill(text.ariaLabel, { days: days.length })} className="h-auto w-full">
        {[0, 1, 2, 3, 4].map((line) => {
          const value = (top * line) / 4;
          return (
            <g key={line}>
              <line x1={margin.left} x2={width - margin.right} y1={y(value)} y2={y(value)} className="stroke-border" />
              <text x={margin.left - 6} y={y(value) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{value}</text>
            </g>
          );
        })}
        <path d={path("requests")} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-ink" />
        <path d={path("completed")} fill="none" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round" className="stroke-blue-600" />
        {days.map((day, index) => (
          <g key={day.day}>
            {labelled.has(index) ? (
              <text
                x={x(index)}
                y={height - 6}
                textAnchor={index === 0 ? "start" : index === days.length - 1 ? "end" : "middle"}
                className="fill-muted-foreground text-[11px]"
              >
                {day.label}
              </text>
            ) : null}
            <rect x={x(index) - innerWidth / days.length / 2} y={margin.top} width={innerWidth / days.length} height={innerHeight} fill="transparent">
              <title>{`${day.label}: ${text.requests} ${day.requests}, ${text.completed} ${day.completed}`}</title>
            </rect>
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Arrival times in five-minute bars, with the median marked. */
export function ArrivalHistogram({
  bins,
  median,
  text,
}: {
  bins: { from: number; count: number }[];
  median: number | null;
  text: { ariaLabel: string; median: string; minutes: string; jobs: string; orMore: string };
}) {
  const width = 640;
  const height = 220;
  const margin = { left: 34, right: 8, top: 18, bottom: 40 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const top = niceTop(Math.max(0, ...bins.map((bin) => bin.count)));
  const slot = innerWidth / bins.length;
  const labelOf = (from: number) => (from === (arrivalBinCount - 1) * arrivalBinSize ? fill(text.orMore, { n: from }) : `${from}–${from + arrivalBinSize}`);
  const medianX = median === null ? null : margin.left + (Math.min(median, arrivalBinCount * arrivalBinSize) / (arrivalBinCount * arrivalBinSize)) * innerWidth;

  return (
    <div className="px-4 pt-3 pb-3">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text.ariaLabel} className="h-auto w-full">
        {[0, 1, 2, 3, 4].map((line) => {
          const value = (top * line) / 4;
          const y = margin.top + innerHeight - (value / top) * innerHeight;
          return (
            <g key={line}>
              <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} className="stroke-border" />
              <text x={margin.left - 6} y={y + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{value}</text>
            </g>
          );
        })}
        {bins.map((bin, index) => {
          const barHeight = (bin.count / top) * innerHeight;
          return (
            <g key={bin.from}>
              <rect x={margin.left + index * slot + 3} y={margin.top + innerHeight - barHeight} width={slot - 6} height={barHeight} rx="3" className="fill-ink">
                <title>{`${labelOf(bin.from)} ${text.minutes.toLowerCase()}: ${bin.count} ${text.jobs.toLowerCase()}`}</title>
              </rect>
              <text x={margin.left + index * slot + slot / 2} y={height - 22} textAnchor="middle" className="fill-muted-foreground text-[10px]">{labelOf(bin.from)}</text>
            </g>
          );
        })}
        {medianX === null ? null : (
          <g>
            <line x1={medianX} x2={medianX} y1={margin.top - 4} y2={margin.top + innerHeight} strokeWidth="2" strokeDasharray="5 4" className="stroke-primary" />
            <text x={medianX + 6} y={margin.top + 6} className="fill-foreground text-[11px] font-semibold">{fill(text.median, { n: Math.round(median ?? 0) })}</text>
          </g>
        )}
        <text x={margin.left + innerWidth / 2} y={height - 4} textAnchor="middle" className="fill-muted-foreground text-[11px]">{text.minutes}</text>
      </svg>
    </div>
  );
}

const heatOpacity = [0.06, 0.25, 0.5, 0.75, 1];

/** Requests by weekday and hour; the darker the cell, the more requests. */
export function DemandHeatmap({
  grid,
  weekdays,
  text,
}: {
  grid: number[][];
  weekdays: string[];
  text: { ariaLabel: string; fewer: string; more: string; cell: string };
}) {
  const left = 40;
  const cell = 24;
  const rowHeight = 24;
  const width = left + cell * 24;
  const height = rowHeight * 7 + 20;
  const max = Math.max(1, ...grid.flat());
  const level = (value: number) => (value === 0 ? 0 : Math.min(4, 1 + Math.floor((value / max) * 3.999)));

  return (
    <div className="px-4 pt-3 pb-3">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text.ariaLabel} className="h-auto w-full min-w-[34rem]">
          {grid.map((row, day) => (
            <g key={day}>
              <text x="0" y={day * rowHeight + 16} className="fill-foreground text-[11px]">{weekdays[day]}</text>
              {row.map((value, hour) => (
                <rect
                  key={hour}
                  x={left + hour * cell + 1}
                  y={day * rowHeight + 1}
                  width={cell - 2}
                  height={rowHeight - 2}
                  rx="3"
                  className="fill-ink"
                  fillOpacity={heatOpacity[level(value)]}
                >
                  <title>{fill(text.cell, { day: weekdays[day], hour: String(hour).padStart(2, "0"), n: value })}</title>
                </rect>
              ))}
            </g>
          ))}
          {Array.from({ length: 8 }, (_, index) => index * 3).map((hour) => (
            <text key={hour} x={left + hour * cell + cell / 2} y={height - 5} textAnchor="middle" className="fill-muted-foreground text-[10px]">
              {String(hour).padStart(2, "0")}
            </text>
          ))}
        </svg>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        {text.fewer}
        {heatOpacity.map((opacity) => (
          <span key={opacity} aria-hidden="true" className="size-3 rounded-sm bg-ink" style={{ opacity }} />
        ))}
        {text.more}
      </div>
    </div>
  );
}

/** Steps of a funnel as bars, each with its share of the first step and of the step before. */
export function FunnelBars({
  steps,
  text,
}: {
  steps: { label: string; count: number }[];
  text: { ofVisits: string; ofStepBefore: string; start: string };
}) {
  const first = Math.max(1, steps[0]?.count ?? 1);
  return (
    <ol className="flex flex-col gap-3 p-4">
      {steps.map((step, index) => {
        const before = steps[index - 1]?.count;
        return (
          <li key={step.label} className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-2 text-sm">
              <span>{step.label}</span>
              <span className="tabular-nums text-muted-foreground">
                {step.count} · {fill(text.ofVisits, { percent: Math.round((step.count / first) * 100) })}
              </span>
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.min(100, (step.count / first) * 100)}%` }} />
            </span>
            <span className="text-xs text-muted-foreground">
              {before === undefined ? text.start : fill(text.ofStepBefore, { percent: before === 0 ? 0 : Math.round((step.count / before) * 100) })}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

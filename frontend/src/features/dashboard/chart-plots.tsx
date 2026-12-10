"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import type { Analytics } from "./analytics-api";
import { formatAnalyticsDate, formatAnalyticsTick } from "./analytics-dates";

const number = new Intl.NumberFormat("en");
const axisTick = { fill: "var(--secondary-strong)", fontSize: 12 };
const tooltipStyle = { backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 13 };
const chartMargin = { top: 10, right: 12, bottom: 0, left: 0 };
const conditionColors = ["var(--primary-action)", "var(--analytics)", "#7663a7", "#aa691e", "#357a9c", "#687da4", "#8193a4"];

function formatCount(value: unknown) {
  return typeof value === "number" ? number.format(value) : String(value ?? "");
}

export function RegistrationPlot({ series, kind }: { series: Analytics["trends"]; kind: "patients" | "doctors" }) {
  const patient = kind === "patients";
  const Chart = patient ? AreaChart : LineChart;
  const color = patient ? "var(--analytics)" : "var(--primary-action)";
  const label = patient ? "Patients" : "Doctors";
  const dot = series.length === 1 ? { r: 4, fill: color } : false;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={40}>
      <Chart data={series} margin={chartMargin} accessibilityLayer aria-label={`${label} registered per UTC day`}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} tickMargin={10} minTickGap={22} interval="preserveStartEnd" tickFormatter={formatAnalyticsTick} />
        <YAxis width={40} axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} labelFormatter={(value) => typeof value === "string" ? formatAnalyticsDate(value) : ""} formatter={(value) => [formatCount(value), label]} />
        {patient ? (
          <Area type="linear" dataKey="patients" name="Patients" stroke={color} strokeWidth={2.25} fill={color} fillOpacity={0.12} dot={dot} activeDot={{ r: 4 }} isAnimationActive={false} />
        ) : (
          <Line type="linear" dataKey="doctors" name="Doctors" stroke={color} strokeWidth={2.25} dot={dot} activeDot={{ r: 4 }} isAnimationActive={false} />
        )}
      </Chart>
    </ResponsiveContainer>
  );
}

const doctorLabel = ({ name }: Analytics["topDoctors"]["rows"][number]) => name ?? "Doctor unavailable";

export function DoctorBreakdownPlot({ rows }: { rows: Analytics["topDoctors"]["rows"] }) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={40}>
      <BarChart data={rows} layout="vertical" margin={chartMargin} accessibilityLayer aria-label="Patient registrations grouped by doctor">
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={axisTick} />
        <YAxis type="category" dataKey={doctorLabel} width={128} axisLine={false} tickLine={false} tick={axisTick}
          tickFormatter={(value: string) => value.length > 18 ? `${value.slice(0, 17).trimEnd()}…` : value} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} formatter={(value) => [formatCount(value), "Patients"]} />
        <Bar dataKey="count" name="Patients" fill="var(--primary-action)" radius={[0, 5, 5, 0]} maxBarSize={19} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function conditionLabel({ condition, isRemainder }: Analytics["conditions"][number]) {
  return isRemainder ? `${condition} (combined)` : condition;
}

export function ConditionsBreakdownPlot({ rows }: { rows: Analytics["conditions"] }) {
  return (
    <div className="grid h-full min-w-0 grid-rows-[150px_minmax(0,1fr)] gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:grid-rows-1 sm:items-center">
      <div className="h-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={40}>
          <PieChart accessibilityLayer aria-label="Patient counts grouped by condition">
            <Pie data={rows} dataKey="count" nameKey={conditionLabel} innerRadius="57%" outerRadius="82%" stroke="var(--card)" isAnimationActive={false}>
              {rows.map(({ condition }, index) => <Cell key={`${condition}-${index}`} fill={conditionColors[index % conditionColors.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [formatCount(value), String(name)]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul tabIndex={0} aria-label="Condition counts" className="grid max-h-full min-w-0 content-start gap-2 overflow-y-auto rounded-sm px-1 py-1 text-sm">
        {rows.map((row, index) => (
          <li key={`${row.condition}-${index}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 text-secondary-strong">
            <span aria-hidden="true" style={{ backgroundColor: conditionColors[index % conditionColors.length] }} className="mt-1.5 size-2.5 rounded-sm" />
            <span className="[overflow-wrap:anywhere]">{conditionLabel(row)}</span>
            <span className="font-semibold text-foreground tabular-nums">{number.format(row.count)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

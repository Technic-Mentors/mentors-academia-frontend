import { useState } from "react";

const GRID_COLOR = "#e9ebf1";
const AXIS_TEXT = "#8a94a6";

/**
 * A small hand-rolled inline-SVG line chart for a single time-series (no
 * charting library - this project adds no new npm dependencies). One series
 * only, so per the dataviz convention no legend box is needed - the chart's
 * own heading already says what's plotted. 2px line, >=8px end-dot with a 2px
 * surface ring, a ~10% opacity area wash, hairline recessive gridlines, and a
 * lightweight hover tooltip (crosshair dot + value) on the nearest point.
 */
export default function TrendChart({ data, xKey, yKey, color = "#244438", formatValue = (v) => v, height = 160 }) {
    const [hoverIndex, setHoverIndex] = useState(null);
    const width = 560;
    const padding = { top: 12, right: 12, bottom: 24, left: 12 };
    const innerW = width - padding.left - padding.right;
    const innerH = height - padding.top - padding.bottom;

    if (!data || data.length === 0) {
        return <p className="text-sm text-[#8a94a6]">Not enough data yet.</p>;
    }

    const values = data.map((d) => Number(d[yKey]) || 0);
    const maxValue = Math.max(...values, 1);
    const points = data.map((d, i) => ({
        x: padding.left + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2),
        y: padding.top + innerH - (Number(d[yKey]) / maxValue) * innerH,
        value: Number(d[yKey]) || 0,
        label: d[xKey]
    }));

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding.top + innerH} L ${points[0].x} ${padding.top + innerH} Z`;
    const gridY = [0, 0.5, 1].map((t) => padding.top + innerH * t);
    const hovered = hoverIndex != null ? points[hoverIndex] : null;

    return (
        <div className="relative">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Trend chart">
                {gridY.map((y, i) => (
                    <line key={i} x1={padding.left} x2={width - padding.right} y1={y} y2={y} stroke={GRID_COLOR} strokeWidth="1" />
                ))}
                <path d={areaPath} fill={color} opacity="0.1" stroke="none" />
                <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                {points.map((p, i) => (
                    <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r={i === points.length - 1 || i === hoverIndex ? 5 : 3}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="2"
                    />
                ))}
                {/* Invisible wide hit-targets, one per point, for hover */}
                {points.map((p, i) => (
                    <rect
                        key={`hit-${i}`}
                        x={i === 0 ? 0 : (p.x + points[i - 1].x) / 2}
                        y={0}
                        width={
                            (i === points.length - 1 ? width : (p.x + points[i + 1].x) / 2) -
                            (i === 0 ? 0 : (p.x + points[i - 1].x) / 2)
                        }
                        height={height}
                        fill="transparent"
                        onMouseEnter={() => setHoverIndex(i)}
                        onMouseLeave={() => setHoverIndex((cur) => (cur === i ? null : cur))}
                    />
                ))}
                <text x={points[points.length - 1].x} y={padding.top + innerH + 16} textAnchor="end" fontSize="10" fill={AXIS_TEXT}>
                    {points[points.length - 1].label}
                </text>
                <text x={points[0].x} y={padding.top + innerH + 16} textAnchor="start" fontSize="10" fill={AXIS_TEXT}>
                    {points[0].label}
                </text>
            </svg>
            {hovered && (
                <div
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg border border-[#e4e9f5] bg-white px-2.5 py-1.5 text-xs shadow-md"
                    style={{ left: `${(hovered.x / width) * 100}%`, top: `${(hovered.y / height) * 100}%` }}
                >
                    <p className="font-semibold text-[#1f2b47]">{formatValue(hovered.value)}</p>
                    <p className="text-[#8a94a6]">{hovered.label}</p>
                </div>
            )}
        </div>
    );
}

/**
 * A small horizontal bar chart for a short, labeled, non-time-series list
 * (status breakdown, top courses). Every bar carries its own direct label, so
 * identity is never color-alone even when bars use different status colors.
 * <=24px thick, 4px rounded data-end, square at the baseline, 2px surface gap
 * between bars.
 */
export function BarChart({ data, labelKey, valueKey, colorFor = () => "#244438", formatValue = (v) => v }) {
    if (!data || data.length === 0) {
        return <p className="text-sm text-[#8a94a6]">Not enough data yet.</p>;
    }
    const maxValue = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1);

    return (
        <div className="space-y-2.5">
            {data.map((d, i) => {
                const value = Number(d[valueKey]) || 0;
                const pct = Math.max((value / maxValue) * 100, 2);
                return (
                    <div key={i}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-[#44546b]">{d[labelKey]}</span>
                            <span className="font-semibold text-[#1f2b47]">{formatValue(value)}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-[#f1f3f8]">
                            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: colorFor(d) }} />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

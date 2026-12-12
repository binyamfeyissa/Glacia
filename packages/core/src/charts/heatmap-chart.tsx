"use client";

import { useState } from "react";

import { ChartEmpty } from "./chart-frame";
import { ChartTooltip, TooltipRow } from "./chart-tooltip";
import { formatValue } from "./scales";
import { useChartWidth } from "./use-chart-width";

export interface HeatmapCell {
  /** Column index, 0-based. */
  x: number;
  /** Row index, 0-based. */
  y: number;
  value: number;
}

export interface HeatmapChartProps {
  rows: string[];
  columns: string[];
  cells: HeatmapCell[];
  /** Overall height in pixels, including column labels and the legend. */
  height?: number;
  /**
   * Fixed square cell size in pixels. Omit it (the default) and cells are
   * sized from the container so the grid fills the plot area at any width;
   * pass it only when a caller truly wants fixed-size cells, in which case
   * the grid keeps that size and the labels still align to it.
   */
  cellSize?: number;
  /** Gap between cells. */
  gap?: number;
  /** Colour for the lowest value. */
  minColor?: string;
  /** Colour for the highest value. */
  maxColor?: string;
  format?: (value: number) => string;
  className?: string;
  ariaLabel?: string;
}

/**
 * Intensity across a grid.
 *
 * The grid is laid out with band scales on both axes — the same convention
 * as the bar and candlestick charts — so cells always fill the plot area
 * and row/column labels sit on the centres of the bands they name, at any
 * container width. (The previous fixed 26px cells left a small grid in the
 * top-left corner while the column labels spread across the full width.)
 *
 * Shading uses five discrete intensity levels, the GitHub contribution
 * graph convention: five steps are distinguishable at a glance where a
 * continuous ramp washes out, and the Less → More legend keys them. The
 * exact value is on hover, and printed in the cell when the cell is large
 * enough to hold it.
 */
export function HeatmapChart({
  rows,
  columns,
  cells,
  height = 200,
  cellSize,
  gap = 3,
  minColor = "var(--gl-chart-heat-min, rgb(0 136 255 / 0.08))",
  maxColor = "var(--gl-chart-1, #0088ff)",
  format,
  className,
  ariaLabel,
}: HeatmapChartProps) {
  const { ref, width } = useChartWidth();
  const [hover, setHover] = useState<HeatmapCell | null>(null);

  if (cells.length === 0 || rows.length === 0 || columns.length === 0) {
    return (
      <div ref={ref} className={className}>
        <ChartEmpty label="No cells to display" />
      </div>
    );
  }

  const values = cells.map((c) => c.value).filter(Number.isFinite);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const fmt = (value: number) => (format ? format(value) : formatValue(value));

  // Five discrete levels between min and max, mixed in CSS so a theme can
  // recolour the whole ramp with the two colour variables.
  const LEVELS = [0, 25, 50, 75, 100] as const;
  const levelOf = (value: number) =>
    Math.min(LEVELS.length - 1, Math.max(0, Math.round(((value - min) / span) * (LEVELS.length - 1))));
  const shade = (level: number) =>
    `color-mix(in srgb, ${maxColor} ${LEVELS[level]}%, ${minColor})`;

  // Geometry. Row labels get a gutter sized to the longest label; the rest
  // of the width is divided evenly between columns (band scale), and the
  // height left after column labels + legend is divided between rows.
  const labelWidth = Math.min(
    72,
    Math.max(28, Math.max(...rows.map((r) => r.length)) * 6.5 + 10),
  );
  const columnLabelHeight = 18;
  const legendHeight = 24;
  const plotWidth = Math.max(0, width - labelWidth - gap);
  const plotHeight = Math.max(0, height - columnLabelHeight - legendHeight - gap * 2);

  const cellWidth = cellSize ?? Math.max(2, (plotWidth - gap * (columns.length - 1)) / columns.length);
  const cellHeight = cellSize ?? Math.max(2, (plotHeight - gap * (rows.length - 1)) / rows.length);
  const gridWidth = columns.length * cellWidth + gap * (columns.length - 1);
  const gridHeight = rows.length * cellHeight + gap * (rows.length - 1);
  const originX = labelWidth + gap;
  const radius = Math.min(6, cellWidth / 4, cellHeight / 4);
  const showValues = cellWidth >= 40 && cellHeight >= 22;

  const byPosition = new Map(cells.map((c) => [`${c.x}-${c.y}`, c]));
  const cellX = (x: number) => originX + x * (cellWidth + gap);
  const cellY = (y: number) => y * (cellHeight + gap);

  const hoverX = hover ? cellX(hover.x) + cellWidth / 2 : 0;
  const hoverY = hover ? cellY(hover.y) : 0;

  return (
    <div ref={ref} className={className}>
      <div className="gl-chart-wrap">
        <div
          className="gl-chart-heatmap"
          style={{ position: "relative", width, height: gridHeight + columnLabelHeight + gap }}
        >
          <svg
            width={width}
            height={gridHeight}
            viewBox={`0 0 ${width} ${gridHeight}`}
            role="img"
            aria-label={
              ariaLabel ??
              `Heatmap of ${rows.length} rows by ${columns.length} columns, values from ${fmt(min)} to ${fmt(max)}`
            }
            style={{ display: "block", overflow: "visible" }}
          >
            {rows.map((row, y) =>
              columns.map((column, x) => {
                const cell = byPosition.get(`${x}-${y}`);
                const level = cell ? levelOf(cell.value) : 0;
                const isHovered = hover !== null && hover.x === x && hover.y === y;
                return (
                  <g key={`${x}-${y}`}>
                    <rect
                      x={cellX(x)}
                      y={cellY(y)}
                      width={cellWidth}
                      height={cellHeight}
                      rx={radius}
                      fill={cell ? shade(level) : minColor}
                      fillOpacity={cell ? 1 : 0.45}
                      stroke={isHovered ? "var(--gl-foreground)" : "transparent"}
                      strokeWidth={1.5}
                      onPointerEnter={() => cell && setHover(cell)}
                      onPointerLeave={() => setHover(null)}
                      style={{ cursor: cell ? "pointer" : undefined }}
                    >
                      <title>
                        {row} · {column}: {cell ? fmt(cell.value) : "no data"}
                      </title>
                    </rect>
                    {cell && showValues && (
                      <text
                        x={cellX(x) + cellWidth / 2}
                        y={cellY(y) + cellHeight / 2}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={11}
                        fontWeight={600}
                        fill={level >= 3 ? "#fff" : "var(--gl-foreground)"}
                        fillOpacity={level >= 3 ? 0.95 : 0.75}
                        style={{ pointerEvents: "none", fontVariantNumeric: "tabular-nums" }}
                      >
                        {fmt(cell.value)}
                      </text>
                    )}
                  </g>
                );
              }),
            )}
          </svg>

          {/* Row labels centred on their band; column labels centred under
              theirs. Both derive from the same cell geometry as the rects,
              so they cannot drift from the grid. */}
          {rows.map((row, y) => (
            <span
              key={row}
              className="gl-chart-heatmap-row-label"
              style={{
                position: "absolute",
                left: 0,
                top: cellY(y),
                width: labelWidth,
                height: cellHeight,
                lineHeight: `${cellHeight}px`,
              }}
            >
              {row}
            </span>
          ))}
          {columns.map((column, x) => (
            <span
              key={column}
              style={{
                position: "absolute",
                left: cellX(x),
                top: gridHeight + gap,
                width: cellWidth,
                textAlign: "center",
                fontSize: 10,
                color: "var(--gl-muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {column}
            </span>
          ))}
        </div>

        <ChartTooltip
          visible={hover !== null}
          x={Math.min(Math.max(hoverX, 64), Math.max(64, width - 64))}
          y={hoverY > 56 ? hoverY - 54 : hoverY + cellHeight + 8}
        >
          {hover && (
            <>
              <span className="gl-chart-tooltip-title">
                {rows[hover.y]} · {columns[hover.x]}
              </span>
              <TooltipRow color={shade(levelOf(hover.value))} label="value" value={fmt(hover.value)} />
            </>
          )}
        </ChartTooltip>
      </div>

      {/* Less → More legend, keyed to the same five levels, with the actual
          value range so the shading is readable as numbers too. */}
      <div
        aria-hidden
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          height: legendHeight,
          marginLeft: originX,
          width: gridWidth,
          fontSize: 10,
          color: "var(--gl-muted)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span>{fmt(min)}</span>
        <span style={{ marginLeft: "auto" }}>Less</span>
        {LEVELS.map((_, level) => (
          <span
            key={level}
            style={{
              width: 14,
              height: 10,
              borderRadius: 2,
              background: shade(level),
              flex: "none",
            }}
          />
        ))}
        <span>More</span>
        <span>{fmt(max)}</span>
      </div>
    </div>
  );
}

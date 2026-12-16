// Glacia's chart layer — EvilCharts (evilcharts.com, MIT) ported 100%.
// Compound API: <EvilAreaChart data config><EvilAreaChart.Grid/>…</EvilAreaChart>.
// Glacia names (AreaChart, BarChart, …) alias the same components.

export {
  ChartContainer,
  ChartStyle,
  axisValueToPercentFormatter,
  LoadingIndicator,
  getColorsCount,
  useChart,
  getPayloadConfigFromPayload,
  getLoadingData,
  type ChartConfig,
} from "./chart";
export { ChartTooltip, ChartTooltipContent } from "./chart-tooltip";
export { ChartLegend, ChartLegendContent, type ChartLegendVariant } from "./chart-legend";
export { ChartDot, type DotVariant } from "./chart-dot";
export {
  EvilBrush,
  useEvilBrush,
  type EvilBrushProps,
  type EvilBrushRange,
  type EvilBrushVariant,
  type BrushProps,
} from "./chart-brush";
export { ChartBackground, type BackgroundVariant } from "./chart-background";

export { EvilAreaChart, EvilAreaChart as AreaChart } from "./area-chart";
export { EvilLineChart, EvilLineChart as LineChart } from "./line-chart";
export { EvilBarChart, EvilBarChart as BarChart } from "./bar-chart";
export { EvilComposedChart, EvilComposedChart as ComposedChart } from "./composed-chart";
export { EvilPieChart, EvilPieChart as PieChart } from "./pie-chart";
export { EvilRadialChart, EvilRadialChart as RadialChart } from "./radial-chart";
export { EvilRadarChart, EvilRadarChart as RadarChart } from "./radar-chart";
export { EvilSankeyChart, EvilSankeyChart as SankeyChart } from "./sankey-chart";
export {
  EvilHeatmapChart,
  EvilHeatmapChart as HeatmapChart,
  type EvilHeatmapChartProps,
  type HeatmapDatum,
  type HeatmapRange,
  type WeekStart,
  type HeatmapScale,
  type HeatmapAnimationType,
  type TooltipPosition,
  type HeatmapSelection,
} from "./heatmap-chart";

export type { SankeyData } from "recharts";

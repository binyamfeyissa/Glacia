import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  AreaChart,
  BarChart,
  ComposedChart,
  EvilAreaChart,
  EvilHeatmapChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
  RadialChart,
  SankeyChart,
  type ChartConfig,
} from "../src";

const data = [
  { month: "Jan", desktop: 342, mobile: 245 },
  { month: "Feb", desktop: 876, mobile: 654 },
  { month: "Mar", desktop: 512, mobile: 387 },
];
const config = {
  desktop: { label: "Desktop", colors: { light: ["#047857"], dark: ["#10b981"] } },
  mobile: { label: "Mobile", colors: { light: ["#be123c"], dark: ["#f43f5e"] } },
} satisfies ChartConfig;
const style = "chart-test";

describe("EvilCharts port", () => {
  it("aliases Glacia names to the Evil components", () => {
    expect(AreaChart).toBe(EvilAreaChart);
    expect(HeatmapChart).toBe(EvilHeatmapChart);
  });

  it.each([
    ["area", <EvilAreaChart key="a" data={data} config={config} className={style} xDataKey="month"><EvilAreaChart.Grid /><EvilAreaChart.XAxis dataKey="month" /><EvilAreaChart.Tooltip /><EvilAreaChart.Legend isClickable /><EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable /></EvilAreaChart>],
    ["line", <LineChart key="l" data={data} config={config} className={style} xDataKey="month"><LineChart.Grid /><LineChart.XAxis dataKey="month" /><LineChart.Tooltip /><LineChart.Line dataKey="desktop" strokeVariant="solid" isClickable /></LineChart>],
    ["bar", <BarChart key="b" data={data} config={config} className={style} xDataKey="month"><BarChart.Grid /><BarChart.XAxis dataKey="month" /><BarChart.Tooltip /><BarChart.Bar dataKey="desktop" isClickable /></BarChart>],
    ["composed", <ComposedChart key="c" data={data} config={config} className={style} xDataKey="month"><ComposedChart.Grid /><ComposedChart.XAxis dataKey="month" /><ComposedChart.Tooltip /><ComposedChart.Bar dataKey="desktop" /><ComposedChart.Line dataKey="mobile" /></ComposedChart>],
  ])("renders %s chart container", (_name, node) => {
    const { container } = render(node);
    expect(container.querySelector('[data-slot="chart"]')).not.toBeNull();
  });

  it("renders pie, radial, radar, sankey, heatmap", () => {
    const pieData = [
      { browser: "chrome", visitors: 275 },
      { browser: "safari", visitors: 200 },
    ];
    const pieConfig = {
      chrome: { label: "Chrome", colors: { light: ["#3b82f6"], dark: ["#60a5fa"] } },
      safari: { label: "Safari", colors: { light: ["#10b981"], dark: ["#34d399"] } },
    } satisfies ChartConfig;
    const { container } = render(
      <div>
        <PieChart data={pieData} dataKey="visitors" nameKey="browser" config={pieConfig} className={style}><PieChart.Legend isClickable /><PieChart.Tooltip /><PieChart.Pie isClickable /></PieChart>
        <RadialChart data={pieData} nameKey="browser" config={pieConfig} className={style}><RadialChart.Legend isClickable /><RadialChart.Tooltip /><RadialChart.RadialBar dataKey="visitors" isClickable /></RadialChart>
        <RadarChart data={data} config={config} className={style}><RadarChart.PolarGrid /><RadarChart.PolarAngleAxis dataKey="month" /><RadarChart.Tooltip /><RadarChart.Radar dataKey="desktop" /></RadarChart>
        <SankeyChart data={{ nodes: [{ name: "Organic" }, { name: "Landing" }], links: [{ source: 0, target: 1, value: 10 }] }} config={{ Organic: { label: "Organic", colors: { light: ["#059669"], dark: ["#34d399"] } }, Landing: { label: "Landing", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } } }} className={style}><SankeyChart.Tooltip /></SankeyChart>
        <HeatmapChart data={[{ date: "2026-01-01", value: 3 }, { date: "2026-01-02", value: 7 }]} config={{ contributions: { label: "Contributions", colors: { light: ["#9be9a8", "#216e39"], dark: ["#0e4429", "#39d353"] } } }} className={style}><HeatmapChart.Cell dataKey="contributions" /><HeatmapChart.Tooltip /><HeatmapChart.Legend /></HeatmapChart>
      </div>,
    );
    expect(container.querySelectorAll('[data-slot="chart"]').length).toBeGreaterThanOrEqual(4);
  });
});

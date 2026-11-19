// IV-8 (frequency): 10 thin lines, same colour and opacity, exceeders not highlighted
const SPAGHETTI_X = {
  field: "hours", type: "quantitative", title: "time until transfer",
  scale: { domain: [-49.5, 1.5], nice: false },
  axis: { values: [-48, -42, -36, -30, -24, -18, -12, -6, 0],
          labelExpr: "datum.value === 0 ? 'transfer' : abs(datum.value) + ' h'" }
};
// Y axis: the class-wide rule from common.js (fitted to each episode)
const spaghettiY = episode => ({ ...yAxisFor(episode), field: "wind_speed_100m" });

CHARTS.spaghetti = {
  description: "Each line is one of 10 equally likely possibilities for the wind over the 48 hours before the transfer.",
  spec: episode => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    // fill the space the page gives the chart
    width: "container",
    height: "container",
    autosize: { type: "fit", contains: "padding" },
    background: COLORS.background,
    ...episodeData(episode),
    layer: [
      {
        mark: { type: "line", strokeWidth: 1.5, opacity: 0.7, color: COLORS.data },
        encoding: {
          x: SPAGHETTI_X,
          y: spaghettiY(episode),
          detail: { field: "member", type: "nominal" }
        }
      },
      {
        data: { values: [{ limit: LIMIT }] },
        mark: { type: "rule", color: COLORS.limit, strokeDash: [6, 4], strokeWidth: 2 },
        encoding: { y: { field: "limit", type: "quantitative" } }
      },
      {
        data: { values: [{ t: 0 }] },
        mark: { type: "rule", color: COLORS.transfer, strokeWidth: 1 },
        encoding: { x: { field: "t", type: "quantitative" } }
      }
    ],
    config: {
      view: { stroke: null },
      axis: { labelColor: COLORS.text, titleColor: COLORS.text, labelFontSize: 13, titleFontSize: 14,
              gridColor: COLORS.grid, domainColor: COLORS.axis, tickColor: COLORS.axis }
    }
  })
};

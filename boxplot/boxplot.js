// IV-7 (summary): box-plot series
// One box per time step: median, box p25-p75, whiskers min-max, no outlier points.
// Same axes, sizes and colours as spaghetti/spaghetti.js, so only the encoding differs.
const BOXPLOT_X = {
  field: "hours", type: "quantitative", title: "time until transfer",
  // padding: 0 so the axis lines up exactly with the spaghetti chart (bars would add padding)
  scale: { domain: [-49.5, 1.5], nice: false, padding: 0 },
  axis: { values: [-48, -42, -36, -30, -24, -18, -12, -6, 0],
          labelExpr: "datum.value === 0 ? 'transfer' : abs(datum.value) + ' h'" }
};
const BOXPLOT_Y = {
  type: "quantitative", title: "wind at 100 m (m/s)",
  scale: { domain: [0, 16], nice: false },
  // fixed ticks, so every screen size shows the same axis
  axis: { values: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], format: "d" }
};

// The 10 members at each time step, reduced to the five box-plot numbers
const BOX_STATS = {
  aggregate: [
    { op: "min", field: "wind_speed_100m", as: "min" },
    { op: "q1", field: "wind_speed_100m", as: "q1" },
    { op: "median", field: "wind_speed_100m", as: "median" },
    { op: "q3", field: "wind_speed_100m", as: "q3" },
    { op: "max", field: "wind_speed_100m", as: "max" }
  ],
  groupby: ["hours"]
};

const BOX_WIDTH = 16;  // px

CHARTS.boxplot = {
  description: "Each box summarises 10 equally likely possibilities for the wind at that time: " +
               "the line is the middle value, the box holds the middle half, and the whiskers " +
               "reach the lowest and highest. There is one box every 3 hours over the 48 hours before the transfer.",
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
        // whiskers: lowest to highest member
        transform: [BOX_STATS],
        mark: { type: "rule", color: COLORS.data, strokeWidth: 1.5 },
        encoding: {
          x: BOXPLOT_X,
          y: { ...BOXPLOT_Y, field: "min" },
          y2: { field: "max" }
        }
      },
      {
        // box: middle half of the members (p25 to p75)
        transform: [BOX_STATS],
        mark: { type: "bar", size: BOX_WIDTH, color: COLORS.band, stroke: COLORS.data, strokeWidth: 1 },
        encoding: {
          x: BOXPLOT_X,
          y: { ...BOXPLOT_Y, field: "q1" },
          y2: { field: "q3" }
        }
      },
      {
        // median line inside the box
        transform: [BOX_STATS],
        mark: { type: "tick", orient: "horizontal", size: BOX_WIDTH, thickness: 2, color: COLORS.highlight },
        encoding: {
          x: BOXPLOT_X,
          y: { ...BOXPLOT_Y, field: "median" }
        }
      },
      {
        // the 5 m/s limit (same as spaghetti)
        data: { values: [{ limit: LIMIT }] },
        mark: { type: "rule", color: COLORS.limit, strokeDash: [6, 4], strokeWidth: 2 },
        encoding: { y: { field: "limit", type: "quantitative" } }
      },
      {
        // the transfer time (same as spaghetti)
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

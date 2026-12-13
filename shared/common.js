// Shared by every condition: only the data and the class palette.
// Each chart file (spaghetti/, boxplot/) designs its own chart: axes, marks, lines, size.

const CHARTS = {};

const LIMIT = 5;  // m/s at 100 m, the limit from the task

// Where results go when the app is hosted online (not on localhost): the /exec URL of the
// Google Apps Script web app in online/Code.gs. On localhost, shared/server.py is used.
const ONLINE_BACKEND = "https://script.google.com/macros/s/AKfycbxwr7Dr4eumQVZElJxKpZtIRWatixuNgmpaR3T5W7g-zogSrFfkSZ_UYIIbnT_jyT4w/exec";

// The class-wide colour-blind-safe palette (required to be the same for everyone).
// The comments give each colour's name in the palette.
const COLORS = {
  background: "#000000",  // Background
  text: "#A8ACB0",        // Text #1
  highlight: "#B9F1EB",   // Highlight
  data: "#5CCDBF",        // Item #1  - the forecast marks
  limit: "#F4A654",       // Item #2  - the 5 m/s limit
  accentText: "#C58B50",  // Text #2
  band: "#397D7B",        // Band #2
  axis: "#494F5B",        // Text #3
  grid: "#1B3537",        // Band #3
  transfer: "#A8ACB0"     // the transfer line, same as the text
};

// ----- Y axis, agreed for the whole class -----
// lower = MIN(lowest wind, limit) - 10 %, rounded down to a whole m/s
// upper = MAX(highest wind, limit) + 10 %, rounded up to a whole m/s
// "lowest/highest wind" = over all members and all time steps of the episode.
const Y_MARGIN = 0.10;
const Y_RANGES = {};  // episode -> { lo, hi }, filled by RANGES_READY

const RANGES_READY = fetch("../data/episodes_members.csv")
  .then(r => r.text())
  .then(text => {
    // \r?\n: on Windows git may check the CSV out with \r\n line endings
    const lines = text.trim().split(/\r?\n/);
    const cols = lines[0].split(",");
    const iEp = cols.indexOf("episode"), iWind = cols.indexOf("wind_speed_100m");
    const minMax = {};
    for (const line of lines.slice(1)) {
      const f = line.split(",");
      const ep = f[iEp], w = Number(f[iWind]);
      if (!minMax[ep]) minMax[ep] = { min: w, max: w };
      minMax[ep].min = Math.min(minMax[ep].min, w);
      minMax[ep].max = Math.max(minMax[ep].max, w);
    }
    for (const [ep, m] of Object.entries(minMax)) {
      const low = Math.min(m.min, LIMIT), high = Math.max(m.max, LIMIT);
      Y_RANGES[ep] = {
        lo: Math.max(0, Math.floor(low - Y_MARGIN * low)),
        hi: Math.ceil(high + Y_MARGIN * high)
      };
    }
  });

// The y scale and axis for one episode (call after RANGES_READY has finished)
function yAxisFor(episode) {
  const { lo, hi } = Y_RANGES[episode];
  const ticks = [];
  for (let v = lo; v <= hi; v++) ticks.push(v);
  return {
    type: "quantitative", title: "wind at 100 m (m/s)",
    scale: { domain: [lo, hi], nice: false },
    // one tick per m/s, so every screen size shows the same axis
    axis: { values: ticks, format: "d" }
  };
}

// Data for one episode: every member's wind per time step, plus `hours`
// (time until the transfer: 0 = transfer, -48 = 48 h before).
function episodeData(episode) {
  return {
    data: {
      url: "../data/episodes_members.csv",
      format: { type: "csv", parse: { step: "number", in_window: "number", wind_speed_100m: "number" } }
    },
    transform: [
      { filter: `datum.episode === '${episode}'` },
      // the window is always the last step, so 0 h = transfer for every episode
      { joinaggregate: [{ op: "max", field: "step", as: "window_step" }], groupby: ["episode"] },
      { calculate: "(datum.step - datum.window_step) * 3", as: "hours" }
    ]
  };
}

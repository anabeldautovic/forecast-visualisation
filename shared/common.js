// Shared by every condition: only the data and the class palette.
// Each chart file (spaghetti/, boxplot/) designs its own chart: axes, marks, lines, size.

const CHARTS = {};

const LIMIT = 5;  // m/s at 100 m, the limit from the task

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

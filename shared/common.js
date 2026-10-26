// Shared by every condition: only the data and the class palette.
// Each chart file (spaghetti/, boxplot/) designs its own chart: axes, marks, lines, size.

const CHARTS = {};

const LIMIT = 5;  // m/s at 100 m, the limit from the task

// The class-wide colour-blind-safe palette (required to be the same for everyone).
// Placeholder values until the class agrees on it.
const COLORS = {
  background: "#121212",
  data: "#4fc3f7",
  limit: "#ff8a65",
  transfer: "#e0e0e0",
  text: "#e0e0e0",
  grid: "#333",
  axis: "#666"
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

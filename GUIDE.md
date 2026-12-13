# Guide — spaghetti vs box plots (pair IV-D: groups IV-7 and IV-8)

What we built, the decisions we made, and how to run everything.
The challenge itself is summarised in [TASK.md](TASK.md); the teacher's data pipeline in [README.md](README.md).

## Folder structure
```
README.md      teacher's README for the data pipeline
TASK.md        the challenge (from the course slides)
GUIDE.md       this file
taim_era5.py   teacher's data pipeline
data/          era5/*.nc, era5_archive.csv, episodes.csv/.xlsx, episodes_members.csv/.json
online/        Code.gs — Google Apps Script that saves results when the app is hosted online
shared/        the experiment app used by both conditions:
               experiment.html, preview.html, server.py, common.js (episode data + class palette), lib/ (Vega)
spaghetti/     IV-8 (Felicia, Anabel): spaghetti.js — the spaghetti chart
boxplot/       IV-7 (Patricija, Hanga): boxplot.js — the box-plot chart
results/       test/, pilot/, real/ — per participant: P01_mixed.csv (trials) + P01_mixed_nasa_tlx.csv (NASA-TLX)
analysis/      analyze.py (+ generated analysis_<mode>_*.csv)
```

## Setup
Python 3.9+ with:
```
pip install cdsapi xarray netCDF4 numpy pandas openpyxl
```
Only pandas is needed to run the experiment server and the analysis; the rest is for the pipeline.

## Running sessions
Start the server from the project folder:
```
python shared/server.py
```
then open `experiment.html` with an optional **mode** (the server prints all links):

| mode | link | trials | saved in | in git |
|---|---|---|---|---|
| test | http://localhost:8000/shared/experiment.html | 20 | `results/test/` | no |
| pilot | http://localhost:8000/shared/experiment.html?mode=pilot | 20 | `results/pilot/` | yes |
| real | http://localhost:8000/shared/experiment.html?mode=real | 20 | `results/real/` | yes |

- **One app for both conditions:** each participant sees 10 episodes as box plots, followed by 10 as spaghetti plots. The experiment, questions, timing, logging and episode order are shared.
- The link without `&mode=` is always a **test** run, so a careless run never ends up in the real data.
- Participant numbers are assigned automatically by the server (saved as `P01_mixed.csv`, etc.). Participants never type anything.
- Preview any episode in any condition: http://localhost:8000/shared/preview.html?condition=spaghetti&episode=E19
- Test/pilot show a small orange label in the corner; real shows nothing.
- One participant at a time per server (numbers come from the saved files; an abandoned session doesn't use up a number).
- If the server is not running, the page downloads the CSV to the browser's Downloads folder instead.

## Running online (a link you can send to participants)
The same app works hosted on any static site; only saving changes. On `localhost` results go to
`results/<mode>/` through `server.py`; anywhere else they go to a Google Apps Script
([online/Code.gs](online/Code.gs)) that saves one CSV per participant in Google Drive, folder
`TAIM results/<mode>/`, with the same file names (`P01_mixed.csv`, ...).

### Live links (GitHub Pages)
Site: https://anabeldautovic.github.io/forecast-visualisation/

| mode | experiment link (boxplot, then spaghetti) | saved in Drive |
|---|---|---|
| test | https://anabeldautovic.github.io/forecast-visualisation/shared/experiment.html | `TAIM results/test/` |
| pilot | https://anabeldautovic.github.io/forecast-visualisation/shared/experiment.html?mode=pilot | `TAIM results/pilot/` |
| **real** (send this to participants) | https://anabeldautovic.github.io/forecast-visualisation/shared/experiment.html?mode=real | `TAIM results/real/` |

Preview any episode (no saving): https://anabeldautovic.github.io/forecast-visualisation/shared/preview.html?condition=boxplot&episode=E07
(change `condition=` and `episode=E01` … `E20`).

Backend (Apps Script web app, set in `ONLINE_BACKEND` in `shared/common.js`):
https://script.google.com/macros/s/AKfycbxwr7Dr4eumQVZElJxKpZtIRWatixuNgmpaR3T5W7g-zogSrFfkSZ_UYIIbnT_jyT4w/exec

Before the real sessions: run `resetNumbers` in the Apps Script editor so real participants start at P01.
After pushing a change, GitHub Pages needs a minute or two to update.

**1. Backend (once, ~5 min, one Google account for the whole pair):**
1. https://script.google.com → *New project*, paste `online/Code.gs` over the default code, save.
2. *Deploy → New deployment* → type *Web app*, *Execute as: Me*, *Who has access: Anyone* → *Deploy*,
   allow the Drive permission (choose *Advanced → Go to project* if Google warns it is unverified).
3. Copy the URL ending in `/exec` into `ONLINE_BACKEND` in `shared/common.js` and commit.
4. Check it: opening `<exec URL>?action=next&mode=test&condition=mixed` in a browser shows a number.

If you edit `Code.gs` later: *Deploy → Manage deployments → edit → Version: New version* (keeps the same URL).

**2. Hosting:** any static host serving the project folder, e.g. GitHub Pages (needs a public repo:
*Settings → Pages → Deploy from branch `main`, folder `/`*), or Netlify / Cloudflare Pages (work with a
private repo; publish directory = project folder, no build command). Then the real link is
`<site>/shared/experiment.html?mode=real`.

**3. Results:** download the Drive folder `TAIM results/real/` into `results/real/` and run the analysis
as usual.

- Online, participant numbers are **reserved when Start is clicked**, so several people can take part at the
  same time without getting the same number or episode order. An abandoned session uses up its number.
  To start again from P01 (e.g. after the pilot), run `resetNumbers` in the Apps Script editor.
- If saving fails three times, the participant sees a message and the CSV downloads, so they can send it to you.
- Try the full flow once with `&mode=test` on the real URL (desktop + phone) before sending links.

## Analysis
```
python analysis/analyze.py          (real)
python analysis/analyze.py pilot
python analysis/analyze.py test
```
Scores every trial against `data/episodes.csv` and prints, per participant and per condition:

| column | meaning |
|---|---|
| `accuracy_pct` | % decisions correct vs what really happened |
| `normative_pct` | % matching the optimal rule (GO only if p < 0.125) |
| `total_cost` | € over all trials (cancel €5k; GO + exceeded €40k) |
| `mean_confidence` | average slider value |
| `overconfidence_pp` | confidence − accuracy (+ overconfident, − underconfident) |
| `prob_error_pp` | question 3 estimate vs real p, in percentage points |
| `mean/median_decision_s` | seconds from chart shown to GO/CANCEL click |

Plus a calibration table (stated confidence bins vs % actually correct) and the NASA-TLX means per condition. Results CSVs deliberately contain no outcome or score — scoring only happens here.

## How the data was made
All pipeline commands were run with the **default settings** (as the class agreed), on March–May 2026:
`build` → `select` → `export`.

- `build`: 736 candidate episodes, all with a real outcome; p distribution 317 (<.02) / 0 / 45 ambiguous / 24 / 29 / 321 (>.98).
- `select`: 20 episodes (6 clear GO, 7 ambiguous, 2 middle, 5 clear CANCEL), 0 excluded by the guard; sum p = 7.1 vs 7 exceeded → **calibration gap −0.10**. Ambiguous band covers p = 0.1 / 0.2 / 0.3 with both outcomes; all p = 0 and p = 1.0 episodes verified.
- `export`: 20 episodes × 10 members; re-computing p from the window rows matches `episodes.csv` exactly.
- Normatively: p = 0.1 episodes (E07–E09) are **GO**, p ≥ 0.2 are **CANCEL** — these are where reading only the mean goes wrong.
- `build` does not print the reliability table README §10 mentions — do the calibration check from `data/era5_archive.csv` if needed.
- To re-run the pipeline: run it from inside `data/` (`cd data`, then `python ../taim_era5.py export`), because it reads and writes in the current folder. **Never re-run `build`/`select` with other settings** — the class must share the same 20 episodes.

## Design decisions in the prototype
- **Vega-Lite** (libraries saved in `shared/lib/` so nothing loads from the internet during sessions).
- **Shared (`shared/common.js`):** only `episodeData(episode)` (loads the CSV, keeps one episode, adds `hours` = time until transfer, 0 = transfer), `LIMIT` (5 m/s) and `COLORS` (the class palette).
- **Spaghetti (`spaghetti/spaghetti.js`):** 10 lines, same colour (`#5CCDBF`, "Item #1") and opacity (0.7), exceeders not highlighted.
- **Box plot (`boxplot/boxplot.js`, designed by IV-7):** spec from the slides: one box per time step, median, box p25–p75, whiskers min–max, no outlier points. Box values are computed in Vega-Lite from `episodes_members.csv` (aggregate min/q1/median/q3/max per time step). Same axes, colours, limit line and transfer line as the spaghetti chart; box `#397D7B` (Band #2) with `#5CCDBF` outline and whiskers, median `#B9F1EB`. Each chart file defines `CHARTS.<condition> = { description, spec: episode => <full Vega-Lite spec> }` and starts its spec from `...episodeData(episode)`; `experiment.html` and `preview.html` already load both files.
- **Trial layout (shared, agreed in class):** plot area centered on the screen with a margin, in screen units so it is the same on every device: chart 88vw × 62vh (6vw margin left and right, 4vh top), questions in one row below it; no scrolling on a 1366×768 laptop. Charts use `width/height: "container"` to fill that space.
- **Spaghetti axes (our design), fixed for every trial and screen size** (fixed tick values, 1 m/s steps, font 13–14 px): x = 48 h … transfer (labelled "48 h … 6 h, transfer", title "time until transfer", 1.5 h padding each side so boxes aren't cut off), y fitted to each episode with the class rule (`yAxisFor` in `common.js`, used by both charts): lower = MIN(lowest wind, 5 m/s) − 10 %, rounded down; upper = MAX(highest wind, 5 m/s) + 10 %, rounded up; one tick per m/s.
- **x-axis aligned to the window, not to `step`:** the window is always the last step of an episode.
- **Short lead-ups (decision: keep as is):** the data starts on 1 March, so E13 (2 Mar 21:00) starts at ~45 h and E19 (2 Mar 00:00) at 24 h. Same for all groups. For the report → threats to validity: *"E13 and E19 show a shorter lead-up because the data starts on 1 March."*
- **No interaction** apart from answering; no tooltips, no Vega menu.
- **Dark mode + class palette:** background `#000000`, text `#A8ACB0`, forecast marks `#5CCDBF`, limit line `#F4A654`, grid `#1B3537`, buttons `#1B3537` with `#B9F1EB` for the selected answer. Chart colours live in `COLORS` in `shared/common.js`; the page colours in the `<style>` of `experiment.html` use the same values.
- **Task text:** helicopter narrative from the slides.
- **Questions:** GO/CANCEL (required), confidence slider 50–100 % in steps of 5 (starts at 75), probability question on trials 2, 4, 6, 8, 10, 12, 14, 16, 18, 20. Next is disabled until the required answers are given.
- **Order:** the 20 episodes are split into two balanced sets of 10 (`EPISODE_SETS` in `experiment.html`), each with 3 clear GO (p = 0), 2–3 clear CANCEL (p = 1) and 4–5 hard episodes (p = 0.1–0.5):
  set A = E01 E03 E05 · E07 E09 E10 E13 E15 · E17 E18 (normative 5 GO / 5 CANCEL, exceeded in 3);
  set B = E02 E04 E06 · E08 E11 E12 E14 · E16 E19 E20 (normative 4 GO / 6 CANCEL, exceeded in 4).
  Box plots always come first. Odd participants see set A as box plots and set B as spaghetti, even participants the other way round, so every episode is seen 10× in each encoding over 20 participants. Within a set the order is a balanced Latin square row (P01/P02 row 0, P03/P04 row 1, …). Each trial row stores `episode_set` (A/B).
- **NASA-TLX (Raw TLX):** after each 10-trial series (once after the box plots, once after the spaghetti plots) the participant rates mental, physical and temporal demand, performance, effort and frustration on 1–21 sliders. Each value shows "–" until that slider is rated, and Continue stays disabled until all six are rated (a click on the slider counts, so the middle value 11 can be chosen on purpose). Saved as `P01_mixed_nasa_tlx.csv`: one row per condition with the six scales, `raw_tlx` (their mean), `completed_in_s`, `timestamp` and the participant columns. `analyze.py` writes them to `analysis/analysis_<mode>_tlx.csv` and prints the mean per condition.
- **Timing:** `decision_s` = chart drawn → GO/CANCEL click; `trial_s` = chart drawn → Next. Timestamps per trial: `shown_at` (chart drawn), `decided_at` (GO/CANCEL), `timestamp` (Next). `total_s` = Start → last Next, the same on every row.
- **Results screen (end):** accuracy (against what really happened), the participant's total cost next to the normative cost (following the cost rule on the same episodes) and the hindsight cost (cancel only when the wind really exceeded), average decision time, total time; buttons Download my data (CSV) and Retake (hidden in real mode).
- **All participants in one CSV:** `python analysis/analyze.py <mode>` combines every file in `results/<mode>/` into `analysis/analysis_<mode>_trials.csv`.
- **Screens before the task:** welcome/teaser → informed consent (18+ and agree checkboxes; "I do not agree" ends the session, nothing saved) → demographics (age, and 1–5 familiarity with data visualisation, technology, statistics) → task instructions.
- **Participant columns** repeated on every trial row: `age`, `dataviz_exp`, `tech_exp`, `stats_knowledge`, `consent_at`.

## Git
- `results/test/` is not committed; `results/pilot/` and `results/real/` are (backup).
- `analysis/analysis_*.csv` are not committed (re-create with the analysis script).
- Never commit `.cdsapirc` (personal CDS token) — it's in `.gitignore`.



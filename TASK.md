# The task — TAIM InfoViz challenge "how certain is certain?"

FEUP · M.EIC · Advanced Topics in Interaction and Multimedia 2026-27 · Alexandre Valle

What the course slides ask for. The data pipeline itself is documented in [README.md](README.md);
how we built and run our part is in [GUIDE.md](GUIDE.md).

## Research question
- **Does the visual encoding change the decision?**
- Not "which looks better", "which users prefer", or "which scores higher on SUS".
- But: which makes people **decide more correctly** and **know how sure they should be**.

## Two families of encodings
| family | examples | traits |
|---|---|---|
| summary | fan chart, error band, box plot | one compact statistical shape; tends to be read as a hard boundary, not a probability |
| frequency | spaghetti, quantile dotplot, animated HOPs | many concrete marks; "3 out of 20" is easier to reason about than "15%" |

Claim being tested: frequency framing beats summary encodings — *sometimes*.

### Literature to cite
- Hullman, Resnick & Adar (2015) — HOPs outperform error bars and violin plots
- Kay, Kola, Hullman & Munson (2016) — *When(ish) is My Bus?*
- Fernandes, Walls, Munson, Hullman & Kay (2018) — quantile dotplots / CDFs improve transit decisions
- Kale, Nguyen, Kay & Hullman (2019) — HOPs help untrained observers judge trends
- Hullman et al. (2019) — *In Pursuit of Error*: survey of uncertainty-vis evaluation

## Group assignments (metateam draft — changes can be proposed)
Each pair = one summary encoding vs one frequency encoding; each group is the other's comparison condition.

| pair | group | members | family | encoding | what it cannot show |
|---|---|---|---|---|---|
| IV-A | IV-1 | Gonçalo Matias, Tiago Simões | summary | fan chart: median, p25–p75 and p10–p90 bands over time | how many members exceed the limit |
| IV-A | IV-2 | Ricardo Peralta, Marta Cruz | frequency | spaghetti: 10 thin lines, same colour & opacity, exceeders not highlighted | |
| IV-B | IV-3 | Afonso Poças, Lucas Alfonsi | summary | box-plot series: one box per time step, median, box p25–p75, whiskers min–max, no outlier points | how members are spread inside box & whiskers |
| IV-B | IV-4 | Maria Leite, Tiago Rodrigues | frequency | dot series: each member's value per time step as unconnected dots | which member is which across time (irrelevant for a one-step window) |
| IV-C | IV-5 | Davide Di Blasio, Daniel Edim | summary | error band: mean line with ±1 SD band | |
| IV-C | IV-6 | Diogo Martins, Mara-Liana Almasan | frequency | HOPs: one member's trajectory per frame, 400 ms | |
| **IV-D** | **IV-7** | **Patricija Dziuzaite, Hanga Nemeth** | **summary** | **box-plot series** (presumably same spec as IV-3) | |
| **IV-D** | **IV-8** | **Felicia Saruba, Anabel Dautovic** | **frequency** | **spaghetti** (presumably same spec as IV-2) | |

→ Confirm with the teacher that IV-7/IV-8 follow the IV-3/IV-2 specs.

## Hard rules for the prototype
- **Minimal interaction:** no filters, no zoom, no tooltips, no dashboard. Every extra widget harms the experiment (if one group has a tooltip and the other doesn't, you're no longer testing the encoding).
- **Dark mode is required.**
- **One shared colour-blind-safe palette** agreed by the whole class (colour must not be a confound).
- **The historical data (ground truth) must never be shown** to participants.
- Same data · same number of trials · same protocol across conditions — only the encoding changes.
- **At the end of the session, participants see a visualisation of how well they did.** It must be the same for the whole class (to be defined together; not designed yet).

## The participant task
Scenario: scheduling maintenance on an offshore wind turbine; crew transfer allowed only if wind at 100 m stays below the limit during the window.

- **Current values: 5 m/s, 3-hour window** (original slides said 12 m/s, 4 h — superseded by the update).
- Costs: **cancel = €5k**, **go then abort = €40k**. The 8:1 asymmetry forces participants to examine the distribution, not the mean.

Questions per trial:
1. Do you send the crew? — binary, **every trial**
2. How confident are you, 50–100%? — **every trial**
3. What is the probability of the wind exceeding the limit? — **subset of trials only**

Narrative: slides suggest *"a heavily loaded helicopter that cannot fly in strong winds"*; README §19 suggests walk-to-work gangway / crane lift. Pick one, make limit and operation fit each other.

## What gets measured (4 quantitative DVs + opinions)
| measure | definition |
|---|---|
| decision accuracy | % of trials decided correctly vs what really happened |
| economic outcome | total € cost over the 20 trials |
| calibration | stated confidence vs actual correctness |
| decision time | seconds per trial |
| + NASA-TLX & comments | workload questionnaire, free comments |

## Experiment design
- **Within-subjects** on visual encoding: each participant sees 10 boxplot episodes followed by 10 spaghetti episodes
- **Within-subjects** on trials (every participant sees all 20 episodes)
- **20 participants total**
- **20 episodes per participant**, from the fixed set of 20 episodes
- **Latin square** on episode order
- Protocol & statistics: see the dedicated classes

## Data update (summary — details in README)
- Source: ERA5 archive via Copernicus CDS (was a live forecast API)
- 10-member ensemble (was 51) → p in steps of 0.1
- 3-hour window = one native timestep; each episode has a lead-up so trajectories visibly fan out
- Threshold 5 m/s (≈ 18 km/h ≈ 10 knots)
- **Class coordinates to produce one identical dataset — run with DEFAULT settings, share the result.**

## Recipe / workflow
1. Run pipeline with defaults: `retrieve → build → select → export`
2. Load & inspect: `episodes.xlsx`, `episodes_members.csv`, (`episodes_members.json`)
3. Confirm 10 members and ambiguous episodes (p = 0.1 / 0.2 / 0.3) present
4. Draw **one** episode statically in your encoding first
5. Reduce & score over the decision window only (`in_window == 1`)
6. Wrap in trial loop: stimulus → decision → log → next
7. Log responses to CSV
8. Pilot with 2 people → improve
9. Finalise script → freeze prototype
10. Finalise analysis


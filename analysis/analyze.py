"""Computes the experiment metrics from the files in results/<mode>/.

Run from the project folder:  python analysis/analyze.py          (real results)
                              python analysis/analyze.py pilot    (or: test)
Writes into analysis/:        analysis_<mode>_trials.csv        (every trial, scored)
                              analysis_<mode>_participants.csv  (one row per participant)
"""
import glob
import os
import sys

import pandas as pd

CANCEL_COST = 5000
ABORT_COST = 40000

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.dirname(HERE)

mode = sys.argv[1] if len(sys.argv) > 1 else "real"
if mode not in ("test", "pilot", "real"):
    sys.exit("Usage: python analysis/analyze.py [real|pilot|test]")
folder = os.path.join(PROJECT, "results", mode)
files = sorted(glob.glob(os.path.join(folder, "P*.csv")))
if not files:
    sys.exit(f"No result files found in results/{mode}/")

trials = pd.concat([pd.read_csv(f).assign(file=os.path.basename(f)) for f in files])
episodes = pd.read_csv(os.path.join(PROJECT, "data", "episodes.csv"))[["episode", "p_ensemble", "exceeded", "normative"]]
t = trials.merge(episodes, on="episode", how="left")

# Score each trial against what really happened
t["correct"] = ((t.choice == "GO") & (t.exceeded == 0)) | ((t.choice == "CANCEL") & (t.exceeded == 1))
t["normative_match"] = t.choice == t.normative
t["cost"] = 0
t.loc[t.choice == "CANCEL", "cost"] = CANCEL_COST
t.loc[(t.choice == "GO") & (t.exceeded == 1), "cost"] = ABORT_COST
# Probability estimate (question 3) vs the ensemble probability, in percentage points
t["prob_error"] = (t.probability - t.p_ensemble * 100).abs()

per = t.groupby(["file", "participant", "condition"]).agg(
    trials=("trial", "count"),
    accuracy_pct=("correct", "mean"),
    normative_pct=("normative_match", "mean"),
    total_cost=("cost", "sum"),
    mean_confidence=("confidence", "mean"),
    prob_error_pp=("prob_error", "mean"),
    mean_decision_s=("decision_s", "mean"),
    median_decision_s=("decision_s", "median"),
).reset_index()
per["accuracy_pct"] *= 100
per["normative_pct"] *= 100
# Calibration: positive = overconfident, negative = underconfident
per["overconfidence_pp"] = per.mean_confidence - per.accuracy_pct

t.to_csv(os.path.join(HERE, f"analysis_{mode}_trials.csv"), index=False)
per.to_csv(os.path.join(HERE, f"analysis_{mode}_participants.csv"), index=False)

pd.set_option("display.width", 200)
pd.set_option("display.max_columns", None)
print(f"{mode.upper()}: {len(files)} result file(s), {len(t)} trials\n")
print("PER PARTICIPANT")
print(per.drop(columns="file").round(2).to_string(index=False))

print("\nPER CONDITION (mean over participants)")
cols = ["accuracy_pct", "normative_pct", "total_cost", "mean_confidence",
        "overconfidence_pp", "prob_error_pp", "median_decision_s"]
print(per.groupby("condition")[cols].mean().round(2).to_string())

print("\nCALIBRATION (all trials: stated confidence vs % actually correct)")
t["conf_bin"] = pd.cut(t.confidence, [49, 60, 70, 80, 90, 100],
                       labels=["50-60", "61-70", "71-80", "81-90", "91-100"])
cal = t.groupby(["condition", "conf_bin"], observed=True).agg(
    trials=("correct", "size"), pct_correct=("correct", "mean"))
cal["pct_correct"] *= 100
print(cal.round(1).to_string())

print(f"\nwrote analysis/analysis_{mode}_trials.csv and analysis/analysis_{mode}_participants.csv")

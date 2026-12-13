"""Serves the experiment and saves each participant's results into results/<mode>/.

Run from the project folder:  python shared/server.py
Then open experiment.html with a condition and a mode, e.g.
    http://localhost:8000/shared/experiment.html?condition=spaghetti             test  (20 trials, not in git)
    http://localhost:8000/shared/experiment.html?condition=spaghetti&mode=pilot  pilot (20 trials)
    http://localhost:8000/shared/experiment.html?condition=boxplot&mode=real     real  (20 trials)
"""
import http.server
import os
import re
import sys
from urllib.parse import urlparse, parse_qs

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
# project folder (one level above shared/), so data/ can be served too
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS = os.path.join(ROOT, "results")
MODES = ("test", "pilot", "real")
for m in MODES:
    os.makedirs(os.path.join(RESULTS, m), exist_ok=True)


def next_participant(mode, condition):
    """Next free participant number for this condition in results/<mode>/ (P01, P02, ...)."""
    numbers = [int(m.group(1)) for f in os.listdir(os.path.join(RESULTS, mode))
               if (m := re.match(rf"P(\d+)_{condition}(_\d+)?\.csv$", f))]
    return max(numbers, default=0) + 1


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def reply(self, text):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(str(text).encode())

    def do_GET(self):
        url = urlparse(self.path)
        if url.path != "/next":
            return super().do_GET()
        query = parse_qs(url.query)
        mode = query.get("mode", [""])[0]
        condition = query.get("condition", [""])[0]
        if mode not in MODES or not re.fullmatch(r"[a-z]+", condition):
            return self.send_error(400, "bad mode or condition")
        self.reply(next_participant(mode, condition))

    def do_POST(self):
        url = urlparse(self.path)
        query = parse_qs(url.query)
        mode = query.get("mode", [""])[0]
        name = query.get("name", [""])[0]
        # only accept names like P01_spaghetti.csv
        if url.path != "/save" or mode not in MODES or not re.fullmatch(r"P\d+_[a-z]+\.csv", name):
            return self.send_error(400, "bad file name or mode")
        body = self.rfile.read(int(self.headers["Content-Length"]))

        # never overwrite: P01_spaghetti.csv -> P01_spaghetti_1.csv, _2, ...
        folder = os.path.join(RESULTS, mode)
        path = os.path.join(folder, name)
        n = 1
        while os.path.exists(path):
            path = os.path.join(folder, name.replace(".csv", f"_{n}.csv"))
            n += 1
        with open(path, "wb") as f:
            f.write(body)
        print("saved", path)
        self.reply(f"{mode}/{os.path.basename(path)}")


print(f"Serving on port {PORT}  (Ctrl+C to stop)")
for c in ("spaghetti", "boxplot"):
    print(f"  {c}:")
    print(f"    test:  http://localhost:{PORT}/shared/experiment.html?condition={c}")
    print(f"    pilot: http://localhost:{PORT}/shared/experiment.html?condition={c}&mode=pilot")
    print(f"    real:  http://localhost:{PORT}/shared/experiment.html?condition={c}&mode=real")
print(f"  preview: http://localhost:{PORT}/shared/preview.html?condition=spaghetti&episode=E07")
print(f"Results are saved in {RESULTS}\\<mode>")
http.server.ThreadingHTTPServer(("", PORT), Handler).serve_forever()


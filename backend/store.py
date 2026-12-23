import sqlite3, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]

def q(sql, args=()):
    c = sqlite3.connect(ROOT/"backend"/"history.db")
    c.row_factory = sqlite3.Row
    with c:
        c.execute("create table if not exists history(id integer primary key, filename, player, confidence, status, created)")
        rows = [dict(r) for r in c.execute(sql, args)]
    c.close()
    return rows

def threshold(value=None):
    f = ROOT/"backend"/"settings.json"
    if value is not None:
        f.write_text(json.dumps({"threshold": value}))
    return json.loads(f.read_text())["threshold"] if f.exists() else 0.70

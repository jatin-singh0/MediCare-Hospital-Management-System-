import sqlite3, os

BASE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(BASE, 'database', 'hospital.db')

def get_db():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    c.execute('PRAGMA foreign_keys=ON')
    return c

def query(sql, args=()):
    c = get_db()
    try:
        return [dict(r) for r in c.execute(sql, args).fetchall()]
    finally:
        c.close()

def init_db():
    """Create the database on first run. database/sample_data.sql is optional demo data."""
    if not os.path.exists(DB):
        os.makedirs(os.path.dirname(DB), exist_ok=True)
        c = sqlite3.connect(DB)
        for name in ('schema.sql', 'sample_data.sql'):
            path = os.path.join(BASE, 'database', name)
            if os.path.exists(path):
                with open(path, encoding='utf-8') as f:
                    c.executescript(f.read())
        c.close()

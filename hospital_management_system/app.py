import math, re, sqlite3
from datetime import datetime
from flask import Flask, jsonify, request, render_template, abort
from database import get_db, query, init_db

app = Flask(__name__)

# Whitelist of tables and their editable columns
FIELDS = {
    'patients': ['name', 'age', 'gender', 'phone', 'address'],
    'doctors': ['name', 'specialization', 'phone', 'fee'],
    'appointments': ['patient_id', 'doctor_id', 'date', 'time', 'reason', 'status'],
    'bills': ['patient_id', 'description', 'amount', 'bill_date', 'status'],
}
OPTIONAL = {'address', 'reason'}

SELECTS = {
    'patients': "SELECT *, 'P'||printf('%03d',id) code FROM patients ORDER BY id DESC",
    'doctors': "SELECT *, 'D'||printf('%03d',id) code FROM doctors ORDER BY id DESC",
    'appointments': "SELECT a.*, 'A'||printf('%03d',a.id) code, p.name patient, d.name doctor, d.specialization "
                    "FROM appointments a JOIN patients p ON p.id=a.patient_id JOIN doctors d ON d.id=a.doctor_id "
                    "ORDER BY a.date DESC, a.time DESC",
    'bills': "SELECT b.*, 'B'||printf('%03d',b.id) code, p.name patient "
             "FROM bills b JOIN patients p ON p.id=b.patient_id ORDER BY b.id DESC",
}

IN_USE = 'Cannot delete: this {} has appointments or bills. Delete those first.'


def to_int(x, label):
    try:
        return int(x)
    except ValueError:
        raise ValueError(label + ' must be a whole number')


def to_num(x, label):
    try:
        n = float(x)
    except ValueError:
        raise ValueError(label + ' must be a number')
    if not math.isfinite(n):
        raise ValueError(label + ' must be a number')
    return n


def check_date(x, label):
    try:
        datetime.strptime(x, '%Y-%m-%d')
    except ValueError:
        raise ValueError('Enter a valid ' + label)
    return x


def check_time(x):
    try:
        datetime.strptime(x, '%H:%M')
    except ValueError:
        raise ValueError('Enter a valid time')
    return x


def check_ref(table, x, label):
    i = to_int(x, label)
    if not query(f'SELECT id FROM {table} WHERE id=?', [i]):
        raise ValueError('Selected ' + label.lower() + ' does not exist')
    return i


def check_phone(x):
    if not re.fullmatch(r'\d{10}', x):
        raise ValueError('Phone must be 10 digits')
    return x


def check_in(x, allowed, label):
    if x not in allowed:
        raise ValueError('Invalid ' + label)
    return x


def clean(t, d, i=None):
    """Validate and convert the submitted form. Returns (values, error)."""
    v = {}
    for f in FIELDS[t]:
        x = str(d.get(f, '')).strip()
        if not x and f not in OPTIONAL:
            return None, f.replace('_', ' ').title() + ' is required'
        v[f] = x
    try:
        if t == 'patients':
            v['age'] = to_int(v['age'], 'Age')
            if not 0 <= v['age'] <= 150:
                raise ValueError('Age must be between 0 and 150')
            check_in(v['gender'], ('Male', 'Female', 'Other'), 'gender')
            check_phone(v['phone'])
        elif t == 'doctors':
            v['fee'] = to_num(v['fee'], 'Fee')
            if v['fee'] < 0:
                raise ValueError('Fee cannot be negative')
            check_phone(v['phone'])
        elif t == 'appointments':
            v['patient_id'] = check_ref('patients', v['patient_id'], 'Patient')
            v['doctor_id'] = check_ref('doctors', v['doctor_id'], 'Doctor')
            check_date(v['date'], 'date')
            check_time(v['time'])
            check_in(v['status'], ('Scheduled', 'Completed', 'Cancelled'), 'status')
            if v['status'] != 'Cancelled' and query(
                    "SELECT id FROM appointments WHERE doctor_id=? AND date=? AND time=? "
                    "AND status!='Cancelled' AND id!=?", [v['doctor_id'], v['date'], v['time'], i or 0]):
                raise ValueError('This doctor already has an appointment at that date and time')
        elif t == 'bills':
            v['patient_id'] = check_ref('patients', v['patient_id'], 'Patient')
            v['amount'] = to_num(v['amount'], 'Amount')
            if v['amount'] <= 0:
                raise ValueError('Amount must be greater than zero')
            check_date(v['bill_date'], 'bill date')
            check_in(v['status'], ('Paid', 'Unpaid'), 'status')
    except ValueError as e:
        return None, str(e)
    return v, None


def run(sql, args=()):
    """Run one write statement. Returns the number of rows changed."""
    c = get_db()
    try:
        with c:
            return c.execute(sql, args).rowcount
    finally:
        c.close()


def save(t, i=None):
    if t not in FIELDS:
        abort(404)
    v, err = clean(t, request.get_json(force=True, silent=True) or {}, i)
    if err:
        return jsonify(error=err), 400
    cols = FIELDS[t]
    vals = [v[c] for c in cols]
    try:
        if i:
            if not run(f'UPDATE {t} SET ' + ','.join(c + '=?' for c in cols) + ' WHERE id=?', vals + [i]):
                return jsonify(error='Record not found'), 404
        else:
            run(f'INSERT INTO {t}({",".join(cols)}) VALUES({",".join("?" * len(cols))})', vals)
    except sqlite3.IntegrityError:
        return jsonify(error='Invalid data or reference'), 400
    except sqlite3.Error:
        return jsonify(error='Database error. Please try again.'), 500
    return jsonify(ok=True)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/<t>')
def list_(t):
    if t not in SELECTS:
        abort(404)
    return jsonify(query(SELECTS[t]))


@app.route('/api/<t>', methods=['POST'])
def create(t):
    return save(t)


@app.route('/api/<t>/<int:i>', methods=['PUT'])
def update(t, i):
    return save(t, i)


@app.route('/api/<t>/<int:i>', methods=['DELETE'])
def delete(t, i):
    if t not in FIELDS:
        abort(404)
    try:
        run(f'DELETE FROM {t} WHERE id=?', [i])
    except sqlite3.IntegrityError:
        return jsonify(error=IN_USE.format(t[:-1])), 400
    except sqlite3.Error:
        return jsonify(error='Database error'), 500
    return jsonify(ok=True)


@app.route('/api/bills/<int:i>/pay', methods=['POST'])
def pay(i):
    if not run("UPDATE bills SET status='Paid' WHERE id=?", [i]):
        return jsonify(error='Bill not found'), 404
    return jsonify(ok=True)


if __name__ == '__main__':
    import threading, webbrowser
    init_db()
    threading.Timer(1.2, lambda: webbrowser.open('http://127.0.0.1:5000')).start()
    app.run(host='127.0.0.1', port=5000, debug=False)

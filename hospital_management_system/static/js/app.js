const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
const pad = n => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const D = { patients: [], doctors: [], appointments: [], bills: [] };  // data loaded from the server
const Q = {};                                                           // search text per section
let editing = null;

// Section config: cols = [key, heading, kind]; form = field definitions
const T = {
  patients: { t: 'Patients', i: '🧑', one: 'Patient',
    cols: [['code', 'ID'], ['name', 'Name'], ['age', 'Age'], ['gender', 'Gender'], ['phone', 'Phone'], ['address', 'Address']],
    form: [{ k: 'name', l: 'Full Name' }, { k: 'age', l: 'Age', type: 'number', attr: 'min="0" max="150" step="1"' },
      { k: 'gender', l: 'Gender', type: 'select', opts: ['Male', 'Female', 'Other'] }, { k: 'phone', l: 'Phone (10 digits)', type: 'tel', attr: 'maxlength="10" pattern="\\d{10}"' },
      { k: 'address', l: 'Address', opt: 1 }] },
  doctors: { t: 'Doctors', i: '🩺', one: 'Doctor',
    cols: [['code', 'ID'], ['name', 'Name'], ['specialization', 'Specialization'], ['phone', 'Phone'], ['fee', 'Fee', 'money']],
    form: [{ k: 'name', l: 'Doctor Name' }, { k: 'specialization', l: 'Specialization' },
      { k: 'phone', l: 'Phone (10 digits)', type: 'tel', attr: 'maxlength="10" pattern="\\d{10}"' }, { k: 'fee', l: 'Consultation Fee (₹)', type: 'number', attr: 'min="0" step="any"' }] },
  appointments: { t: 'Appointments', i: '📅', one: 'Appointment',
    cols: [['code', 'ID'], ['patient', 'Patient'], ['doctor', 'Doctor'], ['date', 'Date'], ['time', 'Time'], ['reason', 'Reason'], ['status', 'Status', 'tag']],
    form: [{ k: 'patient_id', l: 'Patient', type: 'ref', src: 'patients' }, { k: 'doctor_id', l: 'Doctor', type: 'ref', src: 'doctors' },
      { k: 'date', l: 'Date', type: 'date', def: today }, { k: 'time', l: 'Time', type: 'time', def: '09:00' }, { k: 'reason', l: 'Reason', opt: 1 },
      { k: 'status', l: 'Status', type: 'select', opts: ['Scheduled', 'Completed', 'Cancelled'] }] },
  bills: { t: 'Medical Bills', i: '🧾', one: 'Bill',
    cols: [['code', 'Bill No'], ['patient', 'Patient'], ['description', 'Description'], ['amount', 'Amount', 'money'], ['bill_date', 'Date'], ['status', 'Status', 'tag']],
    form: [{ k: 'patient_id', l: 'Patient', type: 'ref', src: 'patients' }, { k: 'description', l: 'Description (e.g. Consultation, Lab tests)' },
      { k: 'amount', l: 'Amount (₹)', type: 'number', attr: 'min="0.01" step="any"' }, { k: 'bill_date', l: 'Bill Date', type: 'date', def: today },
      { k: 'status', l: 'Status', type: 'select', opts: ['Unpaid', 'Paid'] }] }
};
const LBL = { patients: r => r.code + ' - ' + r.name, doctors: r => r.name + ' (' + r.specialization + ')' };

async function api(url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}
function toast(msg, err) {
  const t = $('#toast');
  t.textContent = msg; t.style.background = err ? '#dc2626' : '#2a2a2a'; t.style.border = err ? '0' : '1px solid #555'; t.style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 3000);
}
const closeM = () => $('#modal').classList.remove('on');

// ---------- rendering ----------
function cell([k, , kind], r) {
  if (kind === 'tag') return `<span class="tag ${esc(r[k])}">${esc(r[k])}</span>`;
  return kind === 'money' ? fmt(r[k]) : esc(r[k]);
}

function render(t) {
  const m = T[t], q = (Q[t] || '').trim().toLowerCase();
  const rows = D[t].filter(r => !q || Object.values(r).join(' ').toLowerCase().includes(q));
  const act = r => (t === 'bills' && r.status === 'Unpaid' ? `<button class="btn sm" onclick="pay(${r.id})">Mark Paid</button>` : '') +
    `<button class="btn sm dark" onclick="openForm('${t}',${r.id})">Edit</button><button class="btn sm outline" onclick="del('${t}',${r.id})">Delete</button>`;
  $('#tbl-' + t).innerHTML = `<tr>${m.cols.map(c => `<th>${c[1]}</th>`).join('')}<th></th></tr>` +
    (rows.map(r => `<tr>${m.cols.map(c => `<td>${cell(c, r)}</td>`).join('')}<td>${act(r)}</td></tr>`).join('') ||
      `<tr><td colspan="${m.cols.length + 1}" class="empty">No records found</td></tr>`);
}

function renderStats() {
  const sum = st => D.bills.filter(b => b.status === st).reduce((a, b) => a + b.amount, 0);
  const todayCount = D.appointments.filter(a => a.date === today && a.status !== 'Cancelled').length;
  const c = [['patients', 'Total Patients', D.patients.length], ['doctors', 'Total Doctors', D.doctors.length],
    ['appointments', "Today's Appointments", todayCount], ['bills', 'Pending Bills', fmt(sum('Unpaid'))], ['bills', 'Payments Received', fmt(sum('Paid'))]];
  $('#stats').innerHTML = c.map(x => `<a class="stat" href="#${x[0]}"><b>${x[2]}</b><small>${x[1]}</small></a>`).join('');
}

async function loadAll() {
  try {
    const res = await Promise.all(Object.keys(D).map(t => api('/api/' + t)));
    Object.keys(D).forEach((t, n) => D[t] = res[n]);
    renderStats();
    Object.keys(T).forEach(render);
  } catch (e) { toast(e.message, 1); }
}

// ---------- add / edit / delete ----------
function openForm(t, id) {
  const m = T[t], row = id ? D[t].find(r => r.id == id) : null;
  for (const f of m.form) {
    if (f.type === 'ref' && !D[f.src].length) { toast('Please add a ' + T[f.src].one.toLowerCase() + ' first', 1); return; }
  }
  editing = { t, id: id || null };
  $('#mt').textContent = (id ? 'Edit ' : 'Add ') + m.one;
  $('#fb').innerHTML = m.form.map(f => {
    const v = row ? row[f.k] : (f.def ?? '');
    let inp;
    if (f.type === 'select') inp = `<select name="${f.k}">${f.opts.map(o => `<option ${o == v ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    else if (f.type === 'ref') inp = `<select name="${f.k}">${D[f.src].map(r => `<option value="${r.id}" ${r.id == v ? 'selected' : ''}>${esc(LBL[f.src](r))}</option>`).join('')}</select>`;
    else inp = `<input name="${f.k}" type="${f.type || 'text'}" value="${esc(v)}" ${f.attr || ''} ${f.opt ? '' : 'required'}>`;
    return `<label>${f.l}${inp}</label>`;
  }).join('');
  $('#modal').classList.add('on');
}

$('#f').onsubmit = async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    await api(editing.id ? `/api/${editing.t}/${editing.id}` : '/api/' + editing.t, editing.id ? 'PUT' : 'POST', body);
    closeM(); toast('Saved successfully'); loadAll();

// live clock in the header
function tick() {
  const d = new Date();
  $('#clock').textContent = d.toLocaleTimeString('en-IN');
  $('#date').textContent = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
tick(); setInterval(tick, 1000);
  } catch (err) { toast(err.message, 1); }
};

async function del(t, id) {
  if (!confirm('Are you sure you want to delete this record?')) return;
  try { await api(`/api/${t}/${id}`, 'DELETE'); toast('Deleted successfully'); loadAll(); }
  catch (e) { toast(e.message, 1); }
}

async function pay(id) {
  try { await api(`/api/bills/${id}/pay`, 'POST'); toast('Bill marked as paid'); loadAll(); }
  catch (e) { toast(e.message, 1); }
}

$('#modal').onclick = e => { if (e.target.id === 'modal') closeM(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeM(); });

// ---------- build the page once ----------
$('#sections').innerHTML = Object.keys(T).map(t => `<section id="${t}">
  <div class="shead"><h2>${T[t].i} ${T[t].t}</h2><div class="tools">
    <input placeholder="🔍 Search..." oninput="Q.${t}=this.value;render('${t}')">
    <button class="btn" onclick="openForm('${t}')">+ Add ${T[t].one}</button></div></div>
  <div class="card scroll"><table id="tbl-${t}"></table></div></section>`).join('');
loadAll();

// live clock in the header
function tick() {
  const d = new Date();
  $('#clock').textContent = d.toLocaleTimeString('en-IN');
  $('#date').textContent = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
tick(); setInterval(tick, 1000);

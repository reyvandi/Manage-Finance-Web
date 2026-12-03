'use strict';

/* =========================================================
   Rey Finance — pencatatan keuangan pribadi
   Semua data disimpan di localStorage browser (tanpa server).

   Isi file ini, dari atas ke bawah:
   1. Pengaturan & data awal      6. Halaman-halaman
   2. Helper & format angka       7. Form (transaksi, dompet, dll)
   3. Penyimpanan data            8. Backup: ekspor / impor
   4. Hitungan keuangan           9. Tema
   5. Tampilan umum & navigasi   10. Event & mulai aplikasi
   ========================================================= */

/* ---------- 1. PENGATURAN & DATA AWAL ---------- */
const KEY = 'rey-finance-v2';
const THEME_KEY = 'rey-finance-theme';
const BACKUP_REMIND_DAYS = 14;

const DEFAULT_IN = ['Uang saku', 'Gaji', 'Penghasilan ojol', 'Bonus', 'Penjualan', 'Lainnya'];
const DEFAULT_OUT = [
  'Makanan & minuman', 'Transportasi & bensin', 'Kebutuhan kuliah', 'Belanja',
  'Hiburan', 'Kesehatan', 'Tagihan', 'Kebutuhan pribadi', 'Lainnya'
];

const TYPE_LABEL = { out: 'Pengeluaran', in: 'Pemasukan', transfer: 'Transfer', adjust: 'Penyesuaian saldo' };

const ICON = {
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  budget: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6"/></svg>',
  savings: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/></svg>',
  tag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>',
  data: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>',
  palette: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.6 0-1.3-1-1.7-1-2.9 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>'
};

/* ---------- 2. HELPER & FORMAT ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');

const BS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const rp = (n) => (n < 0 ? '−' : '') + 'Rp' + Math.abs(Math.round(n || 0)).toLocaleString('id-ID');
const rpShort = (n) => {
  const a = Math.abs(n);
  if (a >= 1e9) return (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M';
  if (a >= 1e6) return (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (a >= 1e3) return Math.round(n / 1e3) + ' rb';
  return String(Math.round(n));
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const addDays = (s, k) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d + k); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const monthKey = (date) => date.slice(0, 7);
const shiftMonth = (m, k) => {
  let y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + k;
  y += Math.floor(mo / 12);
  mo = ((mo % 12) + 12) % 12;
  return `${y}-${pad(mo + 1)}`;
};
const monthLabel = (m) => `${BL[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const monthShortLabel = (m) => `${BS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const monthShort = (m) => BS[+m.slice(5, 7) - 1];
const dateLabel = (d) => `${+d.slice(8, 10)} ${BS[+d.slice(5, 7) - 1]}`;
const dayLabel = (d) => {
  if (d === today()) return 'Hari ini';
  if (d === addDays(today(), -1)) return 'Kemarin';
  const [y, m, dd] = d.split('-').map(Number);
  const wd = HARI[new Date(y, m - 1, dd).getDay()];
  return `${wd}, ${dd} ${BS[m - 1]}${y !== new Date().getFullYear() ? ' ' + y : ''}`;
};
const digits = (v) => +(String(v ?? '').replace(/\D/g, '') || 0);
const formatInput = (v) => { const n = digits(v); return n ? n.toLocaleString('id-ID') : ''; };

/* ---------- 3. PENYIMPANAN DATA ---------- */
function emptyDb() {
  return {
    transactions: [], categories: [], wallets: [], budgets: [],
    savings_goals: [], savings_logs: [],
    settings: { budget: false, savings: false, lastBackup: null }
  };
}
function seedDb() {
  const d = emptyDb();
  d.wallets = [{ id: uid(), name: 'Tunai', initial: 0 }];
  d.categories = [
    ...DEFAULT_IN.map((name) => ({ id: uid(), name, type: 'in' })),
    ...DEFAULT_OUT.map((name) => ({ id: uid(), name, type: 'out' }))
  ];
  return d;
}

// Membersihkan data dari file backup / data lama supaya formatnya pasti benar.
// Menerima format Rey Finance lama (React) maupun yang baru.
function normalize(raw) {
  const d = raw && raw.data ? raw.data : raw;
  if (!d || !Array.isArray(d.transactions) || !Array.isArray(d.wallets)) return null;
  const isObj = (x) => x && typeof x === 'object' && typeof x.id === 'string';
  const okDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  let settings = { budget: false, savings: false, lastBackup: null };
  if (Array.isArray(d.settings)) d.settings.forEach((s) => { if (s && typeof s.key === 'string') settings[s.key] = s.value; });
  else if (d.settings && typeof d.settings === 'object') settings = { ...settings, ...d.settings };
  return {
    transactions: d.transactions.filter(isObj).map((t) => ({
      id: t.id,
      type: ['in', 'out', 'transfer', 'adjust'].includes(t.type) ? t.type : 'out',
      amount: t.type === 'adjust' ? (+t.amount || 0) : Math.abs(+t.amount || 0),
      date: okDate(t.date) ? t.date : today(),
      category: String(t.category || ''),
      wallet: String(t.wallet || ''),
      to: String(t.to || ''),
      note: String(t.note || ''),
      createdAt: +t.createdAt || Date.now()
    })),
    wallets: d.wallets.filter(isObj).map((w) => ({ id: w.id, name: String(w.name || 'Dompet'), initial: +w.initial || 0 })),
    categories: (d.categories || []).filter(isObj).map((c) => ({ id: c.id, name: String(c.name || 'Kategori'), type: c.type === 'in' ? 'in' : 'out' })),
    budgets: (d.budgets || []).filter((b) => b && typeof b.category === 'string').map((b) => ({ category: b.category, amount: +b.amount || 0 })),
    savings_goals: (d.savings_goals || []).filter(isObj).map((g) => ({ id: g.id, name: String(g.name || 'Target'), target: +g.target || 0, deadline: okDate(g.deadline) ? g.deadline : '' })),
    savings_logs: (d.savings_logs || []).filter(isObj).map((l) => ({ id: l.id, goal: String(l.goal || ''), date: okDate(l.date) ? l.date : today(), amount: +l.amount || 0 })),
    debts: normalizeDebts(d.debts),
    settings: { budget: !!settings.budget, savings: !!settings.savings, debts: !!settings.debts, lastBackup: settings.lastBackup || null }
  };
}

let firstRun = false;
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = normalize(JSON.parse(raw)); if (d) return d; }
  } catch (e) { /* data rusak / storage tidak tersedia */ }
  firstRun = true;
  return seedDb();
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch (e) { toast('Gagal menyimpan di browser ini'); return false; }
}

// Pindahkan data dari versi lama (React + IndexedDB) kalau ada, sekali saja.
function readOldIndexedDB() {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    let req;
    try { req = indexedDB.open('rey-finance'); } catch (e) { return resolve(null); }
    req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (e) { /* abaikan */ } };
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
    req.onsuccess = () => {
      const idb = req.result;
      const names = [...idb.objectStoreNames];
      if (!names.includes('transactions')) { idb.close(); return resolve(null); }
      const out = {};
      let left = names.length;
      const done = () => { if (--left === 0) { idb.close(); resolve(out); } };
      const tr = idb.transaction(names, 'readonly');
      names.forEach((n) => {
        const r = tr.objectStore(n).getAll();
        r.onsuccess = () => { out[n] = r.result; done(); };
        r.onerror = () => { out[n] = []; done(); };
      });
    };
  });
}
async function migrateOld() {
  const old = await readOldIndexedDB();
  if (!old) return;
  const d = normalize(old);
  if (!d || (!d.transactions.length && !d.wallets.length)) return;
  if (!d.wallets.length) d.wallets = seedDb().wallets;
  if (!d.categories.length) d.categories = seedDb().categories;
  db = d;
  save();
  render();
  toast(`Data lama dipindahkan: ${d.transactions.length} transaksi`);
}

/* ---------- 4. HITUNGAN KEUANGAN ---------- */
// Saldo dompet = saldo awal + pemasukan − pengeluaran − transfer keluar + transfer masuk
function walletBalance(w) {
  let b = w.initial || 0;
  for (const t of db.transactions) {
    if (t.type === 'in' && t.wallet === w.id) b += t.amount;
    else if (t.type === 'out' && t.wallet === w.id) b -= t.amount;
    else if (t.type === 'adjust' && t.wallet === w.id) b += t.amount;
    else if (t.type === 'transfer') {
      if (t.wallet === w.id) b -= t.amount;
      if (t.to === w.id) b += t.amount;
    }
  }
  return b;
}
const totalBalance = () => db.wallets.reduce((a, w) => a + walletBalance(w), 0);
const inMonth = (list, m) => list.filter((t) => monthKey(t.date) === m);
function sums(list) {
  let income = 0, expense = 0;
  for (const t of list) {
    if (t.type === 'in') income += t.amount;
    else if (t.type === 'out') expense += t.amount;
  }
  return { income, expense };
}
function expenseByCategory(list) {
  const r = {};
  for (const t of list) if (t.type === 'out') r[t.category] = (r[t.category] || 0) + t.amount;
  return Object.entries(r).sort((a, b) => b[1] - a[1]);
}
const sortTx = (list, dir = 'new') => {
  const s = [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  return dir === 'old' ? s.reverse() : s;
};
const savedAmount = (goalId) => db.savings_logs.filter((l) => l.goal === goalId).reduce((a, l) => a + l.amount, 0);
const catName = (id) => (db.categories.find((c) => c.id === id) || {}).name || 'Tanpa kategori';
const walletName = (id) => (db.wallets.find((w) => w.id === id) || {}).name || '?';

/* ---------- 5. TAMPILAN UMUM & NAVIGASI ---------- */
let month = monthKey(today());

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
function openModal(html, onMount) {
  $('#modal-body').innerHTML = html;
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
  if (onMount) onMount($('#modal-body'));
}
function closeModal() {
  $('#modal').hidden = true;
  $('#modal-body').innerHTML = '';
  document.body.style.overflow = '';
}
function modalHead(title) {
  return `<div class="modal-head"><h3>${esc(title)}</h3><button type="button" class="icon-btn plain" data-close aria-label="Tutup">${ICON.x}</button></div>`;
}
function confirmBox(title, msg, okLabel = 'Hapus') {
  return new Promise((res) => {
    openModal(`${modalHead(title)}<p class="muted">${esc(msg)}</p>
      <div class="form-actions"><button class="btn" data-a="no">Batal</button><button class="btn danger" data-a="yes">${esc(okLabel)}</button></div>`,
    (b) => {
      $('[data-a=no]', b).onclick = () => { closeModal(); res(false); };
      $('[data-a=yes]', b).onclick = () => { closeModal(); res(true); };
      $('[data-close]', b).onclick = () => { closeModal(); res(false); };
    });
  });
}

const ROUTES = {
  ringkasan: { title: 'Ringkasan', month: true, render: pageHome },
  transaksi: { title: 'Transaksi', month: true, render: pageTransactions },
  dompet: { title: 'Dompet', render: pageWallets },
  menu: { title: 'Menu', render: pageMenu },
  analisis: { title: 'Analisis', month: true, back: 'menu', render: pageAnalysis, after: bindAnalysis },
  anggaran: { title: 'Anggaran', month: true, back: 'menu', feature: 'budget', render: pageBudgets },
  tabungan: { title: 'Tabungan', back: 'menu', feature: 'savings', render: pageSavings },
  utang: { title: 'Utang & piutang', back: 'menu', feature: 'debts', render: pageDebts, after: bindDebts },
  kategori: { title: 'Kategori', back: 'menu', render: pageCategories },
  data: { title: 'Backup & data', back: 'menu', render: pageData }
};
function currentRoute() {
  const r = location.hash.slice(1);
  const def = ROUTES[r];
  if (!def || (def.feature && !db.settings[def.feature])) return 'ringkasan';
  return r;
}
const go = (r) => { if (location.hash.slice(1) === r) render(); else location.hash = r; };

function render() {
  const r = currentRoute();
  const def = ROUTES[r];
  $('#page-title').textContent = def.title;
  $('#back-btn').hidden = !def.back;
  $('#month-switch').hidden = !def.month;
  $('#month-label').textContent = monthShortLabel(month);
  $$('.nav-btn').forEach((b) => {
    const on = b.dataset.go === r || (def.back && b.dataset.go === def.back);
    b.classList.toggle('active', !!on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('#view').innerHTML = def.render();
  if (def.after) def.after();
}

/* ---------- 6. HALAMAN ---------- */

// Daftar transaksi. group = true: dikelompokkan per tanggal.
function txItem(t) {
  const transfer = t.type === 'transfer', adjust = t.type === 'adjust';
  const title = t.note || (transfer ? 'Transfer' : adjust ? 'Penyesuaian saldo' : catName(t.category));
  const sub = transfer ? `${walletName(t.wallet)} → ${walletName(t.to)}` : adjust ? `Penyesuaian · ${walletName(t.wallet)}` : `${catName(t.category)} · ${walletName(t.wallet)}`;
  const amount = transfer ? rp(t.amount) : adjust ? (t.amount < 0 ? '−' : '+') + rp(Math.abs(t.amount)) : (t.type === 'in' ? '+' : '−') + rp(t.amount);
  const cls = transfer || adjust ? 'muted' : t.type === 'in' ? 'pos' : 'neg';
  const sign = transfer ? '⇄' : adjust ? '≈' : t.type === 'in' ? '+' : '−';
  return `<button class="tx" data-edit-tx="${esc(t.id)}">
    <span class="ic ${t.type}" aria-hidden="true">${sign}</span>
    <span><span class="t">${esc(title)}</span><span class="s">${esc(sub)}</span></span>
    <span class="a num ${cls}">${amount}<small class="tx-time">${txTime(t)}</small></span>
  </button>`;
}
function txList(items, empty = 'Belum ada transaksi.', group = false) {
  if (!items.length) return `<div class="empty-text">${esc(empty)}</div>`;
  if (!group) return `<div class="tx-list">${items.map(txItem).join('')}</div>`;
  const groups = [];
  items.forEach((t) => {
    const g = groups[groups.length - 1];
    if (g && g.date === t.date) g.items.push(t); else groups.push({ date: t.date, items: [t] });
  });
  return groups.map((g) => {
    const s = sums(g.items);
    const [y, mo, dd] = g.date.split('-').map(Number);
    const tag = g.date === today() ? 'Hari ini' : g.date === addDays(today(), -1) ? 'Kemarin' : '';
    return `<div class="tx-group">
      <div class="tx-day">
        <div class="tx-date"><b class="num">${dd}</b><span>${HARI[new Date(y, mo - 1, dd).getDay()]}<br>${BS[mo - 1]} ${y}</span>${tag ? `<em>${tag}</em>` : ''}</div>
        <div class="tx-day-sum num">${s.income ? `<span class="pos">+${rp(s.income)}</span>` : ''}${s.expense ? `<span class="neg">−${rp(s.expense)}</span>` : ''}</div>
      </div>
      <div class="card tx-card"><div class="tx-list">${g.items.map(txItem).join('')}</div></div>
    </div>`;
  }).join('');
}
function barItem(label, right, value, max, color) {
  const p = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return `<div class="bar-item">
    <div class="bar-top"><span>${label}</span><span class="num">${right}</span></div>
    <div class="track"><span style="width:${p.toFixed(1)}%;background:${color}"></span></div>
  </div>`;
}
function budgetBars(limit) {
  const spent = Object.fromEntries(expenseByCategory(inMonth(db.transactions, month)));
  const list = db.budgets.filter((b) => b.amount > 0).slice(0, limit || 99);
  if (!list.length) return '<div class="empty-text">Belum ada anggaran. Atur batasnya di bawah.</div>';
  return list.map((b) => {
    const s = spent[b.category] || 0;
    const p = s / b.amount;
    const left = b.amount - s;
    const [color, note] = p >= 1 ? ['var(--neg)', `<span class="xs neg"><b>Lewat batas</b> ${rp(-left)}</span>`]
      : p >= 0.8 ? ['var(--warn)', `<span class="xs warn"><b>Hampir habis</b> · sisa ${rp(left)}</span>`]
      : ['var(--pos)', `<span class="xs muted">Sisa ${rp(left)}</span>`];
    return `<div class="stack" style="gap:4px">${barItem(esc(catName(b.category)), `${rp(s)} / ${rp(b.amount)}`, s, b.amount, color)}${note}</div>`;
  }).join('');
}
function backupDue() {
  if (!db.transactions.length) return false;
  return !db.settings.lastBackup || Date.now() - db.settings.lastBackup > BACKUP_REMIND_DAYS * 864e5;
}

/* --- Ringkasan --- */
function pageHome() {
  const monthTx = inMonth(db.transactions, month);
  const { income, expense } = sums(monthTx);
  const net = income - expense;
  const total = totalBalance();
  const byCat = expenseByCategory(monthTx);
  const short = monthShort(month);

  // grafik 6 bulan
  const months = [...Array(6)].map((_, k) => shiftMonth(month, k - 5));
  const data = months.map((m) => sums(inMonth(db.transactions, m)));
  const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
  const chart = months.map((m, i) => `
    <div class="chart-col" title="${monthLabel(m)}: masuk ${rp(data[i].income)}, keluar ${rp(data[i].expense)}">
      <div class="chart-bars">
        <span style="height:${((data[i].income / max) * 100).toFixed(1)}%;background:var(--pos)"></span>
        <span style="height:${((data[i].expense / max) * 100).toFixed(1)}%;background:var(--neg)"></span>
      </div>
      <span class="m ${m === month ? 'now' : ''}">${monthShort(m)}</span>
    </div>`).join('');

  const banner = backupDue() ? `
    <div class="banner">
      <p>${db.settings.lastBackup ? `Sudah lebih dari ${BACKUP_REMIND_DAYS} hari sejak backup terakhir.` : 'Kamu belum pernah backup data.'} Data hanya ada di perangkat ini.</p>
      <button class="btn sm" data-act="export">Backup</button>
    </div>` : '';

  const budgetCard = db.settings.budget ? `
    <section class="card">
      <div class="card-head"><h2>Anggaran ${short}</h2><a class="btn sm ghost" href="#anggaran">Atur</a></div>
      ${budgetBars(4).replace('Atur batasnya di bawah.', 'Atur di menu Anggaran.')}
    </section>` : '';
  const savingsCard = db.settings.savings ? `
    <section class="card">
      <div class="card-head"><h2>Target tabungan</h2><a class="btn sm ghost" href="#tabungan">Lihat</a></div>
      ${db.savings_goals.length ? db.savings_goals.slice(0, 3).map((g) => {
        const s = savedAmount(g.id);
        return barItem(esc(g.name), `${rp(s)} / ${rp(g.target)}`, s, g.target, 'var(--pos)');
      }).join('') : '<div class="empty-text">Belum ada target.</div>'}
    </section>` : '';

  return `
    ${banner}
    <section class="card balance">
      <div class="card-head">
        <span class="card-label">Total saldo</span>
        <button class="icon-btn plain eye-btn" data-act="toggle-hide" aria-label="${isHidden() ? 'Tampilkan saldo' : 'Sembunyikan saldo'}">${eyeIcon(isHidden())}</button>
      </div>
      <div class="big num ${total < 0 && !isHidden() ? 'neg' : ''}">${money(total)}</div>
      <div class="wallet-mini">
        ${db.wallets.slice(0, 4).map((w) => `<a href="#dompet"><span>${esc(w.name)}</span><span class="num">${money(walletBalance(w))}</span></a>`).join('')}
        ${db.wallets.length > 4 ? `<a href="#dompet"><span class="muted">+${db.wallets.length - 4} dompet lain</span><span>${ICON.chev}</span></a>` : ''}
      </div>
    </section>

    <div class="quick">
      <button class="btn out-btn" data-act="add" data-type="out">− Pengeluaran</button>
      <button class="btn in-btn" data-act="add" data-type="in">+ Pemasukan</button>
    </div>

    <div class="desk-grid">
      <section class="card">
        <div class="card-head"><h2>${monthLabel(month)}</h2><span class="sm muted">${monthTx.length} transaksi</span></div>
        <div class="tiles">
          <div class="tile"><span class="k">Pemasukan</span><span class="v num pos">${rp(income)}</span></div>
          <div class="tile"><span class="k">Pengeluaran</span><span class="v num neg">${rp(expense)}</span></div>
        </div>
        <div class="net-row">
          <span class="muted sm">Selisih${income > 0 ? ` · ${Math.round((net / income) * 100)}% tersisa` : ''}</span>
          <b class="num ${net < 0 ? 'neg' : net > 0 ? 'pos' : ''}">${rp(net)}</b>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h2>6 bulan terakhir</h2>
          <div class="legend"><span><i class="dot" style="background:var(--pos)"></i>Masuk</span><span><i class="dot" style="background:var(--neg)"></i>Keluar</span></div>
        </div>
        <div class="chart">${chart}</div>
      </section>

      ${analysisCard()}

      ${budgetCard}
      ${savingsCard}
      ${db.settings.debts ? debtCard() : ''}

      <section class="card">
        <div class="card-head"><h2>Transaksi terbaru</h2><a class="btn sm ghost" href="#transaksi">Semua</a></div>
        ${txList(sortTx(monthTx).slice(0, 5), `Belum ada transaksi di ${monthLabel(month)}. Tekan tombol + untuk mulai.`)}
      </section>
    </div>`;
}

/* --- Transaksi --- */
const txf = { q: '', scope: 'month', type: '', cat: '', sort: 'new' };
function txResults() {
  let list = txf.scope === 'month' ? inMonth(db.transactions, month) : db.transactions;
  if (txf.type) list = list.filter((t) => t.type === txf.type);
  if (txf.cat) list = list.filter((t) => t.category === txf.cat);
  if (txf.q) {
    const s = txf.q.toLowerCase();
    list = list.filter((t) => `${t.note} ${catName(t.category)} ${walletName(t.wallet)}`.toLowerCase().includes(s));
  }
  list = sortTx(list, txf.sort);
  const { income, expense } = sums(list);
  return `
    <div class="sum-line"><span>${list.length} transaksi</span><span class="pos num">+${rp(income)}</span><span class="neg num">−${rp(expense)}</span></div>
    ${txList(list, 'Tidak ada transaksi yang cocok.', true)}`;
}
function pageTransactions() {
  return `
    ${todayCard()}
    <div class="filter-bar">
      <label class="search">${ICON.search}
        <input type="search" class="input" id="tx-q" placeholder="Cari keterangan, kategori…" value="${esc(txf.q)}" aria-label="Cari transaksi">
      </label>
      <div class="chips scroll" id="tx-types">
        ${[['', 'Semua'], ['out', 'Pengeluaran'], ['in', 'Pemasukan'], ['transfer', 'Transfer'], ['adjust', 'Penyesuaian']].map(([v, l]) =>
          `<button class="chip ${txf.type === v ? 'on' : ''}" data-txtype="${v}" aria-pressed="${txf.type === v}">${l}</button>`).join('')}
      </div>
      <div class="grid2">
        <select class="input" id="tx-scope" aria-label="Periode">
          <option value="month" ${txf.scope === 'month' ? 'selected' : ''}>${monthLabel(month)}</option>
          <option value="all" ${txf.scope === 'all' ? 'selected' : ''}>Semua waktu</option>
        </select>
        <select class="input" id="tx-sort" aria-label="Urutan">
          <option value="new" ${txf.sort === 'new' ? 'selected' : ''}>Terbaru</option>
          <option value="old" ${txf.sort === 'old' ? 'selected' : ''}>Terlama</option>
        </select>
      </div>
      <select class="input" id="tx-cat" aria-label="Kategori">
        <option value="">Semua kategori</option>
        ${db.categories.map((c) => `<option value="${esc(c.id)}" ${txf.cat === c.id ? 'selected' : ''}>${esc(c.name)} (${c.type === 'in' ? 'masuk' : 'keluar'})</option>`).join('')}
      </select>
    </div>
    <div id="tx-results" class="stack">${txResults()}</div>`;
}
ROUTES.transaksi.after = () => {
  const refresh = () => { $('#tx-results').innerHTML = txResults(); };
  $('#tx-q').addEventListener('input', (e) => { txf.q = e.target.value; refresh(); });
  $('#tx-scope').addEventListener('change', (e) => { txf.scope = e.target.value; refresh(); });
  $('#tx-sort').addEventListener('change', (e) => { txf.sort = e.target.value; refresh(); });
  $('#tx-cat').addEventListener('change', (e) => { txf.cat = e.target.value; refresh(); });
  $('#tx-types').addEventListener('click', (e) => {
    const b = e.target.closest('[data-txtype]');
    if (!b) return;
    txf.type = b.dataset.txtype;
    $$('[data-txtype]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    refresh();
  });
};

/* --- Dompet --- */
function pageWallets() {
  return `
    <section class="card balance">
      <span class="card-label">Total semua dompet</span>
      <div class="big num ${totalBalance() < 0 ? 'neg' : ''}">${rp(totalBalance())}</div>
    </section>
    <div class="btn-row">
      <button class="btn" data-act="transfer">⇄ Transfer</button>
      <button class="btn primary" data-act="wallet-new">+ Dompet</button>
    </div>
    <div class="desk-grid">
      ${db.wallets.map((w) => {
        const list = db.transactions.filter((t) => t.wallet === w.id || t.to === w.id);
        const bal = walletBalance(w);
        return `<section class="card wallet-card">
          <div class="card-head"><h2>${esc(w.name)}</h2><button class="btn sm" data-edit-wallet="${esc(w.id)}">Ubah</button></div>
          <div class="bal num ${bal < 0 ? 'neg' : ''}">${rp(bal)}</div>
          <span class="sm muted">Saldo awal ${rp(w.initial)} · ${list.length} transaksi${lastAdjustText(w)}</span>
          <button class="btn sm" data-adjust="${esc(w.id)}">≈ Sesuaikan saldo</button>
          ${list.length ? txList(sortTx(list).slice(0, 3)) : ''}
        </section>`;
      }).join('')}
    </div>
    <p class="section-note">Transfer antar-dompet memindahkan saldo tanpa dihitung sebagai pemasukan atau pengeluaran.</p>`;
}

/* --- Menu --- */
function pageMenu() {
  const item = (href, icon, title, sub, isButton) => {
    const inner = `<span class="mi">${icon}</span><span class="tx-text"><b>${title}</b><span>${sub}</span></span><span class="chev">${ICON.chev}</span>`;
    return isButton ? `<button class="menu-item" data-act="${href}">${inner}</button>` : `<a class="menu-item" href="#${href}">${inner}</a>`;
  };
  const sw = (key, title, desc) => `
    <label class="menu-item" style="cursor:pointer">
      <span class="tx-text"><b>${title}</b><span>${desc}</span></span>
      <span class="switch"><input type="checkbox" data-feature="${key}" ${db.settings[key] ? 'checked' : ''} aria-label="${title}"><span></span></span>
    </label>`;
  return `
    <section class="card menu-list">
      ${db.settings.budget ? item('anggaran', ICON.budget, 'Anggaran', 'Batas pengeluaran bulanan per kategori') : ''}
      ${db.settings.savings ? item('tabungan', ICON.savings, 'Tabungan', 'Target, setoran, dan progres') : ''}
      ${db.settings.debts ? item('utang', ICON.tag, 'Utang & piutang', 'Siapa utang ke siapa, cicilan, pengingat') : ''}
      ${item('analisis', ICON.budget, 'Analisis', 'Grafik & kesimpulan: kamu boros di mana')}
      ${item('kategori', ICON.tag, 'Kategori', 'Tambah, ubah, atau hapus kategori')}
      ${item('data', ICON.data, 'Backup & data', 'Ekspor, impor, CSV, hapus data')}
      ${item('theme', ICON.palette, 'Tema', 'Ganti warna tampilan', true)}
    </section>
    <div class="card-label" style="padding:4px 2px 0">Fitur tambahan</div>
    <section class="card menu-list">
      ${sw('budget', 'Anggaran', 'Batas bulanan per kategori + peringatan')}
      ${sw('savings', 'Tabungan', 'Target, tenggat, setor/ambil, progres')}
      ${sw('debts', 'Catatan utang', 'Piutang & utang ke teman, cicilan, pengingat WA')}
    </section>
    <p class="section-note">Semua data tersimpan di perangkat ini, tanpa server dan tanpa login. Rutin backup dari menu Backup &amp; data.</p>`;
}

/* --- Anggaran --- */
function pageBudgets() {
  const outs = db.categories.filter((c) => c.type === 'out');
  const val = (id) => (db.budgets.find((b) => b.category === id) || {}).amount || 0;
  return `
    <section class="card">
      <h2>Realisasi ${monthLabel(month)}</h2>
      <div id="budget-bars" class="stack">${budgetBars()}</div>
    </section>
    <section class="card">
      <h2>Batas bulanan per kategori</h2>
      <p class="sm muted">Kosongkan untuk tanpa batas. Berlaku setiap bulan. Peringatan muncul di 80%.</p>
      <div class="stack">
        ${outs.map((c) => `<label class="budget-row"><span>${esc(c.name)}</span>
          <input class="input amount-sm num" inputmode="numeric" data-amount data-budget="${esc(c.id)}" placeholder="Rp0" value="${formatInput(val(c.id))}" aria-label="Batas ${esc(c.name)}"></label>`).join('')}
      </div>
    </section>`;
}
ROUTES.anggaran.after = () => {
  $$('[data-budget]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const amount = digits(inp.value);
      const cat = inp.dataset.budget;
      db.budgets = db.budgets.filter((b) => b.category !== cat);
      if (amount) db.budgets.push({ category: cat, amount });
      save();
      $('#budget-bars').innerHTML = budgetBars();
    });
  });
};

/* --- Tabungan --- */
function pageSavings() {
  const totalSaved = db.savings_goals.reduce((a, g) => a + savedAmount(g.id), 0);
  return `
    <section class="card balance">
      <span class="card-label">Total tabungan</span>
      <div class="big num">${rp(totalSaved)}</div>
    </section>
    <button class="btn primary block" data-act="goal-new">+ Target baru</button>
    ${db.savings_goals.length ? `<div class="desk-grid">${db.savings_goals.map((g) => {
      const s = savedAmount(g.id);
      const hist = db.savings_logs.filter((l) => l.goal === g.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
      return `<section class="card">
        <div class="card-head"><h2>${esc(g.name)}</h2><button class="btn sm" data-edit-goal="${esc(g.id)}">Ubah</button></div>
        ${barItem(g.deadline ? `<span class="muted">s.d. ${dateLabel(g.deadline)} ${g.deadline.slice(0, 4)}</span>` : '<span class="muted">Tanpa tenggat</span>', `${rp(s)} / ${rp(g.target)}`, s, g.target, 'var(--pos)')}
        <span class="sm muted">${g.target > s ? `Kurang ${rp(g.target - s)}` : '<b class="pos">Target tercapai</b>'}${g.target > 0 ? ` · ${Math.round((s / g.target) * 100)}%` : ''}</span>
        <div class="btn-row">
          <button class="btn sm" data-log="${esc(g.id)}:1">+ Setor</button>
          <button class="btn sm" data-log="${esc(g.id)}:-1">− Ambil</button>
        </div>
        ${hist.length ? `<div>${hist.map((l) => `
          <div class="goal-log"><span class="d">${dateLabel(l.date)}</span><span class="spacer">${l.amount < 0 ? 'Pengambilan' : 'Setoran'}</span>
            <b class="num ${l.amount < 0 ? 'neg' : 'pos'}">${rp(l.amount)}</b>
            <button class="icon-btn plain" data-del-log="${esc(l.id)}" aria-label="Hapus catatan">${ICON.x}</button></div>`).join('')}</div>` : ''}
      </section>`;
    }).join('')}</div>` : '<section class="card"><div class="empty-text">Buat target pertama, misalnya "Laptop baru" atau "Dana darurat".</div></section>'}
    <p class="section-note">Tabungan dicatat terpisah dari saldo dompet. Kalau uangnya dipindah ke rekening khusus, catat juga sebagai transfer.</p>`;
}

/* --- Kategori --- */
function pageCategories() {
  const chips = (type) => db.categories.filter((c) => c.type === type)
    .map((c) => `<button class="cat-chip" data-edit-cat="${esc(c.id)}">${esc(c.name)} <span class="muted">✎</span></button>`).join('') || '<span class="muted sm">Belum ada.</span>';
  return `
    <button class="btn primary block" data-act="cat-new">+ Kategori baru</button>
    <section class="card"><h2>Pengeluaran</h2><div class="chips">${chips('out')}</div></section>
    <section class="card"><h2>Pemasukan</h2><div class="chips">${chips('in')}</div></section>
    <p class="section-note">Ketuk kategori untuk mengubah nama atau menghapusnya.</p>`;
}

/* --- Backup & data --- */
function pageData() {
  const last = db.settings.lastBackup ? new Date(db.settings.lastBackup).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'belum pernah';
  return `
    <section class="card">
      <h2>Backup</h2>
      <p class="sm muted">Data hanya tersimpan di browser perangkat ini. Backup rutin, terutama sebelum ganti HP, ganti browser, atau hapus data browser.</p>
      <button class="btn primary big" data-act="export">Ekspor backup (JSON)</button>
      <button class="btn big" data-act="import">Impor backup (JSON)</button>
      <span class="sm muted">Backup terakhir: <b>${last}</b></span>
    </section>
    <section class="card">
      <h2>Excel</h2>
      <p class="sm muted">Unduh semua transaksi sebagai CSV yang bisa dibuka di Excel atau Google Sheets.</p>
      <button class="btn" data-act="csv">Ekspor CSV</button>
    </section>
    <section class="card">
      <h2>Ringkasan data</h2>
      <span class="sm muted">${db.transactions.length} transaksi · ${db.wallets.length} dompet · ${db.categories.length} kategori · ${db.savings_goals.length} target tabungan</span>
      <button class="btn danger" data-act="reset">Hapus semua data</button>
    </section>`;
}

/* ---------- 7. FORM ---------- */

/* --- Form transaksi (tambah / ubah) --- */
function openTxForm({ tx = null, type = null } = {}) {
  if (!db.wallets.length) { toast('Buat dompet dulu di menu Dompet'); return; }
  const f = {
    type: tx ? tx.type : type || 'out',
    amount: tx ? formatInput(tx.amount) : '',
    date: tx ? tx.date : today(),
    cat: tx ? tx.category : '',
    wallet: tx ? tx.wallet : db.wallets[0].id,
    to: tx ? tx.to : (db.wallets[1] || {}).id || '',
    note: tx ? tx.note : ''
  };
  let error = '';

  const draw = (focusAmount) => {
    const cats = db.categories.filter((c) => c.type === f.type);
    if (f.type !== 'transfer' && !cats.some((c) => c.id === f.cat)) f.cat = (cats[0] || {}).id || '';
    const walletChips = (field) => db.wallets.map((w) =>
      `<button type="button" class="chip ${f[field] === w.id ? 'on' : ''}" data-pick="${field}" data-val="${esc(w.id)}">${esc(w.name)}</button>`).join('');
    const isToday = f.date === today(), isYesterday = f.date === addDays(today(), -1);
    openModal(`
      ${modalHead(tx ? 'Ubah transaksi' : 'Catat transaksi')}
      <form id="tx-form" class="stack" novalidate style="gap:14px">
        <div class="seg">
          ${['out', 'in', 'transfer'].map((v) => `<button type="button" class="${f.type === v ? 'on ' + v : ''}" data-ftype="${v}">${TYPE_LABEL[v]}</button>`).join('')}
        </div>
        ${tx ? '' : scanButton(f)}
        <label class="label">Nominal
          <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="f-amount" inputmode="numeric" data-amount placeholder="0" value="${esc(f.amount)}" autocomplete="off"></span>
        </label>
        ${f.type !== 'transfer' ? `
          <div class="label">Kategori<div class="chips">${cats.map((c) => `<button type="button" class="chip ${f.cat === c.id ? 'on' : ''}" data-pick="cat" data-val="${esc(c.id)}">${esc(c.name)}</button>`).join('') || '<span class="sm">Belum ada kategori. Tambah di Menu → Kategori.</span>'}</div></div>
          ${db.wallets.length > 1 ? `<div class="label">Dompet<div class="chips">${walletChips('wallet')}</div></div>` : ''}
        ` : `
          <div class="label">Dari dompet<div class="chips">${walletChips('wallet')}</div></div>
          <div class="label">Ke dompet<div class="chips">${walletChips('to')}</div></div>
        `}
        <div class="label">Tanggal
          <div class="row">
            <button type="button" class="chip ${isToday ? 'on' : ''}" data-date="${today()}">Hari ini</button>
            <button type="button" class="chip ${isYesterday ? 'on' : ''}" data-date="${addDays(today(), -1)}">Kemarin</button>
            <input type="date" class="input" id="f-date" value="${esc(f.date)}" style="flex:1;height:38px;line-height:36px" aria-label="Tanggal">
          </div>
        </div>
        <label class="label">Keterangan
          <input class="input" id="f-note" maxlength="120" placeholder="mis. Nasi goreng, bensin, gaji" value="${esc(f.note)}">
        </label>
        ${error ? `<p class="form-error">${esc(error)}</p>` : ''}
        <div class="form-actions">
          ${tx ? '<button type="button" class="btn danger" data-a="delete">Hapus</button>' : ''}
          <button type="submit" class="btn primary big">Simpan</button>
        </div>
      </form>`,
    (b) => {
      const amt = $('#f-amount', b);
      amt.addEventListener('input', () => { f.amount = formatInput(amt.value); });
      bindScan(b, f, draw);
      $('#f-note', b).addEventListener('input', (e) => { f.note = e.target.value; });
      $('#f-date', b).addEventListener('change', (e) => { if (e.target.value) { f.date = e.target.value; draw(); } });
      // listener dipasang di form (bukan modal) supaya tidak menumpuk tiap kali digambar ulang
      $('#tx-form', b).addEventListener('click', (e) => {
        const t = e.target.closest('button');
        if (!t || t.type === 'submit') return;
        if (t.dataset.ftype) { f.type = t.dataset.ftype; error = ''; draw(); }
        else if (t.dataset.pick) { f[t.dataset.pick] = t.dataset.val; draw(); }
        else if (t.dataset.date) { f.date = t.dataset.date; draw(); }
        else if (t.dataset.a === 'delete') deleteTx(tx.id);
      });
      $('#tx-form', b).addEventListener('submit', (e) => {
        e.preventDefault();
        const n = digits(f.amount);
        error = '';
        if (!n) error = 'Isi nominalnya dulu.';
        else if (f.type !== 'transfer' && !f.cat) error = 'Pilih kategori dulu.';
        else if (f.type === 'transfer' && (!f.to || f.to === f.wallet)) error = db.wallets.length < 2 ? 'Butuh minimal dua dompet untuk transfer.' : 'Pilih dompet tujuan yang berbeda.';
        if (error) { draw(); return; }
        const row = {
          id: tx ? tx.id : uid(),
          type: f.type,
          amount: n,
          date: f.date || today(),
          category: f.type === 'transfer' ? '' : f.cat,
          wallet: f.wallet,
          to: f.type === 'transfer' ? f.to : '',
          note: f.note.trim(),
          createdAt: tx ? tx.createdAt : Date.now()
        };
        if (tx) db.transactions = db.transactions.map((x) => (x.id === tx.id ? row : x));
        else { db.transactions.push(row); month = monthKey(row.date); }
        save();
        closeModal();
        render();
        toast(tx ? 'Transaksi diperbarui' : `${TYPE_LABEL[row.type]} ${rp(row.amount)} tersimpan`);
      });
      if (focusAmount) setTimeout(() => amt.focus(), 60);
    });
  };
  draw(!tx);
}
async function deleteTx(id) {
  const ok = await confirmBox('Hapus transaksi?', 'Transaksi ini akan dihapus permanen.');
  if (!ok) return;
  db.transactions = db.transactions.filter((t) => t.id !== id);
  save();
  render();
  toast('Transaksi dihapus');
}

/* --- Form dompet --- */
function openWalletForm(w = null) {
  openModal(`
    ${modalHead(w ? 'Ubah dompet' : 'Dompet baru')}
    <form id="w-form" class="stack" novalidate>
      <label class="label">Nama<input class="input" id="w-name" maxlength="40" placeholder="mis. BCA, DANA, GoPay" value="${esc(w ? w.name : '')}"></label>
      <label class="label">Saldo awal
        <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="w-initial" inputmode="numeric" data-amount placeholder="0" value="${w ? formatInput(w.initial) : ''}"></span>
      </label>
      <p class="form-error" id="w-error" hidden></p>
      <div class="form-actions">
        ${w ? '<button type="button" class="btn danger" data-a="delete">Hapus</button>' : ''}
        <button type="submit" class="btn primary big">Simpan</button>
      </div>
    </form>`,
  (b) => {
    const err = (m) => { const e = $('#w-error', b); e.textContent = m; e.hidden = false; };
    $('[data-close]', b).onclick = closeModal;
    if (!w) setTimeout(() => $('#w-name', b).focus(), 60);
    $('#w-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#w-name', b).value.trim();
      if (!name) return err('Isi nama dompet dulu.');
      const row = { id: w ? w.id : uid(), name, initial: digits($('#w-initial', b).value) };
      if (w) db.wallets = db.wallets.map((x) => (x.id === w.id ? row : x)); else db.wallets.push(row);
      save(); closeModal(); render();
      toast(w ? 'Dompet diperbarui' : 'Dompet ditambahkan');
    });
    const del = $('[data-a=delete]', b);
    if (del) del.onclick = async () => {
      if (db.transactions.some((t) => t.wallet === w.id || t.to === w.id)) return err('Dompet ini masih punya transaksi. Hapus atau pindahkan transaksinya dulu.');
      if (db.wallets.length < 2) return err('Minimal harus ada satu dompet.');
      if (!(await confirmBox('Hapus dompet?', `Dompet "${w.name}" akan dihapus.`))) return;
      db.wallets = db.wallets.filter((x) => x.id !== w.id);
      save(); render(); toast('Dompet dihapus');
    };
  });
}

/* --- Form target tabungan --- */
function openGoalForm(g = null) {
  openModal(`
    ${modalHead(g ? 'Ubah target' : 'Target tabungan baru')}
    <form id="g-form" class="stack" novalidate>
      <label class="label">Nama target<input class="input" id="g-name" maxlength="60" placeholder="mis. Laptop baru" value="${esc(g ? g.name : '')}"></label>
      <label class="label">Nominal target
        <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="g-target" inputmode="numeric" data-amount placeholder="0" value="${g ? formatInput(g.target) : ''}"></span>
      </label>
      <label class="label">Tenggat (opsional)<input type="date" class="input" id="g-deadline" value="${esc(g ? g.deadline : '')}"></label>
      <p class="form-error" id="g-error" hidden></p>
      <div class="form-actions">
        ${g ? '<button type="button" class="btn danger" data-a="delete">Hapus</button>' : ''}
        <button type="submit" class="btn primary big">Simpan</button>
      </div>
    </form>`,
  (b) => {
    $('[data-close]', b).onclick = closeModal;
    $('#g-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#g-name', b).value.trim();
      if (!name) { const er = $('#g-error', b); er.textContent = 'Isi nama target dulu.'; er.hidden = false; return; }
      const row = { id: g ? g.id : uid(), name, target: digits($('#g-target', b).value), deadline: $('#g-deadline', b).value || '' };
      if (g) db.savings_goals = db.savings_goals.map((x) => (x.id === g.id ? row : x)); else db.savings_goals.push(row);
      save(); closeModal(); render();
      toast(g ? 'Target diperbarui' : 'Target ditambahkan');
    });
    const del = $('[data-a=delete]', b);
    if (del) del.onclick = async () => {
      if (!(await confirmBox('Hapus target?', `Target "${g.name}" beserta riwayat setorannya akan dihapus.`))) return;
      db.savings_goals = db.savings_goals.filter((x) => x.id !== g.id);
      db.savings_logs = db.savings_logs.filter((l) => l.goal !== g.id);
      save(); render(); toast('Target dihapus');
    };
  });
}

/* --- Form setor / ambil tabungan --- */
function openLogForm(goalId, sign) {
  const g = db.savings_goals.find((x) => x.id === goalId);
  if (!g) return;
  const saved = savedAmount(g.id);
  openModal(`
    ${modalHead(`${sign > 0 ? 'Setor ke' : 'Ambil dari'} ${g.name}`)}
    <form id="l-form" class="stack" novalidate>
      <label class="label">Nominal
        <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="l-amount" inputmode="numeric" data-amount placeholder="0"></span>
      </label>
      <label class="label">Tanggal<input type="date" class="input" id="l-date" value="${today()}"></label>
      <p class="form-error" id="l-error" hidden></p>
      <button type="submit" class="btn primary big">Simpan</button>
    </form>`,
  (b) => {
    $('[data-close]', b).onclick = closeModal;
    setTimeout(() => $('#l-amount', b).focus(), 60);
    $('#l-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      const a = digits($('#l-amount', b).value);
      const err = (m) => { const er = $('#l-error', b); er.textContent = m; er.hidden = false; };
      if (!a) return err('Isi nominalnya dulu.');
      if (sign < 0 && a > saved) return err(`Melebihi saldo tabungan (${rp(saved)}).`);
      db.savings_logs.push({ id: uid(), goal: g.id, date: $('#l-date', b).value || today(), amount: a * sign });
      save(); closeModal(); render();
      toast(sign > 0 ? 'Setoran dicatat' : 'Pengambilan dicatat');
    });
  });
}

/* --- Form kategori --- */
function openCategoryForm(c = null) {
  openModal(`
    ${modalHead(c ? 'Ubah kategori' : 'Kategori baru')}
    <form id="c-form" class="stack" novalidate>
      <label class="label">Nama<input class="input" id="c-name" maxlength="40" value="${esc(c ? c.name : '')}"></label>
      ${c ? `<span class="sm muted">Jenis: ${c.type === 'in' ? 'Pemasukan' : 'Pengeluaran'}</span>` : `
      <div class="seg" id="c-type">
        <button type="button" class="on out" data-ctype="out">Pengeluaran</button>
        <button type="button" data-ctype="in">Pemasukan</button>
      </div>`}
      <p class="form-error" id="c-error" hidden></p>
      <div class="form-actions">
        ${c ? '<button type="button" class="btn danger" data-a="delete">Hapus</button>' : ''}
        <button type="submit" class="btn primary big">Simpan</button>
      </div>
    </form>`,
  (b) => {
    let type = c ? c.type : 'out';
    $('[data-close]', b).onclick = closeModal;
    if (!c) {
      setTimeout(() => $('#c-name', b).focus(), 60);
      $('#c-type', b).addEventListener('click', (e) => {
        const t = e.target.closest('[data-ctype]');
        if (!t) return;
        type = t.dataset.ctype;
        $$('[data-ctype]', b).forEach((x) => { x.className = x === t ? `on ${type}` : ''; });
      });
    }
    $('#c-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#c-name', b).value.trim();
      if (!name) { const er = $('#c-error', b); er.textContent = 'Isi nama kategori dulu.'; er.hidden = false; return; }
      const row = { id: c ? c.id : uid(), name, type };
      if (c) db.categories = db.categories.map((x) => (x.id === c.id ? row : x)); else db.categories.push(row);
      save(); closeModal(); render();
      toast(c ? 'Kategori diperbarui' : 'Kategori ditambahkan');
    });
    const del = $('[data-a=delete]', b);
    if (del) del.onclick = async () => {
      const used = db.transactions.filter((t) => t.category === c.id).length;
      const msg = used ? `Kategori ini dipakai ${used} transaksi. Transaksinya tetap ada, tapi jadi "Tanpa kategori".` : `Kategori "${c.name}" akan dihapus.`;
      if (!(await confirmBox('Hapus kategori?', msg))) return;
      db.categories = db.categories.filter((x) => x.id !== c.id);
      db.budgets = db.budgets.filter((x) => x.category !== c.id);
      save(); render(); toast('Kategori dihapus');
    };
  });
}

/* ---------- 8. BACKUP: EKSPOR / IMPOR ---------- */
function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function exportJSON() {
  // format sama dengan Rey Finance versi lama, jadi backup lama & baru saling cocok
  const data = {
    transactions: db.transactions, categories: db.categories, wallets: db.wallets, budgets: db.budgets,
    savings_goals: db.savings_goals, savings_logs: db.savings_logs, debts: db.debts || [],
    settings: [{ key: 'budget', value: db.settings.budget }, { key: 'savings', value: db.settings.savings }, { key: 'debts', value: !!db.settings.debts }, { key: 'lastBackup', value: Date.now() }]
  };
  download(`rey-finance-backup-${today()}.json`, JSON.stringify({ app: 'rey-finance', version: 2, exported: new Date().toISOString(), data }, null, 1), 'application/json');
  db.settings.lastBackup = Date.now();
  save();
  render();
  toast('File backup diunduh');
}
function exportCSV() {
  const label = { in: 'Pemasukan', out: 'Pengeluaran', transfer: 'Transfer', adjust: 'Penyesuaian saldo' };
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Tanggal', 'Jenis', 'Nominal', 'Kategori', 'Dompet', 'Ke dompet', 'Keterangan'],
    ...sortTx(db.transactions).map((t) => [
      t.date, label[t.type], t.amount,
      t.type === 'transfer' ? '' : catName(t.category),
      walletName(t.wallet), t.type === 'transfer' ? walletName(t.to) : '', t.note
    ])
  ];
  // ; sebagai pemisah agar langsung rapi di Excel berbahasa Indonesia
  download(`rey-finance-transaksi-${today()}.csv`, '﻿' + rows.map((r) => r.map(q).join(';')).join('\r\n'), 'text/csv');
  toast('File CSV diunduh');
}
function importFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let raw;
    try { raw = JSON.parse(reader.result); } catch (e) { toast('File bukan JSON yang valid'); return; }
    const data = normalize(raw);
    if (!data) { toast('Ini bukan file backup Rey Finance'); return; }
    const dup = data.transactions.filter((t) => db.transactions.some((x) => x.id === t.id)).length;
    openModal(`
      ${modalHead('Impor backup')}
      <p>${data.transactions.length} transaksi, ${data.wallets.length} dompet, ${data.categories.length} kategori${data.savings_goals.length ? `, ${data.savings_goals.length} target tabungan` : ''}.
      ${dup ? ` ${dup} transaksi sudah ada dan akan dilewati kalau digabung.` : ''}</p>
      <p class="sm muted"><b>Gabungkan</b> menambah data yang belum ada. <b>Ganti semua</b> menghapus data sekarang lalu memakai isi backup.</p>
      <div class="stack">
        <button class="btn primary big" data-a="merge">Gabungkan</button>
        <button class="btn danger" data-a="replace">Ganti semua</button>
      </div>`,
    (b) => {
      $('[data-close]', b).onclick = closeModal;
      $('[data-a=merge]', b).onclick = () => {
        let added = 0;
        const addMissing = (key, idField = 'id') => {
          const have = new Set(db[key].map((x) => x[idField]));
          data[key].forEach((row) => { if (!have.has(row[idField])) { db[key].push(row); if (key === 'transactions') added++; } });
        };
        db.debts = db.debts || [];
        ['transactions', 'categories', 'wallets', 'savings_goals', 'savings_logs', 'debts'].forEach((k) => addMissing(k));
        addMissing('budgets', 'category');
        save(); closeModal(); render();
        toast(`${added} transaksi baru ditambahkan`);
      };
      $('[data-a=replace]', b).onclick = () => {
        db = data;
        if (!db.wallets.length) db.wallets = seedDb().wallets;
        save(); closeModal(); render();
        toast('Data diganti dari backup');
      };
    });
  };
  reader.readAsText(file);
}
async function resetAll() {
  const ok = await confirmBox('Hapus semua data?', 'Semua transaksi, dompet, kategori, anggaran, dan tabungan akan dihapus. Backup dulu kalau ragu. Tidak bisa dibatalkan.', 'Hapus semua');
  if (!ok) return;
  db = seedDb();
  save(); render();
  toast('Semua data dihapus');
}

/* ---------- 9. TEMA (daftar tema dibaca otomatis dari themes.css) ---------- */
function discoverThemes() {
  const out = [];
  const seen = new Set();
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch (e) { continue; }
    for (const r of rules) {
      if (!r.selectorText) continue;
      const m = r.selectorText.match(/\[data-theme=["']?([\w-]+)["']?\]/);
      if (!m || seen.has(m[1])) continue;
      seen.add(m[1]);
      const g = (k) => r.style.getPropertyValue(k).trim();
      out.push({ id: m[1], name: (g('--theme-name') || m[1]).replace(/^["']|["']$/g, ''), swatch: [g('--bg'), g('--card'), g('--pos'), g('--accent')] });
    }
  }
  return out;
}
const currentTheme = () => document.documentElement.getAttribute('data-theme') || 'senja';
function applyTheme(id) {
  document.documentElement.setAttribute('data-theme', id);
  try { localStorage.setItem(THEME_KEY, id); } catch (e) { /* abaikan */ }
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && bg) meta.setAttribute('content', bg);
}
function openThemePicker() {
  const themes = discoverThemes();
  const draw = () => {
    const cur = currentTheme();
    openModal(`
      ${modalHead('Pilih tema')}
      <div class="theme-grid">
        ${themes.map((t) => `<button class="theme-opt ${t.id === cur ? 'on' : ''}" data-theme-id="${esc(t.id)}" aria-pressed="${t.id === cur}">
          <span class="theme-sw">${t.swatch.map((c) => `<span style="background:${esc(c)}"></span>`).join('')}</span>
          <span class="theme-name">${esc(t.name)}${t.id === cur ? ' · aktif' : ''}</span></button>`).join('')}
      </div>
      <p class="xs muted">Tema tersimpan di perangkat ini. Tambah tema baru lewat file themes.css.</p>`,
    (b) => {
      $('[data-close]', b).onclick = closeModal;
      $$('[data-theme-id]', b).forEach((btn) => { btn.onclick = () => { applyTheme(btn.dataset.themeId); draw(); }; });
    });
  };
  draw();
}

/* ---------- 10. EVENT & MULAI APLIKASI ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('button, a');
  if (!el || el.closest('#modal-body')) return;
  const d = el.dataset;
  if (d.go) return go(d.go);
  if (d.month) { month = shiftMonth(month, Number(d.month)); return render(); }
  if (d.editTx) { const t = db.transactions.find((x) => x.id === d.editTx); if (t) openTxDetail(t); return; }
  if (d.adjust) return openAdjustForm(d.adjust);
  if (d.editWallet) return openWalletForm(db.wallets.find((x) => x.id === d.editWallet));
  if (d.editGoal) return openGoalForm(db.savings_goals.find((x) => x.id === d.editGoal));
  if (d.editCat) return openCategoryForm(db.categories.find((x) => x.id === d.editCat));
  if (d.log) { const [id, s] = d.log.split(':'); return openLogForm(id, Number(s)); }
  if (d.delLog) {
    return confirmBox('Hapus catatan?', 'Catatan setoran/pengambilan ini akan dihapus.').then((ok) => {
      if (!ok) return;
      db.savings_logs = db.savings_logs.filter((l) => l.id !== d.delLog);
      save(); render();
    });
  }
  switch (d.act) {
    case 'add': return openTxForm({ type: d.type || 'out' });
    case 'transfer': return db.wallets.length < 2 ? toast('Butuh minimal dua dompet untuk transfer') : openTxForm({ type: 'transfer' });
    case 'wallet-new': return openWalletForm();
    case 'goal-new': return openGoalForm();
    case 'cat-new': return openCategoryForm();
    case 'export': return exportJSON();
    case 'csv': return exportCSV();
    case 'import': return $('#import-file').click();
    case 'reset': return resetAll();
    case 'theme': return openThemePicker();
    case 'toggle-hide': toggleHide(); return render();
  }
});

// tombol kembali di bar atas
$('#back-btn').addEventListener('click', () => go(ROUTES[currentRoute()].back || 'ringkasan'));

// nyalakan / matikan fitur tambahan
document.addEventListener('change', (e) => {
  const key = e.target.dataset && e.target.dataset.feature;
  if (!key) return;
  db.settings[key] = e.target.checked;
  save();
  render();
  toast(`${{ budget: 'Anggaran', savings: 'Tabungan', debts: 'Catatan utang' }[key] || 'Fitur'} ${e.target.checked ? 'dinyalakan' : 'dimatikan'}`);
});

// format nominal otomatis (1000000 → 1.000.000) di semua kolom uang
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el.hasAttribute || !el.hasAttribute('data-amount')) return;
  const before = el.value;
  const formatted = formatInput(before);
  if (formatted !== before) {
    el.value = formatted;
    try { el.setSelectionRange(formatted.length, formatted.length); } catch (err) { /* abaikan */ }
  }
});

// tutup modal: tombol X, ketuk area gelap, atau tombol Esc
$('#modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

$('#import-file').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) importFile(f);
  e.target.value = '';
});

window.addEventListener('hashchange', () => { closeModal(); render(); window.scrollTo(0, 0); $('#view').scrollTo(0, 0); });

// minta browser supaya data tidak dihapus otomatis (kalau didukung)
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* abaikan */ }

render();
if (firstRun) { save(); migrateOld(); }

/* PWA: bisa dipasang di layar utama & dibuka offline */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

/* ---------- 11. SCAN BUKTI PEMBAYARAN (OCR di HP, tanpa server) ----------
   Membaca screenshot bukti bayar (e-wallet / m-banking) dengan Tesseract.js.
   Gambar tidak dikirim ke mana pun; library dimuat hanya saat tombol Scan ditekan. */
const TESS_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
let tessLoading = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!tessLoading) {
    tessLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = TESS_URL;
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => { tessLoading = null; reject(new Error('gagal memuat')); };
      document.head.appendChild(s);
    });
  }
  return tessLoading;
}

const MONTHS = {
  jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, ags: 8, agt: 8, aug: 8,
  sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12
};
// "35.000" / "35,000.00" / "15000,00" → 35000 / 35000 / 15000
function toAmount(s) {
  s = s.replace(/\s/g, '');
  if (/[.,]\d{2}$/.test(s) && (/\d[.,]\d{3}/.test(s.slice(0, -3)) || /^\d+[.,]\d{2}$/.test(s))) s = s.slice(0, -3);
  return +s.replace(/\D/g, '') || 0;
}
function parseReceipt(text) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const low = lines.map((l) => l.toLowerCase());
  const t = low.join('\n');
  const AMT = /(?:rp|idr)\s*[.:]?\s*(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|\d+(?:[.,]\d{2})?)/gi;
  const NUM = /(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?)/g;
  const SKIP = /saldo|sisa|biaya|admin|fee|poin|point|cashback|diskon|potongan|limit|promo/;
  const KEY = /total|jumlah|nominal|dibayar|pembayaran|bayar|amount|nilai|transfer/;
  const found = (line, re) => [...line.matchAll(re)].map((m) => toAmount(m[1])).filter((n) => n >= 100 && n < 1e11);
  const inLine = (i) => (lines[i] && !SKIP.test(low[i]) ? found(lines[i], AMT).concat(found(lines[i], NUM)) : []);

  // 1) nominal di baris berkata kunci (Total, Jumlah, Nominal…) atau baris sesudahnya
  let amount = 0;
  for (let i = 0; i < lines.length && !amount; i++) {
    if (!KEY.test(low[i]) || SKIP.test(low[i])) continue;
    const c = inLine(i).length ? inLine(i) : inLine(i + 1);
    if (c.length) amount = Math.max(...c);
  }
  // 2) kalau tidak ada: nominal "Rp…" yang paling sering muncul (selain saldo/biaya)
  if (!amount) {
    const all = [];
    lines.forEach((l, i) => { if (!SKIP.test(low[i])) all.push(...found(l, AMT)); });
    if (all.length) {
      const count = {};
      all.forEach((n) => { count[n] = (count[n] || 0) + 1; });
      amount = all.sort((a, b) => (count[b] - count[a]) || (b - a))[0];
    }
  }

  // tanggal: "28 Nov 2026", "28 November 2026", "28/11/2026", "2026-11-28"
  const valid = (y, m, d) => {
    y = +y; m = +m; d = +d;
    if (y < 100) y += 2000;
    if (!m || m > 12 || !d || d > 31 || y < 2000) return '';
    const s = `${y}-${pad(m)}-${pad(d)}`;
    return s <= today() ? s : '';
  };
  let date = '';
  for (const m of t.matchAll(/(\d{1,2})[\s\-.]*(jan|feb|mar|apr|mei|may|jun|jul|agu|ags|agt|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?[\s\-.,]*(\d{4}|\d{2})\b/g)) {
    const mo = MONTHS[m[2].slice(0, 3)];
    if (mo && (date = valid(m[3], mo, m[1]))) break;
  }
  if (!date) { const m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) date = valid(m[1], m[2], m[3]); }
  if (!date) { const m = t.match(/(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4}|\d{2})\b/); if (m) date = valid(m[3], m[2], m[1]); }

  // penerima / merchant
  let merchant = '';
  const clean = (s) => s.replace(/[|*_~•]+/g, ' ').replace(/\s+/g, ' ').trim();
  const okName = (s) => s && s.length >= 2 && s.replace(/\D/g, '').length < s.length / 2 && !/rp\s*\d/i.test(s);
  for (let i = 0; i < lines.length && !merchant; i++) {
    const a = lines[i].match(/^(?:nama penerima|penerima|kepada|ke|merchant|nama merchant|nama toko|toko|tujuan|outlet|bayar ke|dibayar ke|paid to|pay to|recipient)\b\s*:?\s*(.*)$/i);
    const b = lines[i].match(/(?:pembayaran|bayar|transfer|kirim(?: uang)?)\s+(?:ke|kepada)\s*:?\s*(.*)$/i);
    const m = a || b;
    if (!m) continue;
    const cand = clean(m[1] || '') || clean(lines[i + 1] || '');
    if (okName(cand)) merchant = cand.slice(0, 40);
  }

  const type = /(diterima|uang masuk|dana masuk|menerima|transfer masuk)/.test(t) ? 'in' : 'out';
  return { amount, date, merchant, type };
}

function scanButton(f) {
  return `<button type="button" class="btn scan-btn" data-scan ${f._scanning ? 'disabled' : ''}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10"/></svg>
      <span data-scan-label>${f._scanning ? 'Membaca bukti…' : 'Scan bukti pembayaran'}</span>
    </button>
    <input type="file" accept="image/*" data-scan-file hidden>`;
}
function bindScan(b, f, draw) {
  const btn = $('[data-scan]', b);
  const input = $('[data-scan-file]', b);
  if (!btn || !input) return;
  btn.onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const label = (txt) => { const l = $('[data-scan-label]'); if (l) l.textContent = txt; };
    f._scanning = true;
    draw();
    label('Menyiapkan pembaca…');
    try {
      const T = await loadTesseract();
      const { data } = await T.recognize(file, 'ind+eng', {
        logger: (m) => { if (m.status === 'recognizing text') label(`Membaca bukti… ${Math.round(m.progress * 100)}%`); }
      });
      const r = parseReceipt(data.text || '');
      f._scanning = false;
      if (r.amount) f.amount = formatInput(r.amount);
      if (r.date) f.date = r.date;
      if (f.type !== 'transfer') f.type = r.type;
      if (r.merchant && !f.note.trim()) f.note = r.merchant;
      if ($('#tx-form')) draw();
      toast(r.amount ? `Terbaca ${rp(r.amount)}${r.date ? ' · ' + dateLabel(r.date) : ''}. Cek lagi sebelum simpan.` : 'Nominal tidak terbaca, isi manual ya.');
    } catch (e) {
      f._scanning = false;
      if ($('#tx-form')) draw();
      toast(navigator.onLine ? 'Gagal membaca gambar. Coba screenshot yang lebih jelas.' : 'Scan pertama kali butuh internet.');
    }
  };
}

/* ---------- 12. CATATAN UTANG & PIUTANG ----------
   Piutang = teman utang ke kamu. Utangku = kamu utang ke orang.
   Bisa dicicil, ada jatuh tempo, dan tombol "Ingatkan via WA". */
function normalizeDebts(list) {
  if (!Array.isArray(list)) return [];
  const okDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  return list.filter((x) => x && typeof x.id === 'string').map((x) => ({
    id: x.id,
    kind: x.kind === 'borrowed' ? 'borrowed' : 'lent',
    person: String(x.person || 'Tanpa nama'),
    amount: Math.abs(+x.amount || 0),
    date: okDate(x.date) ? x.date : today(),
    due: okDate(x.due) ? x.due : '',
    note: String(x.note || ''),
    payments: Array.isArray(x.payments)
      ? x.payments.filter((p) => p && p.id).map((p) => ({ id: String(p.id), date: okDate(p.date) ? p.date : today(), amount: Math.abs(+p.amount || 0) }))
      : [],
    createdAt: +x.createdAt || Date.now()
  }));
}
function debtPaid(d) { return d.payments.reduce((a, p) => a + p.amount, 0); }
function debtLeft(d) { return Math.max(0, d.amount - debtPaid(d)); }
function debtTotals() {
  let lent = 0, borrowed = 0;
  (db.debts || []).forEach((d) => { if (d.kind === 'lent') lent += debtLeft(d); else borrowed += debtLeft(d); });
  return { lent, borrowed };
}
function debtTiles() {
  const { lent, borrowed } = debtTotals();
  return `<div class="tiles">
      <div class="tile"><span class="k">Orang utang ke kamu</span><span class="v num pos">${rp(lent)}</span></div>
      <div class="tile"><span class="k">Kamu utang</span><span class="v num neg">${rp(borrowed)}</span></div>
    </div>`;
}
// kartu kecil di Ringkasan
function debtCard() {
  return `<section class="card">
      <div class="card-head"><h2>Utang & piutang</h2><a class="btn sm ghost" href="#utang">Lihat</a></div>
      ${debtTiles()}
    </section>`;
}
function debtWaLink(d) {
  const text = `Halo ${d.person}, mau ngingetin soal utang ${rp(debtLeft(d))}${d.note ? ` (${d.note})` : ''} ya. Makasih!`;
  return 'https://wa.me/?text=' + encodeURIComponent(text);
}
function debtItem(d) {
  const paid = debtPaid(d), left = debtLeft(d);
  const p = d.amount ? Math.min(100, (paid / d.amount) * 100) : 0;
  let status = '<span class="xs muted">Tanpa jatuh tempo</span>';
  if (!left) status = '<span class="xs pos"><b>Lunas</b></span>';
  else if (d.due && d.due < today()) status = `<span class="xs neg"><b>Lewat jatuh tempo</b> · ${dateLabel(d.due)}</span>`;
  else if (d.due) status = `<span class="xs muted">Jatuh tempo ${dateLabel(d.due)} ${d.due.slice(0, 4)}</span>`;
  return `<section class="card ${left ? '' : 'debt-done'}">
      <div class="card-head"><h2>${esc(d.person)}</h2><button class="btn sm" data-debt-edit="${esc(d.id)}">Ubah</button></div>
      <div class="debt-amt num ${left ? (d.kind === 'lent' ? 'pos' : 'neg') : 'muted'}">${rp(left)}</div>
      <span class="sm muted">dari ${rp(d.amount)} · ${dateLabel(d.date)}${d.note ? ' · ' + esc(d.note) : ''}</span>
      <div class="track"><span style="width:${p.toFixed(1)}%;background:var(--pos)"></span></div>
      ${status}
      ${left ? `<div class="btn-row">
        <button class="btn sm" data-debt-pay="${esc(d.id)}">${d.kind === 'lent' ? 'Terima bayaran' : 'Bayar'}</button>
        ${d.kind === 'lent' ? `<a class="btn sm" href="${debtWaLink(d)}" target="_blank" rel="noopener">Ingatkan via WA</a>` : ''}
      </div>` : ''}
      ${d.payments.length ? `<div>${[...d.payments].sort((a, b) => b.date.localeCompare(a.date)).map((pm) => `
        <div class="goal-log"><span class="d">${dateLabel(pm.date)}</span><span class="spacer">${d.kind === 'lent' ? 'Diterima' : 'Dibayar'}</span>
          <b class="num">${rp(pm.amount)}</b>
          <button class="icon-btn plain" data-debt-delpay="${esc(d.id)}:${esc(pm.id)}" aria-label="Hapus pembayaran">${ICON.x}</button></div>`).join('')}</div>` : ''}
    </section>`;
}
function pageDebts() {
  const tab = pageDebts.tab || 'lent';
  const list = (db.debts || []).filter((d) => d.kind === tab)
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || b.createdAt - a.createdAt);
  const active = list.filter((d) => debtLeft(d));
  const done = list.filter((d) => !debtLeft(d));
  return `
    ${debtTiles()}
    <div class="seg">
      <button class="${tab === 'lent' ? 'on in' : ''}" data-debt-tab="lent">Piutang</button>
      <button class="${tab === 'borrowed' ? 'on out' : ''}" data-debt-tab="borrowed">Utangku</button>
    </div>
    <button class="btn primary block" data-debt-new>+ Catat ${tab === 'lent' ? 'piutang' : 'utang'}</button>
    ${active.length ? `<div class="desk-grid">${active.map(debtItem).join('')}</div>`
      : `<section class="card"><div class="empty-text">${tab === 'lent' ? 'Belum ada yang utang ke kamu.' : 'Kamu tidak punya utang. Mantap!'}</div></section>`}
    ${done.length ? `<div class="card-label" style="padding:4px 2px 0">Sudah lunas</div><div class="desk-grid">${done.map(debtItem).join('')}</div>` : ''}
    <p class="section-note">Catatan utang terpisah dari saldo dompet. Kalau uangnya benar-benar keluar/masuk dompet, catat juga sebagai transaksi.</p>`;
}
function bindDebts() {
  $('#view').onclick = (e) => {
    const t = e.target.closest('[data-debt-tab], [data-debt-new], [data-debt-edit], [data-debt-pay], [data-debt-delpay]');
    if (!t) return;
    const find = (id) => (db.debts || []).find((x) => x.id === id);
    const ds = t.dataset;
    if (ds.debtTab) { pageDebts.tab = ds.debtTab; render(); }
    else if (t.hasAttribute('data-debt-new')) openDebtForm(null, pageDebts.tab || 'lent');
    else if (ds.debtEdit) openDebtForm(find(ds.debtEdit));
    else if (ds.debtPay) openDebtPayForm(find(ds.debtPay));
    else if (ds.debtDelpay) {
      const [did, pid] = ds.debtDelpay.split(':');
      confirmBox('Hapus pembayaran?', 'Catatan pembayaran ini akan dihapus.').then((ok) => {
        if (!ok) return;
        const d = find(did);
        if (d) d.payments = d.payments.filter((p) => p.id !== pid);
        save(); render();
      });
    }
  };
}
function openDebtForm(d = null, kind = 'lent') {
  let k = d ? d.kind : kind;
  const names = [...new Set((db.debts || []).map((x) => x.person))];
  openModal(`
    ${modalHead(d ? 'Ubah catatan utang' : 'Catat utang')}
    <form id="d-form" class="stack" novalidate>
      <div class="seg" id="d-kind">
        <button type="button" class="${k === 'lent' ? 'on in' : ''}" data-k="lent">Teman utang ke aku</button>
        <button type="button" class="${k === 'borrowed' ? 'on out' : ''}" data-k="borrowed">Aku utang</button>
      </div>
      <label class="label">Nama orang<input class="input" id="d-person" maxlength="40" list="d-names" placeholder="mis. Andi" value="${esc(d ? d.person : '')}"></label>
      <datalist id="d-names">${names.map((n) => `<option value="${esc(n)}"></option>`).join('')}</datalist>
      <label class="label">Nominal
        <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="d-amount" inputmode="numeric" data-amount placeholder="0" value="${d ? formatInput(d.amount) : ''}"></span>
      </label>
      <div class="grid2">
        <label class="label">Tanggal<input type="date" class="input" id="d-date" value="${esc(d ? d.date : today())}"></label>
        <label class="label">Jatuh tempo (opsional)<input type="date" class="input" id="d-due" value="${esc(d ? d.due : '')}"></label>
      </div>
      <label class="label">Keterangan<input class="input" id="d-note" maxlength="80" placeholder="mis. Patungan makan, pinjam buat bensin" value="${esc(d ? d.note : '')}"></label>
      <p class="form-error" id="d-error" hidden></p>
      <div class="form-actions">
        ${d ? '<button type="button" class="btn danger" data-a="delete">Hapus</button>' : ''}
        <button type="submit" class="btn primary big">Simpan</button>
      </div>
    </form>`,
  (b) => {
    const err = (m) => { const e = $('#d-error', b); e.textContent = m; e.hidden = false; };
    $('[data-close]', b).onclick = closeModal;
    if (!d) setTimeout(() => $('#d-person', b).focus(), 60);
    $('#d-kind', b).addEventListener('click', (e) => {
      const t = e.target.closest('[data-k]');
      if (!t) return;
      k = t.dataset.k;
      $$('[data-k]', b).forEach((x) => { x.className = x === t ? `on ${k === 'lent' ? 'in' : 'out'}` : ''; });
    });
    $('#d-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      const person = $('#d-person', b).value.trim();
      const amount = digits($('#d-amount', b).value);
      if (!person) return err('Isi nama orangnya dulu.');
      if (!amount) return err('Isi nominalnya dulu.');
      if (d && amount < debtPaid(d)) return err(`Nominal tidak boleh lebih kecil dari yang sudah dibayar (${rp(debtPaid(d))}).`);
      const row = {
        id: d ? d.id : uid(), kind: k, person, amount,
        date: $('#d-date', b).value || today(), due: $('#d-due', b).value || '',
        note: $('#d-note', b).value.trim(), payments: d ? d.payments : [], createdAt: d ? d.createdAt : Date.now()
      };
      db.debts = db.debts || [];
      if (d) db.debts = db.debts.map((x) => (x.id === d.id ? row : x)); else db.debts.push(row);
      pageDebts.tab = k;
      save(); closeModal(); render();
      toast(d ? 'Catatan utang diperbarui' : `${k === 'lent' ? 'Piutang' : 'Utang'} ${rp(amount)} dicatat`);
    });
    const del = $('[data-a=delete]', b);
    if (del) del.onclick = async () => {
      if (!(await confirmBox('Hapus catatan?', `Catatan utang "${d.person}" beserta riwayat pembayarannya akan dihapus.`))) return;
      db.debts = db.debts.filter((x) => x.id !== d.id);
      save(); render(); toast('Catatan utang dihapus');
    };
  });
}
function openDebtPayForm(d) {
  if (!d) return;
  const left = debtLeft(d);
  openModal(`
    ${modalHead(d.kind === 'lent' ? `Terima bayaran dari ${d.person}` : `Bayar utang ke ${d.person}`)}
    <form id="dp-form" class="stack" novalidate>
      <p class="sm muted">Sisa ${rp(left)}. Isi sebagian kalau dicicil.</p>
      <label class="label">Nominal
        <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="dp-amount" inputmode="numeric" data-amount value="${formatInput(left)}"></span>
      </label>
      <label class="label">Tanggal<input type="date" class="input" id="dp-date" value="${today()}"></label>
      <p class="form-error" id="dp-error" hidden></p>
      <button type="submit" class="btn primary big">Simpan</button>
    </form>`,
  (b) => {
    $('[data-close]', b).onclick = closeModal;
    $('#dp-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      const a = digits($('#dp-amount', b).value);
      const er = $('#dp-error', b);
      if (!a) { er.textContent = 'Isi nominalnya dulu.'; er.hidden = false; return; }
      if (a > left) { er.textContent = `Melebihi sisa utang (${rp(left)}).`; er.hidden = false; return; }
      d.payments.push({ id: uid(), date: $('#dp-date', b).value || today(), amount: a });
      save(); closeModal(); render();
      toast(a === left ? `Lunas! ${d.person}` : `${rp(a)} dicatat, sisa ${rp(left - a)}`);
    });
  });
}

/* ---------- 13. AJAKAN PASANG KE LAYAR UTAMA (seperti APK) ----------
   Android/Chrome: tombol "Pasang" memunculkan dialog install bawaan.
   iPhone: tampil petunjuk Share → Tambahkan ke Layar Utama.
   Tidak muncul kalau sudah dibuka dari ikon layar utama, atau setelah ditekan "Lewati". */
function setupInstallBanner() {
  const KEY_SKIP = 'rey-finance-install-skip';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return;
  try { if (localStorage.getItem(KEY_SKIP)) return; } catch (e) { /* abaikan */ }

  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari = isIOS && !/crios|fxios|edgios|opios/i.test(ua);
  let deferred = null;

  const show = (text, actionLabel) => {
    if ($('#install-banner')) return;
    const el = document.createElement('div');
    el.id = 'install-banner';
    el.className = 'install-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Pasang aplikasi');
    el.innerHTML = `
      <img src="icons/icon-192.png" alt="" width="40" height="40">
      <div class="ib-text"><b>Pasang Rey Finance</b><span>${text}</span></div>
      <div class="ib-actions">
        ${actionLabel ? `<button class="btn primary sm" data-ib="install">${actionLabel}</button>` : ''}
        <button class="btn ghost sm" data-ib="skip">Lewati</button>
      </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-ib]');
      if (!b) return;
      if (b.dataset.ib === 'install' && deferred) {
        deferred.prompt();
        const choice = await deferred.userChoice.catch(() => null);
        deferred = null;
        if (choice && choice.outcome === 'accepted') { el.remove(); return; }
      }
      if (b.dataset.ib === 'skip') {
        try { localStorage.setItem(KEY_SKIP, '1'); } catch (err) { /* abaikan */ }
      }
      el.remove();
    });
  };

  // Android / Chrome / Edge: browser mengizinkan dialog install
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    show('Buka langsung dari layar utama, full layar, dan bisa offline.', 'Pasang');
  });
  window.addEventListener('appinstalled', () => {
    const el = $('#install-banner');
    if (el) el.remove();
    toast('Rey Finance terpasang di layar utama');
  });

  // iPhone: tidak ada dialog install, jadi tampilkan petunjuk
  if (isIOSSafari) {
    setTimeout(() => show('Ketuk tombol <b>Share</b> (kotak dengan panah ke atas), lalu pilih <b>Tambahkan ke Layar Utama</b>.'), 1500);
  } else if (isIOS) {
    setTimeout(() => show('Buka web ini di <b>Safari</b>, lalu Share → <b>Tambahkan ke Layar Utama</b>.'), 1500);
  }
}
setupInstallBanner();

/* ---------- 14. SEMBUNYIKAN SALDO, DETAIL TRANSAKSI, SESUAIKAN SALDO ---------- */
// Sembunyikan / tampilkan saldo (tersimpan di perangkat ini)
function isHidden() {
  try { return localStorage.getItem('rey-finance-hide') === '1'; } catch (e) { return false; }
}
function toggleHide() {
  try { localStorage.setItem('rey-finance-hide', isHidden() ? '0' : '1'); } catch (e) { /* abaikan */ }
}
function money(n) { return isHidden() ? 'Rp••••••' : rp(n); }
function eyeIcon(hidden) {
  return hidden
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-2.9 3.7M6.6 6.6C4 8.3 2.5 12 2.5 12S6 19 12 19a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'
    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/></svg>';
}

// Detail transaksi (muncul saat transaksi diketuk)
function openTxDetail(t) {
  const adjust = t.type === 'adjust', transfer = t.type === 'transfer';
  const sign = adjust ? (t.amount < 0 ? '−' : '+') : t.type === 'in' ? '+' : t.type === 'out' ? '−' : '';
  const cls = t.type === 'in' ? 'pos' : t.type === 'out' ? 'neg' : 'muted';
  const [y, m, d] = t.date.split('-').map(Number);
  const fullDate = new Date(y, m - 1, d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const rows = [
    ['Jenis', TYPE_LABEL[t.type] || t.type],
    !transfer && !adjust && ['Kategori', catName(t.category)],
    [transfer ? 'Dari dompet' : 'Dompet', walletName(t.wallet)],
    transfer && ['Ke dompet', walletName(t.to)],
    ['Tanggal', fullDate],
    ['Keterangan', t.note || '—'],
    ['Dicatat', new Date(t.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })]
  ].filter(Boolean);
  openModal(`
    ${modalHead('Detail transaksi')}
    <div class="detail-amt num ${cls}">${sign}${rp(Math.abs(t.amount))}</div>
    <div class="detail-list">${rows.map(([k, v]) => `<div class="detail-row"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="form-actions">
      <button class="btn danger" data-a="delete">Hapus</button>
      <button class="btn primary big" data-a="edit">Ubah</button>
    </div>`,
  (b) => {
    $('[data-close]', b).onclick = closeModal;
    $('[data-a=delete]', b).onclick = () => deleteTx(t.id);
    $('[data-a=edit]', b).onclick = () => (adjust ? openAdjustForm(t.wallet, t) : openTxForm({ tx: t }));
  });
}

// Info "terakhir disesuaikan" di kartu dompet
function lastAdjustText(w) {
  const last = db.transactions.filter((t) => t.type === 'adjust' && t.wallet === w.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  return last ? ` · Terakhir disesuaikan ${dateLabel(last.date)}` : '';
}

// Sesuaikan saldo dompet dengan saldo asli
function openAdjustForm(walletId, tx = null) {
  const w = db.wallets.find((x) => x.id === walletId);
  if (!w) return;
  const base = walletBalance(w) - (tx ? tx.amount : 0); // saldo menurut catatan, tanpa penyesuaian ini
  openModal(`
    ${modalHead(tx ? 'Ubah penyesuaian' : `Sesuaikan saldo ${w.name}`)}
    <form id="a-form" class="stack" novalidate>
      <div class="detail-row"><span>Saldo menurut catatan</span><b class="num">${rp(base)}</b></div>
      <label class="label">Saldo asli sekarang
        <span class="amount-wrap"><span class="prefix">Rp</span><input class="input amount" id="a-real" inputmode="numeric" data-amount placeholder="${formatInput(base) || '0'}" value="${tx ? formatInput(walletBalance(w)) : ''}"></span>
      </label>
      <div class="adjust-diff" id="a-diff"></div>
      <label class="label">Tanggal<input type="date" class="input" id="a-date" value="${esc(tx ? tx.date : today())}"></label>
      <label class="label">Catatan (opsional)<input class="input" id="a-note" maxlength="80" placeholder="mis. Lupa catat jajan minggu ini" value="${esc(tx ? tx.note : '')}"></label>
      <p class="form-error" id="a-error" hidden></p>
      <div class="form-actions">
        ${tx ? '<button type="button" class="btn danger" data-a="delete">Hapus</button>' : ''}
        <button type="submit" class="btn primary big">Simpan</button>
      </div>
    </form>`,
  (b) => {
    $('[data-close]', b).onclick = closeModal;
    const real = $('#a-real', b);
    const showDiff = () => {
      const box = $('#a-diff', b);
      if (!real.value.trim()) { box.innerHTML = '<span class="muted">Isi saldo asli untuk melihat selisihnya.</span>'; return; }
      const diff = digits(real.value) - base;
      box.innerHTML = diff === 0 ? '<span class="muted">Saldo sudah sama dengan catatan.</span>'
        : `Selisih <b class="num ${diff > 0 ? 'pos' : 'neg'}">${diff > 0 ? '+' : '−'}${rp(Math.abs(diff))}</b>`;
    };
    real.addEventListener('input', showDiff);
    showDiff();
    if (!tx) setTimeout(() => real.focus(), 60);
    $('#a-form', b).addEventListener('submit', (e) => {
      e.preventDefault();
      if (!real.value.trim()) { const er = $('#a-error', b); er.textContent = 'Isi saldo asli dulu.'; er.hidden = false; return; }
      const diff = digits(real.value) - base;
      if (diff === 0) {
        if (tx) db.transactions = db.transactions.filter((x) => x.id !== tx.id);
        save(); closeModal(); render();
        toast(tx ? 'Penyesuaian dihapus karena saldo sudah sama' : 'Saldo sudah sama, tidak ada yang disesuaikan');
        return;
      }
      const row = {
        id: tx ? tx.id : uid(), type: 'adjust', amount: diff,
        date: $('#a-date', b).value || today(), category: '', wallet: w.id, to: '',
        note: $('#a-note', b).value.trim(), createdAt: tx ? tx.createdAt : Date.now()
      };
      if (tx) db.transactions = db.transactions.map((x) => (x.id === tx.id ? row : x)); else db.transactions.push(row);
      save(); closeModal(); render();
      toast(`Saldo ${w.name} disesuaikan ${diff > 0 ? '+' : '−'}${rp(Math.abs(diff))}`);
    });
    const del = $('[data-a=delete]', b);
    if (del) del.onclick = () => deleteTx(tx.id);
  });
}

/* ---------- 15. ANIMASI ANGKA (angka saldo menghitung naik) ---------- */
function animateNumbers() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $$('.balance .big, .tile .v, .wallet-card .bal').forEach((el) => {
    const txt = el.textContent;
    if (txt.includes('•') || el.children.length) return;
    const m = txt.match(/^(\D*)([\d.]+)(.*)$/);
    if (!m) return;
    const target = +m[2].replace(/\./g, '');
    if (!target) return;
    const t0 = performance.now(), dur = 700;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + Math.round(target * e).toLocaleString('id-ID') + m[3];
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
const baseRender = render;
render = function () { baseRender(); animateNumbers(); };
animateNumbers();

/* ---------- 16. EFEK CYBERPUNK: judul halaman glitch + teks acak ---------- */
function cyberTitle() {
  const el = $('#page-title');
  if (!el) return;
  const text = el.textContent;
  if (cyberTitle.last === text) return;   // hanya saat pindah halaman
  cyberTitle.last = text;
  el.classList.remove('glitch');
  void el.offsetWidth;
  el.classList.add('glitch');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@<>/';
  const total = 14;
  let frame = 0;
  const tick = () => {
    frame++;
    el.textContent = text.split('').map((c, i) => (c === ' ' || i < (frame / total) * text.length) ? c : chars[Math.floor(Math.random() * chars.length)]).join('');
    if (frame < total) requestAnimationFrame(tick); else el.textContent = text;
  };
  requestAnimationFrame(tick);
}
const renderBeforeCyber = render;
render = function () { renderBeforeCyber(); cyberTitle(); };
cyberTitle();

/* ---------- 17. ANALISIS KEUANGAN + RIWAYAT PER HARI ---------- */
// warna tetap untuk tiap potongan grafik (tidak ikut tema, supaya mudah dibedakan)
function chartColors() { return ['#FF6B6B', '#FFB547', '#38BDF8', '#A78BFA', '#4ADE80', '#F472B6', '#2DD4BF', '#94A3B8']; }

// total per kategori di bulan tertentu, maksimal 7 + "Kategori lain"
function catTotals(m, type = 'out') {
  const r = {};
  inMonth(db.transactions, m).forEach((t) => { if (t.type === type) r[t.category] = (r[t.category] || 0) + t.amount; });
  let list = Object.entries(r).map(([id, amount]) => ({ id, name: catName(id), amount })).sort((a, b) => b.amount - a.amount);
  if (list.length > 8) {
    const rest = list.slice(7).reduce((a, x) => a + x.amount, 0);
    list = [...list.slice(0, 7), { id: '_rest', name: 'Kategori lain', amount: rest }];
  }
  const colors = chartColors();
  return list.map((x, i) => ({ ...x, color: colors[i % colors.length] }));
}

// grafik donat (SVG)
function donutSvg(list, total, size, label) {
  const r = 70, C = 2 * Math.PI * r;
  let offset = 0;
  const segs = list.map((x, i) => {
    const len = total ? (x.amount / total) * C : 0;
    const gap = list.length > 1 ? Math.min(3, len / 3) : 0;
    const s = `<circle class="donut-seg" data-seg="${i}" cx="90" cy="90" r="${r}" fill="none" stroke="${x.color}" stroke-width="22"
      stroke-dasharray="${Math.max(0, len - gap).toFixed(2)} ${(C - Math.max(0, len - gap)).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"></circle>`;
    offset += len;
    return s;
  }).join('');
  return `<div class="donut" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 180 180" role="img" aria-label="Grafik ${label} per kategori">
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="var(--field)" stroke-width="22"></circle>
        <g transform="rotate(-90 90 90)">${segs}</g>
      </svg>
      <div class="donut-center"><span data-dc-label>${label}</span><b class="num" data-dc-value>${rpShort(total)}</b></div>
    </div>`;
}

// kartu kecil di Ringkasan
function analysisCard() {
  const list = catTotals(month, 'out');
  const total = list.reduce((a, x) => a + x.amount, 0);
  if (!total) {
    return `<section class="card"><div class="card-head"><h2>Analisis pengeluaran</h2></div>
      <div class="empty-text">Belum ada pengeluaran bulan ini.</div></section>`;
  }
  const top = list[0];
  return `<section class="card">
      <div class="card-head"><h2>Analisis pengeluaran</h2><a class="btn sm ghost" href="#analisis">Detail</a></div>
      <div class="donut-row">
        ${donutSvg(list, total, 132, 'Keluar')}
        <div class="legend-list">
          ${list.slice(0, 4).map((x) => `<div class="lg"><i style="background:${x.color}"></i><span>${esc(x.name)}</span><b class="num">${Math.round((x.amount / total) * 100)}%</b></div>`).join('')}
        </div>
      </div>
      <p class="insight-line">Paling boros di <b>${esc(top.name)}</b>: ${rp(top.amount)} (${Math.round((top.amount / total) * 100)}% pengeluaranmu bulan ini).</p>
    </section>`;
}

// halaman Analisis
function pageAnalysis() {
  const type = pageAnalysis.type || 'out';
  const prev = shiftMonth(month, -1);
  const list = catTotals(month, type);
  const total = list.reduce((a, x) => a + x.amount, 0);
  const prevTotals = {};
  inMonth(db.transactions, prev).forEach((t) => { if (t.type === type) prevTotals[t.category] = (prevTotals[t.category] || 0) + t.amount; });
  const prevTotal = Object.values(prevTotals).reduce((a, v) => a + v, 0);
  const word = type === 'out' ? 'pengeluaran' : 'pemasukan';

  const change = (now, before) => {
    if (!before) return now ? '<span class="chg muted">baru</span>' : '';
    const p = Math.round(((now - before) / before) * 100);
    if (!p) return '<span class="chg muted">sama</span>';
    const bad = type === 'out' ? p > 0 : p < 0;
    return `<span class="chg ${bad ? 'neg' : 'pos'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`;
  };

  // kesimpulan otomatis
  const insights = [];
  const monthTx = inMonth(db.transactions, month).filter((t) => t.type === type);
  if (total) {
    const top = list[0];
    insights.push(type === 'out'
      ? `Paling boros di <b>${esc(top.name)}</b>: ${rp(top.amount)}, atau ${Math.round((top.amount / total) * 100)}% dari semua pengeluaran.`
      : `Pemasukan terbesar dari <b>${esc(top.name)}</b>: ${rp(top.amount)} (${Math.round((top.amount / total) * 100)}%).`);
    if (prevTotal) {
      const p = Math.round(((total - prevTotal) / prevTotal) * 100);
      insights.push(`Total ${word} ${p > 0 ? 'naik' : p < 0 ? 'turun' : 'sama dengan'} ${p ? Math.abs(p) + '% dibanding' : ''} ${monthLabel(prev)} (${rp(prevTotal)}).`);
    }
    if (type === 'out') {
      const ups = list.filter((x) => x.id !== '_rest').map((x) => ({ ...x, diff: x.amount - (prevTotals[x.id] || 0) })).filter((x) => x.diff > 0).sort((a, b) => b.diff - a.diff);
      if (prevTotal && ups.length) insights.push(`Naik paling banyak: <b>${esc(ups[0].name)}</b>, lebih boros ${rp(ups[0].diff)} dari bulan lalu.`);
      const [cy, cm] = month.split('-').map(Number);
      const daysInMonth = new Date(cy, cm, 0).getDate();
      const isNow = month === monthKey(today());
      const days = isNow ? +today().slice(8, 10) : daysInMonth;
      const avg = total / days;
      insights.push(isNow
        ? `Rata-rata ${rp(avg)} per hari. Kalau terus begini, total bulan ini sekitar <b>${rp(avg * daysInMonth)}</b>.`
        : `Rata-rata ${rp(avg)} per hari selama ${monthLabel(month)}.`);
      const byDay = [0, 0, 0, 0, 0, 0, 0];
      monthTx.forEach((t) => { const [y, mo, d] = t.date.split('-').map(Number); byDay[new Date(y, mo - 1, d).getDay()] += t.amount; });
      const busiest = byDay.indexOf(Math.max(...byDay));
      const HARI_PANJANG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      insights.push(`Hari paling boros: <b>${HARI_PANJANG[busiest]}</b> (${rp(byDay[busiest])} bulan ini).`);
    }
    const biggest = [...monthTx].sort((a, b) => b.amount - a.amount)[0];
    if (biggest) insights.push(`Transaksi terbesar: <b>${esc(biggest.note || catName(biggest.category))}</b>, ${rp(biggest.amount)} pada ${dateLabel(biggest.date)}.`);
  }

  return `
    <div class="seg">
      <button class="${type === 'out' ? 'on out' : ''}" data-an-type="out">Pengeluaran</button>
      <button class="${type === 'in' ? 'on in' : ''}" data-an-type="in">Pemasukan</button>
    </div>
    ${total ? `
    <section class="card">
      <div class="donut-big">${donutSvg(list, total, 220, type === 'out' ? 'Total keluar' : 'Total masuk')}</div>
      <p class="sm muted" style="text-align:center">Ketuk kategori untuk melihat detailnya.</p>
      <div class="legend-full">
        ${list.map((x, i) => `<button class="lg-row" data-seg-pick="${i}">
          <i style="background:${x.color}"></i>
          <span class="lg-name">${esc(x.name)}<small>${Math.round((x.amount / total) * 100)}% ${x.id !== '_rest' ? change(x.amount, prevTotals[x.id] || 0) : ''}</small></span>
          <b class="num">${rp(x.amount)}</b>
        </button>`).join('')}
      </div>
    </section>
    <section class="card">
      <h2>Kesimpulan ${monthLabel(month)}</h2>
      <div class="insights">${insights.map((s) => `<p>${s}</p>`).join('')}</div>
    </section>` : `<section class="card"><div class="empty-text">Belum ada ${word} di ${monthLabel(month)}.</div></section>`}
    <p class="section-note">Perbandingan memakai data ${monthLabel(prev)}. Penyesuaian saldo dan transfer tidak dihitung.</p>`;
}
function bindAnalysis() {
  const view = $('#view');
  view.onclick = (e) => {
    const t = e.target.closest('[data-an-type], [data-seg-pick], .donut-seg');
    if (!t) return;
    if (t.dataset.anType) { pageAnalysis.type = t.dataset.anType; render(); return; }
    const i = t.dataset.segPick ?? t.dataset.seg;
    const list = catTotals(month, pageAnalysis.type || 'out');
    const x = list[+i];
    if (!x) return;
    const already = $(`.donut-seg[data-seg="${i}"]`, view)?.classList.contains('focus');
    $$('.donut-seg', view).forEach((s) => { s.classList.toggle('dim', !already && s.dataset.seg !== String(i)); s.classList.toggle('focus', !already && s.dataset.seg === String(i)); });
    $$('.lg-row', view).forEach((r) => r.classList.toggle('on', !already && r.dataset.segPick === String(i)));
    const total = list.reduce((a, y) => a + y.amount, 0);
    $('[data-dc-label]', view).textContent = already ? (pageAnalysis.type === 'in' ? 'Total masuk' : 'Total keluar') : x.name;
    $('[data-dc-value]', view).textContent = already ? rpShort(total) : rpShort(x.amount);
  };
}

// jam transaksi dicatat (mis. 14.20)
function txTime(t) {
  return new Date(t.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

// kartu "Hari ini" di halaman Transaksi
function todayCard() {
  const d = today();
  const list = db.transactions.filter((t) => t.date === d);
  const s = sums(list);
  const [y, m, dd] = d.split('-').map(Number);
  const label = new Date(y, m - 1, dd).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  // rata-rata pengeluaran harian bulan ini sebelum hari ini
  const before = inMonth(db.transactions, monthKey(d)).filter((t) => t.type === 'out' && t.date < d);
  const daysBefore = dd - 1;
  const avg = daysBefore ? before.reduce((a, t) => a + t.amount, 0) / daysBefore : 0;
  let note = '';
  if (avg && s.expense) note = s.expense > avg
    ? `<p class="xs neg">Pengeluaran hari ini ${rp(s.expense - avg)} di atas rata-rata harianmu (${rp(avg)}).</p>`
    : `<p class="xs pos">Masih hemat: ${rp(avg - s.expense)} di bawah rata-rata harianmu (${rp(avg)}).</p>`;
  return `<section class="card today-card">
      <div class="card-head"><h2>Hari ini</h2><span class="sm muted">${label} · ${list.length} transaksi</span></div>
      <div class="tiles">
        <div class="tile"><span class="k">Pemasukan</span><span class="v num pos">${rp(s.income)}</span></div>
        <div class="tile"><span class="k">Pengeluaran</span><span class="v num neg">${rp(s.expense)}</span></div>
      </div>
      ${note}
    </section>`;
}
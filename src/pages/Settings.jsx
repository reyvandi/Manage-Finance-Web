import { useRef, useState } from 'react';
import { useData } from '../hooks/useData';
import { db, uid, setSetting } from '../db/database';
import { exportJSON, exportCSV, readBackup, importBackup, resetAll } from '../services/backupService';
import Modal from '../components/Modal';

export default function Settings() {
  const data = useData();
  const { settings, categories, tx } = data;
  const fileRef = useRef(null);
  const [pending, setPending] = useState(null); // backup yang mau diimpor
  const [catEdit, setCatEdit] = useState(null);
  const [msg, setMsg] = useState('');

  async function onFile(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { setPending(await readBackup(f)); setMsg(''); } catch (err) { setMsg(err.message); }
  }
  async function doImport(mode) {
    const n = await importBackup(pending, mode);
    setPending(null);
    setMsg(mode === 'replace' ? 'Data diganti dari backup.' : `${n} transaksi baru ditambahkan.`);
  }
  async function reset() {
    if (!window.confirm('Hapus SEMUA transaksi, dompet, kategori, anggaran dan tabungan? Backup dulu kalau ragu. Tidak bisa dibatalkan.')) return;
    await resetAll();
    setMsg('Data direset.');
  }

  const dup = pending ? pending.transactions.filter((t) => tx.some((x) => x.id === t.id)).length : 0;
  const chips = (type) => categories.filter((c) => c.type === type).map((c) => (
    <button key={c.id} onClick={() => setCatEdit(c)} className="rounded-full bg-steel px-3 py-1.5 text-sm hover:bg-steel/70 dark:bg-steel-dark">{c.name} ✎</button>
  ));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="grid content-start gap-4">
        <div className="card">
          <h2 className="mb-1 text-xl">Fitur tambahan</h2>
          <p className="mb-2 text-sm muted">Fitur inti selalu aktif. Nyalakan yang kamu perlu saja.</p>
          <Toggle title="Anggaran" desc="Batas pengeluaran bulanan per kategori + peringatan" checked={settings.budget} onChange={(v) => setSetting('budget', v)} />
          <Toggle title="Tabungan" desc="Target, tenggat, setoran dan progres" checked={settings.savings} onChange={(v) => setSetting('savings', v)} />
        </div>

        <div className="card">
          <h2 className="mb-1 text-xl">Data</h2>
          <p className="mb-3 text-sm muted">Semua data tersimpan di browser perangkat ini (IndexedDB), tidak ada server. Rutin backup JSON, terutama sebelum ganti HP atau hapus data browser.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={exportJSON}>Backup JSON</button>
            <button className="btn" onClick={() => exportCSV({ tx: data.tx, wallets: data.wallets, categories })}>Ekspor CSV</button>
            <button className="btn" onClick={() => fileRef.current.click()}>Impor JSON</button>
            <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onFile} />
          </div>
          <p className="mt-3 text-sm muted">
            Backup terakhir: {settings.lastBackup ? new Date(settings.lastBackup).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'belum pernah'}
          </p>
          {msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}
          <button className="btn-danger mt-4" onClick={reset}>Hapus semua data</button>
        </div>
      </div>

      <div className="card self-start">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-xl">Kategori</h2>
          <button className="btn" onClick={() => setCatEdit({})}>+ Kategori</button>
        </div>
        <h3 className="mb-2 mt-4">Pemasukan</h3>
        <div className="flex flex-wrap gap-1.5">{chips('in')}</div>
        <h3 className="mb-2 mt-4">Pengeluaran</h3>
        <div className="flex flex-wrap gap-1.5">{chips('out')}</div>
      </div>

      {pending && (
        <Modal title="Impor backup" onClose={() => setPending(null)}>
          <p>{pending.transactions.length} transaksi, {pending.wallets.length} dompet, {pending.categories.length} kategori.
            {dup > 0 && ` ${dup} transaksi sudah ada dan akan dilewati saat digabung.`}</p>
          <p className="mt-2 text-sm muted"><b>Gabungkan</b> menambah yang belum ada. <b>Ganti semua</b> menghapus data sekarang dan memakai isi backup.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn" onClick={() => setPending(null)}>Batal</button>
            <span className="flex-1" />
            <button className="btn" onClick={() => doImport('merge')}>Gabungkan</button>
            <button className="btn-danger" onClick={() => doImport('replace')}>Ganti semua</button>
          </div>
        </Modal>
      )}
      {catEdit && <CategoryForm cat={catEdit.id ? catEdit : null} onClose={() => setCatEdit(null)} />}
    </div>
  );
}

function Toggle({ title, desc, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#c9d0d6] py-3 dark:border-[#343a40]">
      <span><b>{title}</b><br /><span className="text-sm muted">{desc}</span></span>
      <input type="checkbox" className="h-5 w-5 flex-none accent-alarm" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function CategoryForm({ cat, onClose }) {
  const { tx } = useData();
  const [name, setName] = useState(cat?.name || '');
  const [type, setType] = useState(cat?.type || 'out');

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await db.categories.put({ id: cat?.id || uid(), name: name.trim(), type });
    onClose();
  }
  async function remove() {
    const used = tx.filter((t) => t.category === cat.id).length;
    const q = used ? `Kategori ini dipakai ${used} transaksi. Transaksinya tetap ada tapi jadi "Tanpa kategori". Lanjut?` : `Hapus kategori "${cat.name}"?`;
    if (!window.confirm(q)) return;
    await db.categories.delete(cat.id);
    await db.budgets.delete(cat.id);
    onClose();
  }

  return (
    <Modal title={cat ? 'Ubah kategori' : 'Kategori baru'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3">
        <label className="label">Nama<input className="field" autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="label">Jenis
          <select className="field" value={type} disabled={!!cat} onChange={(e) => setType(e.target.value)}>
            <option value="out">Pengeluaran</option>
            <option value="in">Pemasukan</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 pt-1">
          {cat && <button type="button" className="btn-danger" onClick={remove}>Hapus</button>}
          <span className="flex-1" />
          <button type="button" className="btn" onClick={onClose}>Batal</button>
          <button className="btn-primary">Simpan</button>
        </div>
      </form>
    </Modal>
  );
}

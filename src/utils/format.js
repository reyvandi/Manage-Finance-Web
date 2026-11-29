export const BS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const BL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const pad = (n) => String(n).padStart(2, '0');

export const rp = (n) => (n < 0 ? '−' : '') + 'Rp' + Math.abs(Math.round(n || 0)).toLocaleString('id-ID');

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const monthKey = (date) => date.slice(0, 7);

export const shiftMonth = (m, k) => {
  let y = +m.slice(0, 4);
  let mo = +m.slice(5, 7) - 1 + k;
  y += Math.floor(mo / 12);
  mo = ((mo % 12) + 12) % 12;
  return `${y}-${pad(mo + 1)}`;
};

export const monthLabel = (m) => `${BL[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
export const monthShort = (m) => BS[+m.slice(5, 7) - 1];
export const dateLabel = (d) => `${+d.slice(8, 10)} ${BS[+d.slice(5, 7) - 1]}`;

export const digits = (v) => +(String(v ?? '').replace(/\D/g, '') || 0);
export const formatInput = (v) => {
  const n = digits(v);
  return n ? n.toLocaleString('id-ID') : '';
};

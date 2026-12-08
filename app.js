/* =========================================================
   কুইক রিপ্লাই — সব ডেটা ব্রাউজারের IndexedDB-তে সেভ হয়
   (ছবি সহ), তাই রিফ্রেশ বা ব্রাউজার বন্ধ করলেও থাকে।
   ========================================================= */

const DB_NAME = 'quick-reply-db';
const STORE = 'cards';
const MAX_IMG = 1400; // ছবির সর্বোচ্চ সাইজ (px) — স্টোরেজ বাঁচাতে

const SAMPLES = [
  { title: 'প্রিমিয়াম টি-শার্ট', price: '৪৫০', message: 'আসসালামু আলাইকুম 🌸\nএটি ১০০% কটন প্রিমিয়াম টি-শার্ট। সাইজ: M, L, XL পাওয়া যাচ্ছে।\nঅর্ডার করতে আপনার নাম, ঠিকানা ও মোবাইল নম্বর দিন।' },
  { title: 'লেডিস থ্রি-পিস', price: '১২৫০', message: 'আসসালামু আলাইকুম আপু 💐\nএকদম নতুন কালেকশন, আরামদায়ক কাপড় ও পাকা রং।\nস্টক সীমিত, এখনই অর্ডার কনফার্ম করুন।' },
  { title: 'স্মার্ট ওয়াচ', price: '১৮৯০', message: 'হ্যালো স্যার 👋\nব্লুটুথ কলিং, হার্ট রেট ও ৭ দিন ব্যাটারি ব্যাকআপ।\n৭ দিনের রিপ্লেসমেন্ট ওয়ারেন্টি আছে।' },
  { title: 'লেদার ওয়ালেট', price: '৬৫০', message: 'আসসালামু আলাইকুম ভাই 🙏\nখাঁটি গরুর চামড়ার ওয়ালেট, ৬টি কার্ড স্লট।\nক্যাশ অন ডেলিভারি সুবিধা আছে।' },
  { title: 'ওয়্যারলেস ইয়ারবাড', price: '৯৯০', message: 'হ্যালো 🎧\nক্লিয়ার সাউন্ড, নয়েজ ক্যানসেলেশন, ২০ ঘণ্টা প্লে-টাইম।\nঅর্ডার করতে ঠিকানা ও ফোন নম্বর পাঠান।' },
  { title: 'বাচ্চাদের ড্রেস', price: '৫৫০', message: 'আসসালামু আলাইকুম 👶\nনরম কটন কাপড়, ১–৫ বছর বয়সীদের জন্য।\nসাইজ জানালে মিলিয়ে দেব ইনশাআল্লাহ।' },
  { title: 'জেন্টস পাঞ্জাবি', price: '১১৫০', message: 'আসসালামু আলাইকুম ভাই ✨\nপ্রিমিয়াম কাপড়ের এক্সক্লুসিভ পাঞ্জাবি।\nসাইজ: ৩৮–৪৬ পর্যন্ত পাওয়া যাচ্ছে।' },
  { title: 'কসমেটিকস কম্বো', price: '৮৫০', message: 'হ্যালো আপু 💄\n১০০% অরিজিনাল প্রোডাক্ট, মেয়াদ ২০২৮ পর্যন্ত।\nকম্বো নিলে ডেলিভারি চার্জ ফ্রি!' },
  { title: 'ডেলিভারি তথ্য', price: '', message: '🚚 ডেলিভারি চার্জ:\nঢাকার ভিতরে — ৭০ টাকা\nঢাকার বাইরে — ১৩০ টাকা\nডেলিভারি সময়: ২–৪ দিন।' },
  { title: 'অর্ডার কনফার্মেশন', price: '', message: 'ধন্যবাদ 🥰 আপনার অর্ডারটি কনফার্ম করা হয়েছে।\nখুব শীঘ্রই কুরিয়ারে পাঠানো হবে। যেকোনো প্রয়োজনে মেসেজ দিন।' },
];

/* ---------------- IndexedDB helpers ---------------- */
let dbPromise;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const store = t.objectStore(STORE);
    const out = fn(store);
    t.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
    t.onerror = () => reject(t.error);
  });
}
const getAll = () => tx('readonly', s => s.getAll());
const put = item => tx('readwrite', s => s.put(item));
const remove = id => tx('readwrite', s => s.delete(id));
const clearAll = () => tx('readwrite', s => s.clear());

/* ---------------- Utils ---------------- */
const $ = (sel, el = document) => el.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const bnDigits = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

let toastTimer;
function toast(msg, isErr = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('err', isErr);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

function debounce(fn, ms) {
  let id;
  return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
}

// ছবি ছোট করে JPEG বানাই, যাতে অনেক ছবি রাখলেও স্টোরেজ ভরে না যায়
async function shrinkImage(file) {
  const bmp = await loadImage(file);
  const scale = Math.min(1, MAX_IMG / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
}
function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = e => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}
// ক্লিপবোর্ড শুধু PNG নেয়
async function toPng(blob) {
  const img = await loadImage(blob);
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const dataURLToBlob = async u => (await fetch(u)).blob();

/* ---------------- Copy ---------------- */
function buildText(card) {
  const msg = (card.message || '').trim();
  const price = (card.price || '').trim();
  if (!price) return msg;
  // মেসেজে {দাম} লিখলে সেখানেই দাম বসবে, না হলে নিচে যোগ হবে
  if (msg.includes('{দাম}')) return msg.replaceAll('{দাম}', '৳' + price);
  return `${msg}\n\n💰 দাম: ৳${price} টাকা`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // পুরনো ব্রাউজার / file:// এর জন্য বিকল্প উপায়
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

async function copyImage(blob) {
  if (!navigator.clipboard || !window.ClipboardItem) throw new Error('unsupported');
  // Promise সরাসরি দিলে Safari-তেও কাজ করে
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(blob) })]);
}

/* ---------------- Render ---------------- */
let cards = [];
const grid = $('#grid');
const tpl = $('#cardTpl');
const urls = new Map(); // id -> object URL

function imgURL(card) {
  if (!card.image) return '';
  if (!urls.has(card.id)) urls.set(card.id, URL.createObjectURL(card.image));
  return urls.get(card.id);
}
function dropURL(id) {
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
}

function render() {
  const q = $('#search').value.trim().toLowerCase();
  grid.innerHTML = '';
  const list = cards
    .slice()
    .sort((a, b) => a.order - b.order)
    .filter(c => !q || [c.title, c.message, c.price].join(' ').toLowerCase().includes(q));

  if (!list.length) {
    grid.innerHTML = `<div class="empty">${q ? 'কিছু পাওয়া যায়নি 🔍' : 'কোনো কার্ড নেই — নিচের বাটনে চাপ দিয়ে যোগ করুন'}</div>`;
    return;
  }
  const sorted = cards.slice().sort((a, b) => a.order - b.order);
  list.forEach(card => grid.appendChild(makeCard(card, sorted.indexOf(card) + 1)));
}

function makeCard(card, num) {
  const el = tpl.content.firstElementChild.cloneNode(true);
  el.dataset.id = card.id;
  el.style.animationDelay = Math.min(num, 12) * 30 + 'ms';

  const media = $('.media', el);
  const img = $('img', el);
  const file = $('input[type=file]', el);
  const title = $('.title', el);
  const price = $('.price', el);
  const msg = $('.message', el);
  const saved = $('.saved', el);
  const copyBtn = $('.copy-text', el);

  $('.num', el).textContent = bnDigits(num);
  title.value = card.title || '';
  price.value = card.price || '';
  msg.value = card.message || '';

  const showImg = () => {
    const u = imgURL(card);
    img.hidden = !u;
    if (u) img.src = u; else img.removeAttribute('src');
    img.alt = card.title || 'প্রোডাক্টের ছবি';
    media.classList.toggle('has-img', !!u);
  };
  showImg();

  // ----- autosave -----
  let savedTimer;
  const save = debounce(async () => {
    await put(card);
    saved.classList.add('show');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => saved.classList.remove('show'), 1200);
  }, 350);
  title.addEventListener('input', () => { card.title = title.value; save(); });
  price.addEventListener('input', () => { card.price = price.value; save(); });
  msg.addEventListener('input', () => { card.message = msg.value; save(); });

  // ----- image -----
  const setImage = async f => {
    if (!f || !f.type.startsWith('image/')) return toast('শুধু ছবি ফাইল দিন', true);
    try {
      card.image = await shrinkImage(f);
      dropURL(card.id);
      showImg();
      await put(card);
      toast('ছবি সেভ হয়েছে ✓');
    } catch {
      toast('ছবিটি লোড করা যায়নি', true);
    }
  };
  media.addEventListener('click', e => { if (!e.target.closest('.media-tools')) file.click(); });
  media.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
  file.addEventListener('change', () => { setImage(file.files[0]); file.value = ''; });
  media.addEventListener('dragover', e => { e.preventDefault(); media.classList.add('drag'); });
  media.addEventListener('dragleave', () => media.classList.remove('drag'));
  media.addEventListener('drop', e => {
    e.preventDefault();
    media.classList.remove('drag');
    setImage(e.dataTransfer.files[0]);
  });

  $('.remove-img', el).addEventListener('click', async () => {
    if (!confirm('ছবিটি মুছে ফেলবেন?')) return;
    card.image = null;
    dropURL(card.id);
    showImg();
    await put(card);
  });

  $('.copy-img', el).addEventListener('click', async () => {
    try {
      await copyImage(card.image);
      toast('ছবি কপি হয়েছে 🖼️ এখন পেস্ট করুন');
    } catch {
      toast('এই ব্রাউজারে ছবি কপি সাপোর্ট নেই (Chrome ব্যবহার করুন)', true);
    }
  });

  // ----- copy text -----
  copyBtn.addEventListener('click', async () => {
    const text = buildText(card);
    if (!text) return toast('মেসেজ খালি!', true);
    const ok = await copyText(text);
    if (!ok) return toast('কপি করা যায়নি', true);
    toast('মেসেজ কপি হয়েছে ✓');
    const label = $('span', copyBtn);
    copyBtn.classList.add('ok');
    el.classList.add('copied');
    label.textContent = 'কপি হয়েছে!';
    setTimeout(() => {
      copyBtn.classList.remove('ok');
      el.classList.remove('copied');
      label.textContent = 'মেসেজ কপি';
    }, 1400);
  });

  // ----- delete -----
  $('.del', el).addEventListener('click', async () => {
    if (!confirm(`"${card.title || 'এই কার্ড'}" মুছে ফেলবেন?`)) return;
    await remove(card.id);
    dropURL(card.id);
    cards = cards.filter(c => c.id !== card.id);
    render();
    toast('কার্ড মুছে ফেলা হয়েছে');
  });

  return el;
}

/* ---------------- Global actions ---------------- */
async function seed() {
  cards = SAMPLES.map((s, i) => ({ id: uid(), order: i, image: null, ...s }));
  for (const c of cards) await put(c);
}

$('#addBtn').addEventListener('click', async () => {
  const order = cards.length ? Math.max(...cards.map(c => c.order)) + 1 : 0;
  const card = { id: uid(), order, title: '', price: '', message: '', image: null };
  cards.push(card);
  await put(card);
  $('#search').value = '';
  render();
  const el = grid.querySelector(`[data-id="${card.id}"]`);
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('.title', el).focus({ preventScroll: true });
});

$('#search').addEventListener('input', debounce(render, 150));

// ছবি পেস্ট: কোনো কার্ডের ভেতরে ফোকাস থাকলে Ctrl+V দিয়ে ছবি বসানো যায়
document.addEventListener('paste', e => {
  const file = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'))?.getAsFile();
  if (!file) return;
  const cardEl = document.activeElement?.closest?.('.card');
  if (!cardEl) return;
  e.preventDefault();
  const media = $('.media', cardEl);
  const dt = new DataTransfer();
  dt.items.add(file);
  media.dispatchEvent(Object.assign(new Event('drop'), { dataTransfer: dt, preventDefault() {} }));
});

// theme
$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('qr-theme', next);
});

// menu
const menu = $('#menu');
$('#menuBtn').addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; });
document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.hidden = true; });

$('#exportBtn').addEventListener('click', async () => {
  const data = await Promise.all(cards.map(async c => ({
    ...c, image: c.image ? await blobToDataURL(c.image) : null,
  })));
  const blob = new Blob([JSON.stringify({ app: 'quick-reply', version: 1, cards: data })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `quick-reply-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  menu.hidden = true;
  toast('ব্যাকআপ ডাউনলোড হয়েছে ✓');
});

$('#importInput').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  menu.hidden = true;
  if (!f) return;
  try {
    const json = JSON.parse(await f.text());
    if (!Array.isArray(json.cards)) throw 0;
    if (!confirm('বর্তমান সব ডেটা বদলে ব্যাকআপ থেকে রিস্টোর করবেন?')) return;
    const list = await Promise.all(json.cards.map(async (c, i) => ({
      id: c.id || uid(),
      order: c.order ?? i,
      title: c.title || '',
      price: c.price || '',
      message: c.message || '',
      image: c.image ? await dataURLToBlob(c.image) : null,
    })));
    await clearAll();
    for (const c of list) await put(c);
    urls.forEach(u => URL.revokeObjectURL(u));
    urls.clear();
    cards = list;
    render();
    toast('রিস্টোর সম্পন্ন ✓');
  } catch {
    toast('ফাইলটি সঠিক ব্যাকআপ নয়', true);
  }
});

$('#resetBtn').addEventListener('click', async () => {
  menu.hidden = true;
  if (!confirm('সব কার্ড ও ছবি মুছে নমুনা ১০টি কার্ড দিয়ে নতুন করে শুরু হবে। নিশ্চিত?')) return;
  await clearAll();
  urls.forEach(u => URL.revokeObjectURL(u));
  urls.clear();
  await seed();
  render();
  toast('নতুন করে শুরু হয়েছে');
});

/* ---------------- Init ---------------- */
(async function init() {
  try {
    // ব্রাউজারকে বলি যেন ডেটা নিজে থেকে মুছে না ফেলে
    navigator.storage?.persist?.();
    cards = await getAll();
    if (!cards.length && !localStorage.getItem('qr-seeded')) {
      await seed();
      localStorage.setItem('qr-seeded', '1');
    }
    render();
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<div class="empty">ডেটা লোড করা যায়নি। ব্রাউজারের প্রাইভেট মোড বন্ধ করে আবার চেষ্টা করুন।</div>';
  }
})();

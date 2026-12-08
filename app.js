/* =========================================================
   কুইক রিপ্লাই — সব ডেটা ব্রাউজারের IndexedDB-তে সেভ হয়
   (ছবি সহ), তাই রিফ্রেশ বা ব্রাউজার বন্ধ করলেও থাকে।
   ========================================================= */

const DB_NAME = 'quick-reply-db';
const DB_VERSION = 2;
const PRODUCTS = 'cards';
const SNIPPETS = 'snippets';
const MAX_IMG = 1400; // ছবির সর্বোচ্চ সাইজ (px) — স্টোরেজ বাঁচাতে

const SAMPLE_PRODUCTS = [
  { title: 'প্রিমিয়াম টি-শার্ট', price: '৪৫০', message: 'এটি ১০০% কটন প্রিমিয়াম টি-শার্ট 👕\nসাইজ: M, L, XL পাওয়া যাচ্ছে।\nআরামদায়ক কাপড়, ধোয়ার পরও রং নষ্ট হয় না।' },
  { title: 'লেডিস থ্রি-পিস', price: '১২৫০', message: 'একদম নতুন কালেকশন 💐\nআরামদায়ক কাপড় ও পাকা রং।\nস্টক সীমিত, এখনই অর্ডার কনফার্ম করুন।' },
  { title: 'স্মার্ট ওয়াচ', price: '১৮৯০', message: 'ব্লুটুথ কলিং, হার্ট রেট ও ৭ দিন ব্যাটারি ব্যাকআপ ⌚\n৭ দিনের রিপ্লেসমেন্ট ওয়ারেন্টি আছে।' },
  { title: 'লেদার ওয়ালেট', price: '৬৫০', message: 'খাঁটি গরুর চামড়ার ওয়ালেট 👛\n৬টি কার্ড স্লট, স্লিম ডিজাইন।\nক্যাশ অন ডেলিভারি সুবিধা আছে।' },
  { title: 'ওয়্যারলেস ইয়ারবাড', price: '৯৯০', message: 'ক্লিয়ার সাউন্ড, নয়েজ ক্যানসেলেশন 🎧\n২০ ঘণ্টা প্লে-টাইম, টাইপ-সি চার্জিং।' },
  { title: 'বাচ্চাদের ড্রেস', price: '৫৫০', message: 'নরম কটন কাপড় 👶\n১–৫ বছর বয়সীদের জন্য।\nসাইজ জানালে মিলিয়ে দেব ইনশাআল্লাহ।' },
  { title: 'জেন্টস পাঞ্জাবি', price: '১১৫০', message: 'প্রিমিয়াম কাপড়ের এক্সক্লুসিভ পাঞ্জাবি ✨\nসাইজ: ৩৮–৪৬ পর্যন্ত পাওয়া যাচ্ছে।' },
  { title: 'কসমেটিকস কম্বো', price: '৮৫০', message: '১০০% অরিজিনাল প্রোডাক্ট 💄\nমেয়াদ ২০২৮ পর্যন্ত।\nকম্বো নিলে ডেলিভারি চার্জ ফ্রি!' },
  { title: 'হিজাব কালেকশন', price: '৩৫০', message: 'সফট জর্জেট হিজাব 🧕\n১২টি কালার পাওয়া যাচ্ছে।\nকালার কোড জানালে ছবি পাঠিয়ে দেব।' },
  { title: 'জেন্টস স্নিকার্স', price: '১৬৫০', message: 'লাইটওয়েট ও আরামদায়ক স্নিকার্স 👟\nসাইজ: ৩৯–৪৪\nসাইজ মিলে না গেলে এক্সচেঞ্জ সুবিধা আছে।' },
];

const SAMPLE_SNIPPETS = [
  { emoji: '👋', title: 'স্বাগতম', message: 'আসসালামু আলাইকুম 🌸\nআমাদের পেজে আপনাকে স্বাগতম! কোন প্রোডাক্টটি সম্পর্কে জানতে চাচ্ছেন? ছবি বা নাম পাঠালে বিস্তারিত জানিয়ে দিচ্ছি।' },
  { emoji: '📝', title: 'অর্ডার করার নিয়ম', message: 'অর্ডার করতে নিচের তথ্যগুলো দিন 👇\n\n১. আপনার নাম:\n২. পূর্ণ ঠিকানা (জেলা ও থানা সহ):\n৩. মোবাইল নম্বর:\n৪. প্রোডাক্টের নাম ও সাইজ/কালার:\n৫. পরিমাণ:\n\nতথ্য পেলেই অর্ডার কনফার্ম করে দেব ✅' },
  { emoji: '🚚', title: 'ডেলিভারি চার্জ', message: '🚚 ডেলিভারি চার্জ:\n• ঢাকার ভিতরে — ৭০ টাকা\n• ঢাকার বাইরে — ১৩০ টাকা\n\n⏱️ ডেলিভারি সময়: ঢাকায় ১–২ দিন, বাইরে ২–৪ দিন।' },
  { emoji: '💳', title: 'পেমেন্ট', message: '💳 পেমেন্ট পদ্ধতি:\n• ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা দিন\n• বিকাশ / নগদ (পার্সোনাল): 01XXXXXXXXX\n\nঅগ্রিম পেমেন্ট করলে ট্রানজেকশন আইডি পাঠাবেন।' },
  { emoji: '✅', title: 'অর্ডার কনফার্ম', message: '✅ আপনার অর্ডারটি কনফার্ম করা হয়েছে!\n\nআগামী ২৪ ঘণ্টার মধ্যে কুরিয়ারে পাঠানো হবে। ডেলিভারি ম্যান কল করলে অনুগ্রহ করে রিসিভ করবেন 🙏' },
  { emoji: '🥰', title: 'ধন্যবাদ', message: 'অর্ডার করার জন্য অসংখ্য ধন্যবাদ 🥰\nআপনার মতো কাস্টমারই আমাদের অনুপ্রেরণা। প্রোডাক্ট হাতে পেয়ে কেমন লাগলো জানালে খুশি হব।\nআবারও কেনাকাটার আমন্ত্রণ রইলো 💝' },
  { emoji: '⏳', title: 'স্টক শেষ', message: 'দুঃখিত 😔 এই প্রোডাক্টটি এই মুহূর্তে স্টকে নেই।\nনতুন স্টক আসলে আপনাকে জানিয়ে দেব ইনশাআল্লাহ। চাইলে অন্য ডিজাইনগুলো দেখাতে পারি।' },
  { emoji: '⭐', title: 'রিভিউ চাওয়া', message: 'প্রোডাক্টটি কেমন লেগেছে? ⭐\nআমাদের পেজে একটি রিভিউ দিলে খুব উপকৃত হব। ধন্যবাদ!' },
];

/* ---------------- IndexedDB ---------------- */
let dbPromise;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains(PRODUCTS)) d.createObjectStore(PRODUCTS, { keyPath: 'id' });
        if (!d.objectStoreNames.contains(SNIPPETS)) d.createObjectStore(SNIPPETS, { keyPath: 'id' });
      };
      req.onsuccess = () => {
        // নতুন ভার্সন অন্য ট্যাবে খুললে এই ট্যাব কানেকশন ছেড়ে দেবে
        req.result.onversionchange = () => { req.result.close(); location.reload(); };
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () => toast('এই সাইটের অন্য ট্যাবগুলো বন্ধ করে রিফ্রেশ দিন', true);
    });
  }
  return dbPromise;
}
async function tx(storeName, mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(storeName, mode);
    const out = fn(t.objectStore(storeName));
    t.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
    t.onerror = () => reject(t.error);
  });
}
const store = name => ({
  all: () => tx(name, 'readonly', s => s.getAll()),
  put: item => tx(name, 'readwrite', s => s.put(item)),
  del: id => tx(name, 'readwrite', s => s.delete(id)),
  clear: () => tx(name, 'readwrite', s => s.clear()),
});
const P = store(PRODUCTS);
const S = store(SNIPPETS);

/* ---------------- Utils ---------------- */
const $ = (sel, el = document) => el.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const byOrder = (a, b) => a.order - b.order;
const nextOrder = list => (list.length ? Math.max(...list.map(x => x.order)) + 1 : 0);
const debounce = (fn, ms) => { let id; return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); }; };

let toastTimer;
function toast(msg, isErr = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('err', isErr);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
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
async function shrinkImage(file) {
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_IMG / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
}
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
function productText(p) {
  const msg = (p.message || '').trim();
  const price = (p.price || '').trim();
  if (!price) return msg;
  if (msg.includes('{দাম}')) return msg.replaceAll('{দাম}', '৳' + price);
  return `${msg}\n\n💰 দাম: ৳${price} টাকা`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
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
  if (!blob) throw new Error('no image');
  if (!navigator.clipboard || !window.ClipboardItem) throw new Error('unsupported');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(blob) })]);
}

function flash(el, cls = 'copied', ms = 1300) {
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

/* ---------------- State ---------------- */
let products = [];
let snippets = [];
const urls = new Map(); // id -> object URL

function imgURL(item) {
  if (!item.image) return '';
  if (!urls.has(item.id)) urls.set(item.id, URL.createObjectURL(item.image));
  return urls.get(item.id);
}
function dropURL(id) {
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
}
function dropAllURLs() { urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); }

const query = () => $('#search').value.trim().toLowerCase();
const matches = (item, q) => !q || [item.title, item.message, item.price].join(' ').toLowerCase().includes(q);

/* ---------------- Render: কুইক মেসেজ ---------------- */
const flow = $('#flow');
const tileTpl = $('#tileTpl');

function renderSnippets() {
  const q = query();
  const sorted = snippets.slice().sort(byOrder);
  flow.innerHTML = '';
  const list = sorted.filter(s => matches(s, q));

  list.forEach(s => {
    const idx = sorted.indexOf(s);
    const el = tileTpl.content.firstElementChild.cloneNode(true);
    el.dataset.id = s.id;
    el.style.animationDelay = Math.min(idx, 10) * 35 + 'ms';
    $('.step', el).textContent = bn(idx + 1);
    $('.emoji', el).textContent = s.emoji || '💬';
    $('.tile-title', el).textContent = s.title || 'শিরোনাম নেই';
    $('.tile-text', el).textContent = s.message || '';
    el.title = idx < 9 ? `ক্লিক করুন বা কিবোর্ডে ${idx + 1} চাপুন` : 'ক্লিক করে কপি';

    const copy = () => copySnippet(s, el);
    el.addEventListener('click', e => { if (!e.target.closest('.tile-edit')) copy(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); } });
    $('.tile-edit', el).addEventListener('click', () => openEditor('snippet', s));
    flow.appendChild(el);
  });

  if (!list.length && q) {
    flow.innerHTML = '<div class="empty">কোনো মেসেজ মেলেনি 🔍</div>';
    return;
  }
  const add = document.createElement('button');
  add.className = 'tile add';
  add.innerHTML = '<span class="plus">+</span><span>নতুন মেসেজ</span>';
  add.addEventListener('click', () => openEditor('snippet'));
  flow.appendChild(add);
}

async function copySnippet(s, el) {
  if (!s.message?.trim()) return toast('মেসেজ খালি!', true);
  if (!(await copyText(s.message.trim()))) return toast('কপি করা যায়নি', true);
  toast(`${s.emoji || '✓'} "${s.title}" কপি হয়েছে`);
  if (el) {
    flash(el);
    const cta = $('.tile-cta span', el);
    cta.textContent = '✓ কপি হয়েছে!';
    setTimeout(() => (cta.textContent = 'ক্লিক করে কপি'), 1300);
  }
}

/* ---------------- Render: প্রোডাক্ট ---------------- */
const grid = $('#grid');
const cardTpl = $('#cardTpl');

function renderProducts() {
  const q = query();
  const sorted = products.slice().sort(byOrder);
  const list = sorted.filter(p => matches(p, q));
  $('#prodCount').textContent = products.length ? bn(products.length) : '';
  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML = `<div class="empty">${q ? 'কোনো প্রোডাক্ট মেলেনি 🔍' : 'কোনো প্রোডাক্ট নেই — “+ নতুন প্রোডাক্ট” চাপুন'}</div>`;
    return;
  }
  list.forEach(p => grid.appendChild(makeCard(p, sorted.indexOf(p) + 1)));
}

function makeCard(p, num) {
  const el = cardTpl.content.firstElementChild.cloneNode(true);
  el.dataset.id = p.id;
  el.style.animationDelay = Math.min(num, 12) * 30 + 'ms';

  const media = $('.media', el);
  const img = $('img', media);
  const file = $('input[type=file]', media);
  const copyBtn = $('.copy-text', el);

  $('.num', el).textContent = bn(num);
  $('.price-tag', el).textContent = p.price ? '৳' + p.price : '';
  $('.title', el).textContent = p.title || '';
  $('.message', el).textContent = p.message || '';

  const u = imgURL(p);
  img.hidden = !u;
  if (u) { img.src = u; img.alt = p.title || 'প্রোডাক্টের ছবি'; }
  media.classList.toggle('has-img', !!u);
  $('.copy-img', el).disabled = !u;

  const setImage = async f => {
    if (!f || !f.type.startsWith('image/')) return toast('শুধু ছবি ফাইল দিন', true);
    try {
      p.image = await shrinkImage(f);
      dropURL(p.id);
      await P.put(p);
      renderProducts();
      toast('ছবি সেভ হয়েছে ✓');
    } catch { toast('ছবিটি লোড করা যায়নি', true); }
  };
  el._setImage = setImage;

  // ছবি থাকলে ক্লিকে এডিটর, না থাকলে সরাসরি ফাইল বাছাই
  media.addEventListener('click', () => (p.image ? openEditor('product', p) : file.click()));
  media.addEventListener('keydown', e => { if (e.key === 'Enter') media.click(); });
  file.addEventListener('change', () => { setImage(file.files[0]); file.value = ''; });
  bindDrop(media, setImage);

  copyBtn.addEventListener('click', async () => {
    const text = productText(p);
    if (!text.trim()) return toast('মেসেজ খালি!', true);
    if (!(await copyText(text))) return toast('কপি করা যায়নি', true);
    toast('মেসেজ কপি হয়েছে ✓');
    const label = $('span', copyBtn);
    copyBtn.classList.add('ok');
    flash(el);
    label.textContent = 'কপি হয়েছে!';
    setTimeout(() => { copyBtn.classList.remove('ok'); label.textContent = 'মেসেজ কপি'; }, 1300);
  });

  $('.copy-img', el).addEventListener('click', async () => {
    try {
      await copyImage(p.image);
      toast('ছবি কপি হয়েছে 🖼️ এখন পেস্ট করুন');
      flash(el);
    } catch { toast('এই ব্রাউজারে ছবি কপি সাপোর্ট নেই (Chrome ব্যবহার করুন)', true); }
  });

  $('.edit', el).addEventListener('click', () => openEditor('product', p));
  return el;
}

function bindDrop(zone, onFile) {
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('drag');
    onFile(e.dataTransfer.files[0]);
  });
}

function renderAll() { renderSnippets(); renderProducts(); }

/* ---------------- Editor ---------------- */
const dlg = $('#editor');
const ed = {
  title: $('#edTitle'), media: $('#edMedia'), img: $('#edImg'), file: $('#edFile'),
  emoji: $('#edEmoji'), emojiWrap: $('#edEmojiWrap'),
  name: $('#edName'), nameLabel: $('#edNameLabel'),
  price: $('#edPrice'), priceWrap: $('#edPriceWrap'),
  msg: $('#edMsg'), tip: $('#edTip'), preview: $('#edPreview'),
  del: $('#edDelete'), move: $('#edMove'), left: $('#edLeft'), right: $('#edRight'),
};
let edState = null; // { kind, item, isNew, image, imgURL }

function openEditor(kind, item) {
  const isNew = !item;
  const isProd = kind === 'product';
  edState = { kind, item, isNew, image: item?.image || null, imgURL: '' };

  ed.title.textContent = (isNew ? 'নতুন ' : '') + (isProd ? 'প্রোডাক্ট' : 'কুইক মেসেজ') + (isNew ? '' : ' এডিট');
  ed.media.hidden = !isProd;
  ed.priceWrap.hidden = !isProd;
  ed.emojiWrap.hidden = isProd;
  ed.tip.hidden = !isProd;
  ed.move.hidden = !isProd && !isNew ? false : true;
  ed.del.hidden = isNew;
  ed.nameLabel.textContent = isProd ? 'প্রোডাক্টের নাম' : 'শিরোনাম';

  ed.emoji.value = item?.emoji || (isProd ? '' : '💬');
  ed.name.value = item?.title || '';
  ed.price.value = item?.price || '';
  ed.msg.value = item?.message || '';
  ed.msg.placeholder = isProd ? 'প্রোডাক্টের বিবরণ, সাইজ, কালার…' : 'কাস্টমারকে যে মেসেজ পাঠাবেন…';

  showEdImage();
  updateMoveButtons();
  updatePreview();
  dlg.showModal();
  setTimeout(() => (isNew ? ed.name : ed.msg).focus(), 50);
}

function showEdImage() {
  if (edState.imgURL) URL.revokeObjectURL(edState.imgURL);
  edState.imgURL = edState.image ? URL.createObjectURL(edState.image) : '';
  ed.img.hidden = !edState.imgURL;
  if (edState.imgURL) ed.img.src = edState.imgURL; else ed.img.removeAttribute('src');
  ed.media.classList.toggle('has-img', !!edState.imgURL);
}

function updateMoveButtons() {
  if (edState.kind !== 'snippet' || edState.isNew) return;
  const sorted = snippets.slice().sort(byOrder);
  const i = sorted.indexOf(edState.item);
  ed.left.disabled = i <= 0;
  ed.right.disabled = i >= sorted.length - 1;
}

function draft() {
  return { title: ed.name.value.trim(), price: ed.price.value.trim(), message: ed.msg.value };
}
function updatePreview() {
  const d = draft();
  ed.preview.textContent = edState.kind === 'product' ? productText(d) : d.message.trim();
}
[ed.name, ed.price, ed.msg].forEach(i => i.addEventListener('input', updatePreview));

async function setEdImage(f) {
  if (!f || !f.type.startsWith('image/')) return toast('শুধু ছবি ফাইল দিন', true);
  try { edState.image = await shrinkImage(f); showEdImage(); }
  catch { toast('ছবিটি লোড করা যায়নি', true); }
}
ed.media.addEventListener('click', e => { if (!e.target.closest('.chip')) ed.file.click(); });
ed.media.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ed.file.click(); } });
ed.file.addEventListener('change', () => { setEdImage(ed.file.files[0]); ed.file.value = ''; });
bindDrop(ed.media, setEdImage);
$('#edRemoveImg').addEventListener('click', () => { edState.image = null; showEdImage(); });

function closeEditor() { dlg.close(); }
$('#edClose').addEventListener('click', closeEditor);
dlg.addEventListener('click', e => { if (e.target === dlg) closeEditor(); }); // বাইরে ক্লিক
dlg.addEventListener('close', () => {
  if (edState?.imgURL) URL.revokeObjectURL(edState.imgURL);
  edState = null;
});

$('#editForm').addEventListener('submit', async e => {
  e.preventDefault();
  const { kind, isNew } = edState;
  const d = draft();
  if (!d.title) { ed.name.focus(); return toast('নাম/শিরোনাম লিখুন', true); }

  if (kind === 'product') {
    const p = edState.item || { id: uid(), order: nextOrder(products) };
    Object.assign(p, d, { image: edState.image });
    dropURL(p.id);
    await P.put(p);
    if (isNew) products.push(p);
    renderProducts();
  } else {
    const s = edState.item || { id: uid(), order: nextOrder(snippets) };
    Object.assign(s, { title: d.title, message: d.message, emoji: ed.emoji.value.trim() || '💬' });
    await S.put(s);
    if (isNew) snippets.push(s);
    renderSnippets();
  }
  closeEditor();
  toast(isNew ? 'যোগ হয়েছে ✓' : 'সেভ হয়েছে ✓');
});

ed.del.addEventListener('click', async () => {
  const { kind, item } = edState;
  if (!confirm(`"${item.title || 'এটি'}" মুছে ফেলবেন?`)) return;
  if (kind === 'product') {
    await P.del(item.id);
    dropURL(item.id);
    products = products.filter(x => x !== item);
    renderProducts();
  } else {
    await S.del(item.id);
    snippets = snippets.filter(x => x !== item);
    renderSnippets();
  }
  closeEditor();
  toast('মুছে ফেলা হয়েছে');
});

async function moveSnippet(dir) {
  const sorted = snippets.slice().sort(byOrder);
  const i = sorted.indexOf(edState.item);
  const other = sorted[i + dir];
  if (!other) return;
  [edState.item.order, other.order] = [other.order, edState.item.order];
  await S.put(edState.item);
  await S.put(other);
  renderSnippets();
  updateMoveButtons();
}
ed.left.addEventListener('click', () => moveSnippet(-1));
ed.right.addEventListener('click', () => moveSnippet(1));

/* ---------------- Global actions ---------------- */
$('#addProduct').addEventListener('click', () => openEditor('product'));
$('#addSnippet').addEventListener('click', () => openEditor('snippet'));
$('#search').addEventListener('input', debounce(renderAll, 120));

// কিবোর্ড শর্টকাট: / = সার্চ, 1–9 = কুইক মেসেজ কপি
document.addEventListener('keydown', e => {
  if (dlg.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if (e.key === '/' && !typing) { e.preventDefault(); $('#search').focus(); return; }
  if (e.key === 'Escape' && document.activeElement === $('#search')) { $('#search').value = ''; renderAll(); $('#search').blur(); return; }
  if (!typing && /^[1-9]$/.test(e.key)) {
    const s = snippets.slice().sort(byOrder)[+e.key - 1];
    if (s) copySnippet(s, flow.querySelector(`[data-id="${s.id}"]`));
  }
});

// ছবি পেস্ট: এডিটরে, অথবা মাউস যে প্রোডাক্ট কার্ডের উপর আছে সেখানে
let hoverCard = null;
grid.addEventListener('mouseover', e => (hoverCard = e.target.closest('.card')));
grid.addEventListener('mouseleave', () => (hoverCard = null));
document.addEventListener('paste', e => {
  const file = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'))?.getAsFile();
  if (!file) return;
  if (dlg.open && edState?.kind === 'product') { e.preventDefault(); setEdImage(file); return; }
  const card = document.activeElement?.closest?.('.card') || hoverCard;
  if (card?._setImage) { e.preventDefault(); card._setImage(file); }
});

// theme
$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('qr-theme', next);
  syncThemeColor();
});
function syncThemeColor() {
  $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}

// menu
const menu = $('#menu');
$('#menuBtn').addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; });
document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.hidden = true; });

$('#exportBtn').addEventListener('click', async () => {
  const cards = await Promise.all(products.map(async p => ({ ...p, image: p.image ? await blobToDataURL(p.image) : null })));
  const blob = new Blob([JSON.stringify({ app: 'quick-reply', version: 2, cards, snippets })], { type: 'application/json' });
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
    const newProducts = await Promise.all(json.cards.map(async (c, i) => ({
      id: c.id || uid(), order: c.order ?? i,
      title: c.title || '', price: c.price || '', message: c.message || '',
      image: c.image ? await dataURLToBlob(c.image) : null,
    })));
    await P.clear();
    for (const p of newProducts) await P.put(p);
    products = newProducts;
    // পুরনো (v1) ব্যাকআপে কুইক মেসেজ থাকে না — তখন বর্তমানগুলো রেখে দিই
    if (Array.isArray(json.snippets)) {
      const newSnips = json.snippets.map((s, i) => ({
        id: s.id || uid(), order: s.order ?? i,
        emoji: s.emoji || '💬', title: s.title || '', message: s.message || '',
      }));
      await S.clear();
      for (const s of newSnips) await S.put(s);
      snippets = newSnips;
    }
    dropAllURLs();
    renderAll();
    toast('রিস্টোর সম্পন্ন ✓');
  } catch { toast('ফাইলটি সঠিক ব্যাকআপ নয়', true); }
});

$('#resetBtn').addEventListener('click', async () => {
  menu.hidden = true;
  if (!confirm('সব প্রোডাক্ট, ছবি ও কুইক মেসেজ মুছে নমুনা দিয়ে নতুন করে শুরু হবে। নিশ্চিত?')) return;
  await P.clear(); await S.clear();
  dropAllURLs();
  await seedProducts(); await seedSnippets();
  renderAll();
  toast('নতুন করে শুরু হয়েছে');
});

async function seedProducts() {
  products = SAMPLE_PRODUCTS.map((s, i) => ({ id: uid(), order: i, image: null, ...s }));
  for (const p of products) await P.put(p);
}
async function seedSnippets() {
  snippets = SAMPLE_SNIPPETS.map((s, i) => ({ id: uid(), order: i, ...s }));
  for (const s of snippets) await S.put(s);
}

/* ---------------- Init ---------------- */
(async function init() {
  syncThemeColor();
  try {
    navigator.storage?.persist?.();
    [products, snippets] = await Promise.all([P.all(), S.all()]);
    if (!products.length && !localStorage.getItem('qr-seeded')) {
      await seedProducts();
      localStorage.setItem('qr-seeded', '1');
    }
    if (!snippets.length && !localStorage.getItem('qr-snip-seeded')) {
      await seedSnippets();
      localStorage.setItem('qr-snip-seeded', '1');
    }
    renderAll();
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<div class="empty">ডেটা লোড করা যায়নি। ব্রাউজারের প্রাইভেট মোড বন্ধ করে আবার চেষ্টা করুন।</div>';
  }
})();

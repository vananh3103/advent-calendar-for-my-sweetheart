// Trang soạn nội dung quà. Soạn trên điện thoại, nháp tự lưu, xem trước, sao chép để dán vào chat với Claude.
import '../styles/fonts.css';
import '../styles/base.css';
import '../styles/editor.css';
import { h, svgEl } from '../ui/dom.js';
import { normalizeContent, formatEditorExport, GIFT_COUNT } from '../content/codec.js';
import { loadContent, DRAFT_KEY } from '../content/load.js';
import { BOXES } from '../tree/layout.js';
import { ILLUSTRATIONS } from '../art/illustrations.js';
import { isTestMode } from '../env.js';

/** SHA-256 (hex) của mật khẩu + 'advent-salt'. Không lưu mật khẩu gốc. */
export const EDITOR_PASS_HASH = '40038f12dde048e4d3f71df8a10ee7b68e276805c5c99304a9106c427d24150d';

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const readDraft = () => {
  try { const v = localStorage.getItem(DRAFT_KEY); return v ? normalizeContent(JSON.parse(v)) : null; } catch { return null; }
};
const writeDraft = (c) => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(c)); return true; } catch { return false; } };

const root = document.getElementById('editor');
const test = isTestMode();

// ---------- ô nhập ----------
const autoGrow = (t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
const textarea = (attrs) => {
  const t = h('textarea', { rows: '2', ...attrs });
  t.addEventListener('input', () => autoGrow(t));
  return t;
};

const introList = h('div', { class: 'ed-intro-list' });
function addIntroLine(value = '') {
  const input = h('input', { type: 'text', 'data-intro': '', placeholder: 'Một dòng lời dẫn…', value });
  input.value = value;
  const del = h('button', { class: 'ed-del', type: 'button', 'aria-label': 'Xóa dòng', onclick: () => { row.remove(); scheduleSave(); } }, '×');
  const row = h('div', { class: 'ed-intro-row' }, [input, del]);
  introList.append(row);
  return input;
}

const greeting = h('input', { type: 'text', 'data-field': 'greeting', placeholder: 'Gửi người thương,' });
const body = textarea({ 'data-field': 'body', rows: '7', placeholder: 'Viết thư ở đây…' });
const signature = h('input', { type: 'text', 'data-field': 'signature', placeholder: 'Thương nhiều ♡' });
const finale = textarea({ 'data-field': 'finale', placeholder: 'Câu chúc khi mở hết 24 hộp…' });

const giftInputs = [];
const giftCards = [...BOXES].sort((a, b) => a.n - b.n).map((b) => {
  const t = textarea({ 'data-gift': String(b.n), class: 'ed-gift', placeholder: `Món quà ô số ${b.n}…` });
  giftInputs[b.n - 1] = t;
  return h('div', { class: 'ed-gift-card' }, [
    h('div', { class: 'ed-gift-head' }, [
      h('span', { class: 'ed-gift-icon' }, [svgEl(ILLUSTRATIONS[b.illus])]),
      h('span', { class: 'ed-gift-num' }, `Ô số ${b.n}`),
    ]),
    t,
  ]);
});

// ---------- đọc / ghi nội dung ----------
function collect() {
  return normalizeContent({
    intro: [...introList.querySelectorAll('input[data-intro]')].map((i) => i.value),
    letter: { greeting: greeting.value, body: body.value, signature: signature.value },
    gifts: giftInputs.map((t) => t.value),
    finale: finale.value,
  });
}

function fill(c) {
  introList.replaceChildren();
  (c.intro.length ? c.intro : ['']).forEach((line) => addIntroLine(line));
  greeting.value = c.letter.greeting;
  body.value = c.letter.body;
  signature.value = c.letter.signature;
  c.gifts.forEach((g, i) => { giftInputs[i].value = g; });
  finale.value = c.finale;
  root.querySelectorAll('textarea').forEach(autoGrow);
}

let saveTimer = null;
const status = h('p', { class: 'ed-status', 'aria-live': 'polite' }, '');
function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  status.textContent = writeDraft(collect()) ? 'Đã lưu nháp trên máy này' : 'Không lưu được nháp (trình duyệt chặn)';
}
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 500);
}

// ---------- mật khẩu ----------
const passInput = h('input', { type: 'password', id: 'ed-pass', class: 'pass-input', inputmode: 'numeric', autocomplete: 'off' });
const passMsg = h('p', { class: 'ed-pass-msg', 'aria-live': 'polite' }, '');
const say = (text, kind) => { passMsg.textContent = text; passMsg.className = 'ed-pass-msg ' + kind; };
const isBlank = (c) => !c.intro.length && !c.letter.greeting && !c.letter.body && !c.letter.signature
  && c.gifts.every((g) => !g) && !c.finale;

async function unlock() {
  let ok;
  try {
    if (!globalThis.crypto?.subtle) throw new Error('no subtle');
    ok = (await sha256Hex(passInput.value + 'advent-salt')) === EDITOR_PASS_HASH;
  } catch {
    say('Trang soạn cần mở bằng link https (link GitHub), không dùng link wifi.', 'err');
    return;
  }
  if (!ok) { say('Sai mật khẩu', 'err'); return; }
  passInput.value = '';
  const published = await loadContent({ preview: false });
  const current = collect();
  if (isBlank(published)) { say('Trang quà chưa có nội dung, giữ nguyên bản nháp', 'ok'); return; }
  if (!isBlank(current) && JSON.stringify(current) !== JSON.stringify(published)) {
    try { localStorage.setItem(DRAFT_KEY + '.bak', JSON.stringify(current)); } catch { /* bỏ qua */ }
    if (!window.confirm('Thay bản nháp trên máy bằng nội dung đang có trên trang quà?\n(Bản nháp cũ được lưu dự phòng.)')) {
      say('Đã giữ nguyên bản nháp', 'ok');
      return;
    }
  }
  fill(published);
  saveNow();
  say('Đã tải nội dung đang có trên trang quà', 'ok');
}
const passBox = h('section', { class: 'ed-card ed-pass' }, [
  h('label', { for: 'ed-pass' }, 'Mật khẩu'),
  h('p', { class: 'ed-help' }, 'Nhập để tải nội dung đã đăng trên trang quà vào các ô bên dưới.'),
  passInput,
  h('button', { class: 'ed-btn', type: 'button', onclick: unlock }, 'Mở khóa'),
  passMsg,
]);
passInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(); });

// ---------- sao chép, xem trước ----------
const toast = h('p', { class: 'ed-toast', role: 'status' }, '');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

const fallbackWrap = h('section', { class: 'ed-card ed-fallback', hidden: true });
function showFallback(text) {
  const ta = h('textarea', { class: 'copy-fallback', readonly: true, rows: '8' });
  ta.value = text;
  fallbackWrap.replaceChildren(
    h('p', { class: 'ed-help' }, 'Máy chưa cho sao chép tự động. Chữ bên dưới đã được bôi đen sẵn: bấm giữ rồi chọn Sao chép.'),
    ta,
  );
  fallbackWrap.hidden = false;
  ta.focus();
  ta.setSelectionRange(0, ta.value.length);
  ta.select();
  fallbackWrap.scrollIntoView({ block: 'center' });
}

async function copyAll() {
  saveNow();
  const text = formatEditorExport(collect());
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    fallbackWrap.hidden = true;
    showToast('Đã sao chép! Dán vào chat với Claude nhé');
  } catch {
    showFallback(text);
  }
}

function preview() {
  saveNow();
  window.open('./?preview=1' + (test ? '&test=1' : ''), '_blank');
}

// ---------- dựng trang ----------
const section = (title, children, help) => h('section', { class: 'ed-card' }, [
  h('h2', {}, title), help ? h('p', { class: 'ed-help' }, help) : null, ...children,
]);

root.append(
  h('header', { class: 'ed-header' }, [
    h('h1', { class: 'font-script' }, 'Soạn quà Giáng sinh'),
    h('p', { class: 'ed-guide' }, 'Bấm Sao chép nội dung rồi dán vào chat với Claude'),
  ]),
  passBox,
  section('Lời dẫn', [introList, h('button', { class: 'ed-btn ed-btn-ghost', type: 'button', onclick: () => { addIntroLine('').focus(); scheduleSave(); } }, '+ Thêm dòng')],
    'Mỗi ô là một dòng hiện dần trên bầu trời đêm.'),
  section('Lá thư', [
    h('label', { class: 'ed-label' }, ['Dòng mở đầu', greeting]),
    h('label', { class: 'ed-label' }, ['Thân thư', body]),
    h('label', { class: 'ed-label' }, ['Chữ ký', signature]),
  ]),
  section('24 món quà', giftCards, 'Ô để trống sẽ hiện "Món quà này đang được chuẩn bị..." và không tính là đã mở.'),
  section('Câu kết', [finale], 'Hiện khi người ấy mở hết 24 hộp.'),
  fallbackWrap,
  status,
  h('div', { class: 'ed-bar' }, [
    h('button', { class: 'ed-btn ed-btn-ghost', type: 'button', onclick: preview }, 'Xem trước'),
    h('button', { class: 'ed-btn', type: 'button', onclick: copyAll }, 'Sao chép nội dung'),
  ]),
  toast,
);

root.addEventListener('input', (e) => { if (!e.target.classList.contains('pass-input') && !e.target.classList.contains('copy-fallback')) scheduleSave(); });
window.addEventListener('pagehide', () => { if (saveTimer) saveNow(); });

fill(readDraft() || normalizeContent(null));

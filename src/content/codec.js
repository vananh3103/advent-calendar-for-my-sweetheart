// Nội dung quà: chuẩn hóa, mã hóa nhẹ (XOR + base64), định dạng xuất từ trang soạn.
// Chạy được cả trong trình duyệt lẫn Node (TextEncoder, btoa, atob).

export const CONTENT_KEY = 'giang-sinh-2026-♥';
export const EDITOR_MARKER = '=== ADVENT-CONTENT v1 ===';
export const GIFT_COUNT = 24;

const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** @returns {{version:1,intro:string[],letter:{greeting:string,body:string,signature:string},gifts:string[],finale:string}} */
export function normalizeContent(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const letter = r.letter && typeof r.letter === 'object' ? r.letter : {};
  const intro = Array.isArray(r.intro) ? r.intro.map(str).filter(Boolean) : [];
  const giftsIn = Array.isArray(r.gifts) ? r.gifts : [];
  const gifts = Array.from({ length: GIFT_COUNT }, (_, i) => str(giftsIn[i]));
  return {
    version: 1,
    intro,
    letter: { greeting: str(letter.greeting), body: str(letter.body), signature: str(letter.signature) },
    gifts,
    finale: str(r.finale),
  };
}

const keyBytes = new TextEncoder().encode(CONTENT_KEY);

function xor(bytes) {
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] ^ keyBytes[i % keyBytes.length] ^ ((i * 31) & 0xff);
  return out;
}

function toBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function fromBase64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeContent(c) {
  const json = JSON.stringify(normalizeContent(c));
  return toBase64(xor(new TextEncoder().encode(json)));
}

export function decodeContent(s) {
  try {
    if (typeof s !== 'string' || !s.trim()) return normalizeContent(null);
    const json = new TextDecoder('utf-8', { fatal: true }).decode(xor(fromBase64(s.trim())));
    return normalizeContent(JSON.parse(json));
  } catch {
    return normalizeContent(null);
  }
}

export function formatEditorExport(c) {
  return `${EDITOR_MARKER}\n${JSON.stringify(normalizeContent(c), null, 2)}\n=== HẾT ===`;
}

export function parseEditorExport(text) {
  const t = String(text ?? '');
  const at = t.indexOf(EDITOR_MARKER);
  if (at < 0) throw new Error('Không tìm thấy marker ' + EDITOR_MARKER);
  const rest = t.slice(at + EDITOR_MARKER.length);
  const start = rest.indexOf('{');
  const end = rest.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('Không tìm thấy nội dung JSON sau marker');
  return normalizeContent(JSON.parse(rest.slice(start, end + 1)));
}

export function isEmptyGift(c, n) {
  return !c.gifts[n - 1];
}

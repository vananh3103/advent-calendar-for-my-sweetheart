import { decodeContent, normalizeContent } from './codec.js';

export const DRAFT_KEY = 'advent.preview.draft';

/** Tải nội dung. Xem trước: đọc bản nháp của trang soạn. Lỗi gì cũng trả về nội dung trống. */
export async function loadContent({ preview = false } = {}) {
  if (preview) {
    try { return normalizeContent(JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')); } catch { return normalizeContent(null); }
  }
  try {
    const res = await fetch(import.meta.env.BASE_URL + 'content.dat', { cache: 'no-store' });
    if (!res.ok) return normalizeContent(null);
    return decodeContent(await res.text());
  } catch {
    return normalizeContent(null);
  }
}

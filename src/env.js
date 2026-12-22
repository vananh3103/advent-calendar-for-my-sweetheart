// Nhận diện môi trường chạy.

const IN_APP = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|GSA\/|Gmail|Line\/|Zalo|KAKAOTALK|Snapchat|TikTok|musical_ly|Twitter/i;

export function isInAppBrowser(ua) {
  return typeof ua === 'string' && IN_APP.test(ua);
}

export function prefersReducedMotion() {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

export function isTestMode() {
  try { return new URLSearchParams(location.search).has('test'); } catch { return false; }
}

export function isPreviewMode() {
  try { return new URLSearchParams(location.search).has('preview'); } catch { return false; }
}

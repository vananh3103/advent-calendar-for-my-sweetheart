// Bộ nhớ trên máy: ô đã mở, đã xem lời dẫn. Mọi thao tác đều an toàn khi bộ nhớ hỏng hoặc bị chặn.

export function createStore(prefix) {
  const K_OPENED = prefix + 'opened';
  const K_SEEN = prefix + 'seenIntro';

  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* bị chặn: bỏ qua */ } };
  const remove = (k) => { try { localStorage.removeItem(k); } catch { /* bỏ qua */ } };

  // Giữ bản sao trong bộ nhớ để vẫn đúng trong phiên khi ghi bị chặn.
  let memOpened = null;
  let memSeen = null;

  function getOpened() {
    if (memOpened) return [...memOpened];
    let arr = [];
    try { const v = JSON.parse(read(K_OPENED) || '[]'); if (Array.isArray(v)) arr = v; } catch { arr = []; }
    return [...new Set(arr.filter((n) => Number.isInteger(n) && n >= 1 && n <= 24))];
  }

  return {
    getOpened,
    isOpened: (n) => getOpened().includes(n),
    markOpened(n) {
      const list = getOpened();
      if (!list.includes(n)) list.push(n);
      memOpened = list;
      write(K_OPENED, JSON.stringify(list));
    },
    getSeenIntro: () => (memSeen ?? read(K_SEEN) === '1'),
    setSeenIntro() { memSeen = true; write(K_SEEN, '1'); },
    reset() { memOpened = null; memSeen = null; remove(K_OPENED); remove(K_SEEN); },
  };
}

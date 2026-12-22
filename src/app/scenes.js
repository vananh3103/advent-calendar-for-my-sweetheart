// Bộ điều phối màn. Không bao giờ chạy hai lần chuyển màn cùng lúc.

/**
 * @param {HTMLElement} root
 * @param {object} ctx  AppContext (được gắn thêm go)
 * @param {Record<string, (ctx) => {el: HTMLElement, enter(): Promise<void>, leave(): Promise<void>, destroy?(): void}>} factories
 */
export function createSceneManager(root, ctx, factories) {
  let cur = null;
  let curName = null;
  let busy = false;
  const log = [];

  async function go(name) {
    if (busy || name === curName) return false;
    const factory = factories[name];
    if (!factory) throw new Error('Không có màn ' + name);
    busy = true;
    try {
      const prev = cur;
      const next = factory(ctx);
      next.el.classList.add('scene', 'scene-' + name);
      root.appendChild(next.el);
      cur = next;
      curName = name;
      log.push(name);
      await Promise.all([prev ? prev.leave() : null, next.enter()]);
      if (prev) { prev.el.remove(); prev.destroy?.(); }
    } finally {
      busy = false;
    }
    return true;
  }

  return { go, current: () => curName, log, isBusy: () => busy };
}

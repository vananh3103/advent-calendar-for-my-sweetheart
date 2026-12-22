// Co chữ cho vừa khung. Xuống tới min mà vẫn tràn thì cho khung cuộn.

/**
 * @param {HTMLElement} el  phần tử chứa chữ (đổi cỡ chữ)
 * @param {{min?: number, max?: number, box?: HTMLElement}} opts  box: khung giới hạn (mặc định là el)
 * @returns {number} cỡ chữ cuối cùng
 */
export function fitText(el, { min = 16, max = 30, box = el } = {}) {
  const overflows = () => box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1;
  box.style.overflowY = 'hidden';
  let size = max;
  el.style.fontSize = size + 'px';
  while (size > min && overflows()) {
    size -= 1;
    el.style.fontSize = size + 'px';
  }
  if (overflows()) box.style.overflowY = 'auto';
  return size;
}

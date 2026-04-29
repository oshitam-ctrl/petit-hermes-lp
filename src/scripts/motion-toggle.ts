/**
 * 「ゆっくり読む」トグル
 * - body[data-motion] を "default" / "reduced" で切替
 * - localStorage で永続化
 * - OS の prefers-reduced-motion: reduce が真の場合は初期値を reduced にする
 */

const STORAGE_KEY = 'petit-hermes-motion';

type MotionMode = 'default' | 'reduced';

function detectInitial(): MotionMode {
  if (typeof window === 'undefined') return 'default';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'default' || stored === 'reduced') return stored;
  } catch {
    /* private mode などで localStorage 不可 */
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'reduced';
  }
  return 'default';
}

function apply(mode: MotionMode) {
  document.body.dataset.motion = mode;
  const button = document.querySelector<HTMLButtonElement>('.motion-toggle');
  if (button) {
    button.setAttribute('aria-pressed', mode === 'reduced' ? 'true' : 'false');
    const labelEl = button.querySelector<HTMLSpanElement>('.motion-toggle-label');
    if (labelEl) {
      labelEl.textContent = mode === 'reduced' ? 'いつもの速さで読む' : 'ゆっくり読む';
    }
  }
  document.dispatchEvent(new CustomEvent('motion-mode-change', { detail: { mode } }));
}

function toggle() {
  const current = (document.body.dataset.motion as MotionMode) ?? 'default';
  const next: MotionMode = current === 'reduced' ? 'default' : 'reduced';
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  apply(next);
}

function init() {
  apply(detectInitial());
  const button = document.querySelector<HTMLButtonElement>('.motion-toggle');
  if (button) button.addEventListener('click', toggle);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

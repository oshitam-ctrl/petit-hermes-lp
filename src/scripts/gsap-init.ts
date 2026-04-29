/**
 * GSAP ScrollTrigger による章演出
 * - 各章 .fade-in を入場時にふんわり
 * - 切手 (.cover-stamp) の傾き戻し
 * - ポラロイドの傾き戻し
 * - 波線罫線(.rule-wavy)のペン書き
 * - 便箋ページ(.spread .page.right) の左から滑り込み
 *
 * body[data-motion="reduced"] や prefers-reduced-motion: reduce のときは
 * 全演出をスキップして要素を最終状態で表示する。
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function isReduced(): boolean {
  if (document.body.dataset.motion === 'reduced') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function showAllImmediately() {
  document.querySelectorAll<HTMLElement>('.fade-in').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

function setupFadeIn() {
  document.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      },
    );
  });
}

function setupCoverStamp() {
  const stamp = document.querySelector<HTMLElement>('.cover-stamp');
  if (!stamp) return;
  gsap.fromTo(
    stamp,
    { rotation: 24, scale: 0.7, opacity: 0 },
    {
      rotation: 8,
      scale: 1,
      opacity: 1,
      duration: 1.2,
      delay: 0.3,
      ease: 'back.out(1.4)',
    },
  );
}

function setupPolaroidJitter() {
  document.querySelectorAll<HTMLElement>('.polaroid').forEach((p, i) => {
    const initialRot = p.classList.contains('tilt-l')
      ? -8
      : p.classList.contains('tilt-r')
        ? 8
        : 4;
    const finalRot = p.classList.contains('tilt-l') ? -2 : p.classList.contains('tilt-r') ? 2 : 0;
    gsap.fromTo(
      p,
      { rotation: initialRot, y: 30, opacity: 0 },
      {
        rotation: finalRot,
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power3.out',
        delay: (i % 6) * 0.06,
        scrollTrigger: {
          trigger: p,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      },
    );
  });
}

function setupWavyRule() {
  document.querySelectorAll<HTMLElement>('.rule-wavy').forEach((rule) => {
    gsap.fromTo(
      rule,
      { backgroundSize: '0px 10px', opacity: 0 },
      {
        backgroundSize: '48px 10px',
        opacity: 0.7,
        duration: 1.4,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: rule,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      },
    );
  });
}

function setupSpreadSlide() {
  document.querySelectorAll<HTMLElement>('.spread').forEach((spread) => {
    const left = spread.querySelector<HTMLElement>('.page.left');
    const right = spread.querySelector<HTMLElement>('.page.right');
    if (left) {
      gsap.fromTo(
        left,
        { x: -40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: { trigger: spread, start: 'top 80%', toggleActions: 'play none none none' },
        },
      );
    }
    if (right) {
      gsap.fromTo(
        right,
        { x: 40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'power2.out',
          delay: 0.2,
          scrollTrigger: { trigger: spread, start: 'top 80%', toggleActions: 'play none none none' },
        },
      );
    }
  });
}

function setupPageNumSlide() {
  document.querySelectorAll<HTMLElement>('.page-num').forEach((num) => {
    gsap.fromTo(
      num,
      { x: -16, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: num,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      },
    );
  });
}

function setupNotePinDrop() {
  document.querySelectorAll<HTMLElement>('.note-pin').forEach((note) => {
    const initialRot = note.classList.contains('tilt-r') ? -16 : -22;
    const finalRot = note.classList.contains('tilt-r') ? 2 : -2;
    gsap.fromTo(
      note,
      { rotation: initialRot, y: -40, opacity: 0 },
      {
        rotation: finalRot,
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: 'bounce.out',
        scrollTrigger: {
          trigger: note,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      },
    );
  });
}

function init() {
  if (isReduced()) {
    showAllImmediately();
    return;
  }
  setupFadeIn();
  setupCoverStamp();
  setupPolaroidJitter();
  setupWavyRule();
  setupSpreadSlide();
  setupPageNumSlide();
  setupNotePinDrop();
}

function teardown() {
  ScrollTrigger.getAll().forEach((t) => t.kill());
  gsap.killTweensOf('*');
  showAllImmediately();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

document.addEventListener('motion-mode-change', (e) => {
  const detail = (e as CustomEvent<{ mode: 'default' | 'reduced' }>).detail;
  if (detail.mode === 'reduced') {
    teardown();
  } else {
    teardown();
    init();
  }
});

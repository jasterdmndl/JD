import { useEffect, useRef, useState } from 'react';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"], [contenteditable=""]';
const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .work-entry';
const RING_LERP = 0.18;
const RING_SETTLE_THRESHOLD = 0.1;
const LIGHT_LERP = 0.09;
const LIGHT_SETTLE_THRESHOLD = 0.15;

function getElementFromTarget(target: EventTarget | null): Element | null {
  if (target instanceof Element) return target;
  if (target instanceof Node) return target.parentElement;
  return null;
}

export function CursorEffect({ enabled }: { enabled: boolean }) {
  const [isFinePointer, setIsFinePointer] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(FINE_POINTER_QUERY).matches : false
  );
  const lightRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const rippleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER_QUERY);
    const handleChange = () => setIsFinePointer(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const active = enabled && isFinePointer;

  useEffect(() => {
    if (!active) return;

    const lightEl = lightRef.current;
    const ringEl = ringRef.current;
    const rippleEl = rippleRef.current;
    if (!lightEl || !ringEl || !rippleEl) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lightX = 0;
    let lightY = 0;
    let hasMoved = false;
    let lastTarget: EventTarget | null = null;
    let rafId: number | null = null;

    const applyRingTransform = (x: number, y: number) => {
      ringEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const applyLightTransform = (x: number, y: number) => {
      lightEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const snapToPointer = (x: number, y: number) => {
      hasMoved = true;
      targetX = x;
      targetY = y;
      currentX = x;
      currentY = y;
      lightX = x;
      lightY = y;
      applyRingTransform(currentX, currentY);
      applyLightTransform(lightX, lightY);
      ringEl.classList.add('is-visible');
      lightEl.classList.add('is-visible');
    };

    const updateTargetState = (target: EventTarget | null) => {
      if (target === lastTarget) return;
      lastTarget = target;

      const el = getElementFromTarget(target);
      if (!el) {
        ringEl.classList.remove('is-hover', 'is-hidden');
        lightEl.classList.remove('is-hover');
        return;
      }

      const textTarget = el.closest(TEXT_INPUT_SELECTOR);
      if (textTarget && !textTarget.matches(':disabled')) {
        ringEl.classList.add('is-hidden');
        ringEl.classList.remove('is-hover');
        lightEl.classList.remove('is-hover');
        return;
      }

      const interactiveTarget = el.closest(INTERACTIVE_SELECTOR);
      const isInteractive =
        interactiveTarget !== null &&
        !interactiveTarget.matches(':disabled') &&
        interactiveTarget.getAttribute('aria-disabled') !== 'true';

      ringEl.classList.remove('is-hidden');
      ringEl.classList.toggle('is-hover', isInteractive);
      lightEl.classList.toggle('is-hover', isInteractive);
    };

    const tick = () => {
      const rdx = targetX - currentX;
      const rdy = targetY - currentY;
      const ldx = targetX - lightX;
      const ldy = targetY - lightY;

      const ringSettled =
        Math.abs(rdx) < RING_SETTLE_THRESHOLD && Math.abs(rdy) < RING_SETTLE_THRESHOLD;
      const lightSettled =
        Math.abs(ldx) < LIGHT_SETTLE_THRESHOLD && Math.abs(ldy) < LIGHT_SETTLE_THRESHOLD;

      if (ringSettled) {
        currentX = targetX;
        currentY = targetY;
      } else {
        currentX += rdx * RING_LERP;
        currentY += rdy * RING_LERP;
      }
      applyRingTransform(currentX, currentY);

      if (lightSettled) {
        lightX = targetX;
        lightY = targetY;
      } else {
        lightX += ldx * LIGHT_LERP;
        lightY += ldy * LIGHT_LERP;
      }
      applyLightTransform(lightX, lightY);

      if (ringSettled && lightSettled) {
        rafId = null;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const wakeLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;

      targetX = e.clientX;
      targetY = e.clientY;

      if (!hasMoved) {
        snapToPointer(targetX, targetY);
      } else {
        ringEl.classList.add('is-visible');
        lightEl.classList.add('is-visible');
        wakeLoop();
      }

      updateTargetState(e.target);
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !hasMoved) return;
      updateTargetState(e.target);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;

      updateTargetState(e.target);
      if (ringEl.classList.contains('is-hidden')) return;

      if (!hasMoved) {
        snapToPointer(e.clientX, e.clientY);
      }

      ringEl.classList.add('is-pressed');
      rippleEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      rippleEl.classList.remove('is-rippling');
      void rippleEl.offsetWidth;
      rippleEl.classList.add('is-rippling');
    };

    const handlePointerRelease = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      ringEl.classList.remove('is-pressed');
    };

    const handleLeaveOrBlur = () => {
      hasMoved = false;
      lastTarget = null;
      ringEl.classList.remove('is-visible', 'is-pressed', 'is-hover', 'is-hidden');
      lightEl.classList.remove('is-visible', 'is-hover');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerRelease, { passive: true });
    window.addEventListener('pointercancel', handlePointerRelease, { passive: true });
    document.addEventListener('mouseleave', handleLeaveOrBlur);
    window.addEventListener('blur', handleLeaveOrBlur);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerover', handlePointerOver);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerRelease);
      window.removeEventListener('pointercancel', handlePointerRelease);
      document.removeEventListener('mouseleave', handleLeaveOrBlur);
      window.removeEventListener('blur', handleLeaveOrBlur);
      ringEl.classList.remove('is-visible', 'is-pressed', 'is-hover', 'is-hidden');
      lightEl.classList.remove('is-visible', 'is-hover');
      rippleEl.classList.remove('is-rippling');
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      <div className="cursor-light-layer" aria-hidden="true">
        <div ref={lightRef} className="cursor-light">
          <div className="cursor-light-visual" />
        </div>
      </div>
      <div className="cursor-layer" aria-hidden="true">
        <div ref={ringRef} className="cursor-ring">
          <div className="cursor-ring-visual" />
        </div>
        <div ref={rippleRef} className="cursor-ripple">
          <div className="cursor-ripple-visual" />
        </div>
      </div>
    </>
  );
}

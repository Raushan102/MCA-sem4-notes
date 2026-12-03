// Animation building blocks. Framer Motion drives everything that follows React state (page transitions,
// staggered reveals, hover and layout animations, scroll-linked parallax); GSAP drives the timelines and the
// imperative effects (the hero intro, the note cascade, the background video, magnetic buttons, the cursor glow).
// Both respect "reduce motion" in the system settings.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';

gsap.config({ nullTargetWarn: false });

export const EASE = [0.22, 1, 0.36, 1];   // a soft ease-out
export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => !!window.matchMedia?.('(pointer: fine)').matches;

// ---- variants: a parent with variants={cascade()} staggers its motion children that share the labels ----
export const rise = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } } };
export const dropIn = { hidden: { opacity: 0, y: -14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } };
export const cascade = (each = 0.09, delay = 0) => ({ hidden: {}, visible: { transition: { staggerChildren: each, delayChildren: delay } } });

// A container whose motion children rise in one after another when it scrolls into view.
export function InView({ as = 'div', className, each, delay, amount = 0.15, children, ...rest }) {
  const M = motion[as];
  return <M className={className} initial="hidden" whileInView="visible" viewport={{ once: true, amount }} variants={cascade(each, delay)} {...rest}>{children}</M>;
}

// Runs a GSAP setup inside a context scoped to the returned ref; everything it touched is reverted on unmount.
export function useGsap(setup, deps = []) {
  const scope = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => setup(scope.current), scope);
    return () => ctx.revert();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return scope;
}

// A card that tilts towards the pointer and shows a soft glare under it.
export function useTilt(max = 7) {
  const calm = reducedMotion();   // no tilt for people who ask for less motion
  if (calm) max = 0;
  const ref = useRef(null);
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 240, damping: 22 }), sy = useSpring(py, { stiffness: 240, damping: 22 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [max, -max]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-max, max]);
  const gx = useTransform(sx, [-0.5, 0.5], ['0%', '100%']), gy = useTransform(sy, [-0.5, 0.5], ['0%', '100%']);
  const glare = useMotionTemplate`radial-gradient(320px circle at ${gx} ${gy}, rgba(255,255,255,0.22), transparent 70%)`;
  const onMouseMove = e => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onMouseLeave = () => { px.set(0); py.set(0); };
  return { ref, tilt: { style: calm ? {} : { rotateX, rotateY, transformPerspective: 1100 }, onMouseMove, onMouseLeave }, glare };
}

// A button that leans towards the pointer and springs back when it leaves.
export function Magnetic({ children, strength = 0.32 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !finePointer()) return;
    const to = { duration: 0.6, ease: 'elastic.out(1, 0.45)' };
    const x = gsap.quickTo(el, 'x', to), y = gsap.quickTo(el, 'y', to);
    const move = e => {
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * strength);
      y((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { x(0); y(0); };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => {
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [strength]);
  return <span ref={ref} className="mag">{children}</span>;
}

// A number that counts up from zero the first time it is seen.
export function Counter({ value, duration = 1.7 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reducedMotion()) { el.textContent = value; return; }
    const run = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: v => { el.textContent = Math.round(v); } });
    return () => run.stop();
  }, [inView, value, duration]);
  return <span ref={ref}>0</span>;
}

// A soft light that follows the pointer across the page.
export function CursorGlow({ show }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !finePointer()) return;
    setOn(true);
    const x = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }), y = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' });
    const move = e => { x(e.clientX - 320); y(e.clientY - 320); };
    addEventListener('pointermove', move, { passive: true });
    return () => { removeEventListener('pointermove', move); gsap.killTweensOf(el); };
  }, []);
  return <div ref={ref} className={'glow' + (on && show ? ' on' : '')} aria-hidden="true" />;
}

// A thin reading-progress line at the top of the page (the reader has its own in its toolbar).
export function ScrollProgress({ show }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return <motion.div className="scrollbar" style={{ scaleX, transformOrigin: '0 50%' }} initial={false} animate={{ opacity: show ? 1 : 0 }} transition={{ duration: 0.3 }} aria-hidden="true" />;
}

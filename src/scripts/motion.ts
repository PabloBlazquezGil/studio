import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initLoopVideos } from './loop-video';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Scroll suave (Lenis) sincronizado con GSAP ScrollTrigger. Se desactiva con "reducir movimiento".
 * Los paneles fijos (menú móvil, visor de fotos) llevan `data-lenis-prevent`.
 */
function smoothScroll() {
  if (reduced) return;
  const lenis = new Lenis({ duration: 1.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Titulares que se revelan letra a letra (SplitHeading). */
function splitHeadings() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((node) => {
    const chars = node.querySelectorAll('[data-char]');
    if (!chars.length) return;
    const immediate = node.hasAttribute('data-immediate');
    gsap.from(chars, {
      yPercent: 110,
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.025,
      delay: immediate ? 0.15 : 0,
      scrollTrigger: immediate ? undefined : { trigger: node, start: 'top 85%' },
    });
  });
}

/*
 * Hero, parallax y aparición de bloques/titulares ya NO viven aquí: son CSS puro con
 * animation-timeline (ver global.css). Aquí queda el scroll suave y lo que ya existía.
 */

/** Dos filas de texto gigante que se desplazan en sentidos opuestos. */
function marquee() {
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((node) => {
    const trigger = { trigger: node, start: 'top bottom', end: 'bottom top', scrub: true };
    const rows = node.querySelectorAll('[data-row]');
    gsap.fromTo(rows[0], { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: trigger });
    gsap.fromTo(rows[1], { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: trigger });
  });
}

smoothScroll();
initLoopVideos();
if (!reduced) {
  splitHeadings();
  marquee();
}
// Recalcula las animaciones cuando ya se conoce la altura real de la página.
window.addEventListener('load', () => ScrollTrigger.refresh());
document.addEventListener('studio:layout-change', () => ScrollTrigger.refresh());

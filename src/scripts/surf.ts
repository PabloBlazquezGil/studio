/**
 * Página /surf: portada con fotos que se funden, galería con filtros por playa, visor a pantalla completa
 * (teclado ← → Esc y deslizar en el móvil) y botón para copiar el email.
 */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const INTERVAL = 6000;

/** Portada: un grupo de fotos para pantallas anchas y otro para el móvil; solo avanza el que se ve. */
function hero() {
  const root = document.querySelector<HTMLElement>('[data-surf-hero]');
  if (!root) return;
  root.style.setProperty('--surf-interval', `${INTERVAL}ms`);
  root.querySelectorAll<HTMLElement>('[data-slides]').forEach((stage) => {
    const group = stage.dataset.slides!;
    const bar = root.querySelector<HTMLElement>(`[data-dots="${group}"]`);
    if (!bar) return;
    const slides = [...stage.querySelectorAll<HTMLElement>('[data-slide]')];
    const dots = [...bar.querySelectorAll<HTMLButtonElement>('[data-dot]')];
    const name = bar.querySelector<HTMLElement>('[data-slide-name]');
    let current = 0;
    let timer: number | undefined;

    const show = (next: number) => {
      if (next === current) return;
      slides[current].classList.remove('is-active');
      current = next;
      slides[current].classList.add('is-active');
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === current);
        d.classList.toggle('is-done', i < current);
      });
      if (name) name.textContent = slides[current].dataset.beach ?? '';
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (reduced || bar.hasAttribute('data-paused')) return;
      timer = window.setTimeout(() => {
        show((current + 1) % slides.length);
        schedule();
      }, INTERVAL);
    };

    dots.forEach((dot, i) =>
      dot.addEventListener('click', () => {
        show(i);
        // Reinicia la barra de progreso aunque se pulse la misma.
        dot.classList.remove('is-active');
        void dot.offsetWidth;
        dot.classList.add('is-active');
        schedule();
      }),
    );

    // Sin la portada a la vista (o con este grupo oculto, o la pestaña en segundo plano), no se pasa de foto.
    let visible = false;
    const setPaused = () => {
      bar.toggleAttribute('data-paused', !visible || document.hidden);
      schedule();
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setPaused();
    }).observe(stage);
    document.addEventListener('visibilitychange', setPaused);
  });
}

function gallery() {
  const root = document.querySelector<HTMLElement>('[data-surf-gallery]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-viewer]');
  if (!root || !dialog) return;
  const tiles = [...root.querySelectorAll<HTMLElement>('[data-tile]')];
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const grid = root.querySelector<HTMLElement>('.surf-grid')!;

  /**
   * Cuadrícula justificada: llena cada fila con fotos enteras hasta el ancho disponible y ajusta su alto
   * para que encajen justo. Así ninguna fila crece de más y la última no se estira.
   */
  const targetRow = (width: number) => (width < 600 ? 170 : width < 1000 ? 240 : width < 1500 ? 300 : 360);
  const layout = () => {
    const width = grid.clientWidth;
    if (!width) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 8;
    const target = targetRow(width);
    const visible = tiles.filter((t) => !t.hidden);
    let row: HTMLElement[] = [];
    let sum = 0;
    const place = (items: HTMLElement[], height: number) =>
      items.forEach((t) => {
        const r = Number(t.dataset.ratio);
        t.style.width = `${Math.floor(r * height * 100) / 100}px`;
        t.style.height = `${Math.floor(height * 100) / 100}px`;
      });
    visible.forEach((tile) => {
      const r = Number(tile.dataset.ratio);
      row.push(tile);
      sum += r;
      const free = width - gap * (row.length - 1);
      if (sum * target >= free) {
        place(row, free / sum);
        row = [];
        sum = 0;
      }
    });
    if (row.length) place(row, target);
    grid.classList.add('is-js');
  };
  layout();
  let lastWidth = grid.clientWidth;
  new ResizeObserver(() => {
    if (grid.clientWidth === lastWidth) return;
    lastWidth = grid.clientWidth;
    layout();
    document.dispatchEvent(new Event('studio:layout-change'));
  }).observe(grid);

  // Aparición escalonada: las fotos que entran juntas en pantalla lo hacen una detrás de otra.
  let batch = 0;
  let batchTimer: number | undefined;
  const appear = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e) => {
          const tile = e.target as HTMLElement;
          tile.style.setProperty('--tile-delay', `${Math.min(batch++, 6) * 80}ms`);
          tile.classList.add('is-in');
          appear.unobserve(tile);
        });
      window.clearTimeout(batchTimer);
      batchTimer = window.setTimeout(() => (batch = 0), 120);
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  tiles.forEach((tile) => appear.observe(tile));

  // Filtros por playa: las que salen se desvanecen y las que quedan vuelven a entrar escalonadas.
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter!;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      const wait = reduced ? 0 : 260;
      tiles.forEach((tile) => tile.classList.add('is-out'));
      window.setTimeout(() => {
        let n = 0;
        tiles.forEach((tile) => {
          const match = filter === 'all' || tile.dataset.beach === filter;
          tile.hidden = !match;
          tile.classList.remove('is-in');
        });
        layout();
        tiles.forEach((tile) => {
          if (tile.hidden) return;
          tile.style.setProperty('--tile-delay', `${Math.min(n++, 10) * 50}ms`);
          void tile.offsetWidth;
          tile.classList.remove('is-out');
          tile.classList.add('is-in');
        });
        document.dispatchEvent(new Event('studio:layout-change'));
      }, wait);
    }),
  );

  // Visor
  const low = dialog.querySelector<HTMLImageElement>('[data-low]')!;
  const full = dialog.querySelector<HTMLImageElement>('[data-full-img]')!;
  const nameEl = dialog.querySelector<HTMLElement>('[data-viewer-name]')!;
  const countEl = dialog.querySelector<HTMLElement>('[data-viewer-count]')!;
  let opener: HTMLButtonElement | null = null;
  let list: HTMLButtonElement[] = [];
  let index = 0;

  const preload = (btn?: HTMLButtonElement) => {
    if (!btn) return;
    const img = new Image();
    img.sizes = '100vw';
    img.srcset = btn.dataset.srcset!;
  };

  const render = () => {
    const btn = list[index];
    full.classList.remove('is-loaded');
    low.src = btn.dataset.thumb!;
    low.alt = '';
    full.removeAttribute('src');
    full.srcset = btn.dataset.srcset!;
    full.src = btn.dataset.full!;
    full.alt = btn.querySelector('img')?.alt ?? '';
    const done = () => full.classList.add('is-loaded');
    if (full.complete && full.naturalWidth) done();
    else full.onload = done;
    nameEl.textContent = btn.dataset.name ?? '';
    countEl.textContent = `${index + 1} / ${list.length}`;
    preload(list[(index + 1) % list.length]);
    preload(list[(index - 1 + list.length) % list.length]);
  };

  const step = (delta: number) => {
    index = (index + delta + list.length) % list.length;
    render();
  };

  root.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((btn) =>
    btn.addEventListener('click', () => {
      list = tiles.filter((t) => !t.hidden).map((t) => t.querySelector<HTMLButtonElement>('[data-open]')!);
      index = list.indexOf(btn);
      opener = btn;
      render();
      document.documentElement.style.overflow = 'hidden';
      dialog.showModal();
    }),
  );

  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    opener?.focus();
  });
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]')!.addEventListener('click', () => step(-1));
  dialog.querySelector('[data-next]')!.addEventListener('click', () => step(1));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  // Un toque fuera de la foto (en el fondo) cierra el visor.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as HTMLElement).hasAttribute('data-stage')) dialog.close();
  });
  let touchX = 0;
  dialog.addEventListener('touchstart', (e) => (touchX = e.touches[0].clientX), { passive: true });
  dialog.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
}

function copyEmail() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const label = btn.querySelector<HTMLElement>('[data-copy-label]');
      const original = label?.textContent;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy!);
        if (label) label.textContent = btn.dataset.copied ?? '';
        window.setTimeout(() => label && original && (label.textContent = original), 2000);
      } catch {
        window.location.href = `mailto:${btn.dataset.copy}`;
      }
    }),
  );
}

export function initSurfPage() {
  hero();
  gallery();
  copyEmail();
}

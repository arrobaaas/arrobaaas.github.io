/**
 * hero-graph.js — pequeño grafo de nodos animado en <canvas> para el hero
 * (guiño a Segundo Cerebro). Diseñado para ser liviano:
 * - Pocos nodos (según el ancho) y conexiones solo entre nodos cercanos.
 * - Se pausa cuando el canvas no está visible o la pestaña está oculta.
 * - Con `prefers-reduced-motion: reduce` se dibuja una sola vez, sin animar.
 * - Resolución limitada a 2x para no castigar pantallas de alta densidad.
 */

const LINK_DISTANCE = 130; // px: distancia máxima para dibujar una conexión
const SPEED = 0.18; // px por frame aprox.

/** Lee un color de las variables CSS del tema actual. */
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Convierte #rrggbb a rgba(r,g,b,a). */
function withAlpha(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export function initHeroGraph(canvas) {
  if (!canvas?.getContext) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0;
  let height = 0;
  let nodes = [];
  let frame = null;
  let visible = true;

  function createNodes() {
    // ~1 nodo cada 18.000 px², entre 14 y 42.
    const count = Math.max(14, Math.min(42, Math.round((width * height) / 18000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * SPEED * 2,
      vy: (Math.random() - 0.5) * SPEED * 2,
      r: 1.5 + Math.random() * 2,
      hub: Math.random() < 0.15, // algunos nodos "importantes" en color secundario
    }));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createNodes();
    draw();
  }

  function draw() {
    const accent = cssVar('--accent') || '#22d3ee';
    const accent2 = cssVar('--accent-2') || '#818cf8';
    ctx.clearRect(0, 0, width, height);

    // Conexiones: más transparentes cuanto más lejos.
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK_DISTANCE) {
          ctx.strokeStyle = withAlpha(accent, 0.35 * (1 - dist / LINK_DISTANCE));
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // Nodos.
    for (const n of nodes) {
      ctx.fillStyle = n.hub ? accent2 : accent;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.hub ? n.r + 1.5 : n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      // Rebote suave en los bordes.
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    }
    draw();
    frame = requestAnimationFrame(step);
  }

  function start() {
    if (frame || reducedMotion.matches || !visible || document.hidden) return;
    frame = requestAnimationFrame(step);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }

  // Pausar fuera de pantalla.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  }).observe(canvas);

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  reducedMotion.addEventListener?.('change', () =>
    reducedMotion.matches ? (stop(), draw()) : start(),
  );

  // Redibujar con los colores nuevos al cambiar de tema.
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  resize();
  start();
}

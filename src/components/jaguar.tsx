"use client";

import { useEffect, useRef } from "react";
import { RAMPA, cargarDatos, escala, fuenteMono } from "@/lib/caracteres";
import { cn } from "@/lib/utils";

// Foto de dominio público: U.S. Fish & Wildlife Service (Wikimedia Commons).
const W = 230;
const H = 401;
const PROPORCION = H / W;

// Grises de la marca; el verde se reserva para los ojos.
const TONOS = escala([44, 46, 49], [138, 138, 147], [245, 245, 248], 0.55, 1);
const FONDO = escala([8, 10, 10], [40, 45, 45], [150, 156, 155], 0.6, 1.3);
// Centro y radio de cada ojo, en fracción del dibujo.
const OJOS = [
  [0.333, 0.588],
  [0.704, 0.584],
] as const;
const RX = 0.05;
const RY = 0.0165;

const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function animarJaguar(
  caja: HTMLElement,
  lienzo: HTMLCanvasElement,
  datos: Uint8Array,
  familia: string,
) {
  const x = lienzo.getContext("2d");
  if (!x) return () => {};
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let C = 0;
  let F = 0;
  let columnas = 0;
  let filas = 0;
  let valores = new Float32Array(0);
  let impresas = 0; // renglones ya "impresos"
  let mira = [0, 0];
  let meta = [0, 0];
  let parpado = 0;
  let raton: [number, number] | null = null;
  let visible = true;

  /** Luminancia promedio (0-1) del pedazo de foto que cubre una celda. */
  function luz(x0: number, y0: number, x1: number, y1: number) {
    const ax = Math.floor(x0);
    const ay = Math.floor(y0);
    const bx = Math.min(W, Math.max(ax + 1, Math.round(x1)));
    const by = Math.min(H, Math.max(ay + 1, Math.round(y1)));
    let suma = 0;
    let n = 0;
    for (let y = ay; y < by; y++)
      for (let k = ax; k < bx; k++) {
        suma += datos[y * W + k];
        n++;
      }
    return n ? suma / n / 255 : 0;
  }

  function celda(c: number, r: number, ruido = 0) {
    if (!x) return;
    const px = c * C;
    const py = r * F;
    x.clearRect(px, py, C, F);
    const u = (c + 0.5) / columnas;
    const w = (r + 0.5) / filas;

    for (const [ox, oy] of OJOS) {
      const dx = (u - ox) / RX;
      const dy = (w - oy) / RY;
      if (dx * dx + dy * dy >= 1) continue;
      if (Math.abs(dy) > 1 - parpado) break; // párpado: se dibuja el pelaje
      const d = Math.hypot(dx - mira[0] * 0.3, (dy - mira[1] * 0.25) * 0.62);
      if (d < 0.24) return; // pupila
      const claro = d < 0.62;
      x.fillStyle = claro ? "#3da67c" : "#12402f";
      x.fillRect(px, py, C + 0.3, F + 0.3);
      x.fillStyle = claro ? "#c4f0dd" : "#56bf95";
      x.fillText(claro ? "@" : "o", px, py);
      return;
    }

    const v = valores[r * columnas + c];
    if (v < 0.05) return;
    const tono = Math.min(23, Math.round(v * 23));
    x.fillStyle = FONDO[tono];
    x.fillRect(px, py, C + 0.3, F + 0.3);
    x.fillStyle = TONOS[tono];
    x.fillText(RAMPA[limitar(Math.round(v * 19) + ruido, 1, 19)], px, py);
  }

  function pintar(desde: number, hasta: number) {
    for (let r = desde; r < hasta; r++) for (let c = 0; c < columnas; c++) celda(c, r);
  }

  function pintarOjos() {
    for (const [ox, oy] of OJOS)
      for (let r = Math.floor((oy - RY) * filas) - 1; r <= (oy + RY) * filas + 1; r++)
        for (let c = Math.floor((ox - RX) * columnas) - 1; c <= (ox + RX) * columnas + 1; c++)
          celda(c, r);
  }

  function medir() {
    const ancho = caja.clientWidth;
    const alto = caja.clientHeight;
    if (!x || !ancho || !alto) return;
    const chico = window.innerWidth <= 860;
    const total = chico ? ancho * 1.06 : Math.min(ancho * 1.04, (alto / PROPORCION) * 1.36);
    C = limitar(total / 142, 3, 4.4);
    F = C * 1.72;
    columnas = Math.floor(total / C);
    filas = Math.floor((columnas * C * PROPORCION) / F);

    const d = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = columnas * C * d;
    lienzo.height = filas * F * d;
    lienzo.style.width = `${columnas * C}px`;
    lienzo.style.height = `${filas * F}px`;
    // En celular la caja es una franja: se encuadra la mirada.
    const arriba = chico ? alto * 0.44 - filas * F * 0.59 : alto * 0.5 - filas * F * 0.61;
    lienzo.style.top = `${arriba}px`;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.font = `500 ${F * 1.02}px ${familia}`;
    x.textBaseline = "top";

    const sx = W / columnas;
    const sy = H / filas;
    valores = new Float32Array(columnas * filas);
    for (let r = 0; r < filas; r++) {
      const y = r / filas;
      const p = (r * F + arriba) / alto;
      // Se desvanece en la frente y en los bordes de la caja.
      const borde =
        Math.min(1, 0.25 + Math.max(0, y - 0.1) * 2.6) *
        limitar(p / 0.12, 0, 1) *
        limitar((1 - p) / 0.22, 0, 1);
      for (let c = 0; c < columnas; c++)
        valores[r * columnas + c] =
          Math.pow(luz(c * sx, r * sy, (c + 1) * sx, (r + 1) * sy), 1.25) * borde;
    }
    impresas = quieto || impresas ? filas : 0;
    pintar(0, impresas);
  }

  const tamano = new ResizeObserver(medir);
  tamano.observe(caja);
  if (quieto) return () => tamano.disconnect();

  const vista = new IntersectionObserver((e) => {
    visible = e[e.length - 1].isIntersecting;
  });
  vista.observe(caja);

  const mover = (e: PointerEvent) => {
    const R = lienzo.getBoundingClientRect();
    if (!R.width) return;
    meta = [
      limitar((e.clientX - R.left - R.width / 2) / (window.innerWidth * 0.35), -1, 1),
      limitar((e.clientY - R.top - R.height * 0.585) / (window.innerHeight * 0.4), -1, 1),
    ];
    raton = [(e.clientX - R.left) / C, (e.clientY - R.top) / F];
  };
  window.addEventListener("pointermove", mover, { passive: true });

  let sigue = performance.now() + 3200;
  let inicio = 0;
  let ultimo = 0;
  let tocadas: [number, number][] = [];
  let cuadro = requestAnimationFrame(function paso(q) {
    cuadro = requestAnimationFrame(paso);
    if (!visible || q - ultimo < 40 || !columnas) return;
    ultimo = q;

    // Se imprime renglón por renglón, como en la consola.
    if (impresas < filas) {
      const hasta = Math.min(filas, impresas + Math.ceil(filas / 24));
      pintar(impresas, hasta);
      impresas = hasta;
      return;
    }

    for (const [c, r] of tocadas) if (c < columnas && r < filas) celda(c, r);
    tocadas = [];
    for (let i = 0; i < 60; i++) {
      const c = Math.floor(Math.random() * columnas);
      const r = Math.floor(Math.random() * filas);
      celda(c, r, Math.random() < 0.5 ? -2 : 2);
      tocadas.push([c, r]);
    }
    if (raton)
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI * 2;
        const z = Math.random() * 9;
        const c = Math.round(raton[0] + Math.cos(a) * z);
        const r = Math.round(raton[1] + Math.sin(a) * z * 0.6);
        if (c < 0 || r < 0 || c >= columnas || r >= filas) continue;
        celda(c, r, Math.floor(Math.random() * 9) - 4);
        tocadas.push([c, r]);
      }

    mira = mira.map((m, i) => m + (meta[i] - m) * 0.22);
    if (q > sigue) {
      inicio = q;
      sigue = q + 3500 + Math.random() * 4000;
    }
    const z = (q - inicio) / 260;
    parpado = inicio && z < 1 ? 1 - Math.abs(z * 2 - 1) : 0;
    pintarOjos();
  });

  return () => {
    cancelAnimationFrame(cuadro);
    window.removeEventListener("pointermove", mover);
    vista.disconnect();
    tamano.disconnect();
  };
}

/** El jaguar (balam) de la portada: ocupa la caja que le dé `className`. */
export function Jaguar({ alt, className }: { alt: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lienzo = ref.current;
    const caja = lienzo?.parentElement;
    if (!lienzo || !caja) return;
    let vivo = true;
    let parar = () => {};
    Promise.all([cargarDatos("/portafolio/jaguar.bin", W * H), fuenteMono(lienzo)])
      .then(([datos, familia]) => {
        if (vivo) parar = animarJaguar(caja, lienzo, datos, familia);
      })
      .catch(() => {
        // Es decorativo: sin datos la portada se queda solo con el texto.
      });
    return () => {
      vivo = false;
      parar();
    };
  }, []);

  return (
    <div className={cn("relative", className)}>
      <canvas
        ref={ref}
        role="img"
        aria-label={alt}
        className="absolute left-1/2 top-0 -translate-x-1/2 font-mono"
      />
    </div>
  );
}

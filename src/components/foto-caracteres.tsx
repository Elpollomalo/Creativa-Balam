"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { RAMPA, cargarDatos, fuenteMono, mezcla, rgb, type Rgb } from "@/lib/caracteres";
import { cn } from "@/lib/utils";

const W = 150;
const H = 71;

function dibujar(lienzo: HTMLCanvasElement, datos: Uint8Array, familia: string) {
  const ancho = lienzo.clientWidth;
  const alto = lienzo.clientHeight;
  const x = lienzo.getContext("2d");
  if (!ancho || !alto || !x) return;

  const d = Math.min(2, window.devicePixelRatio || 1);
  const columnas = Math.min(140, Math.round(ancho / 3.6));
  const C = ancho / columnas;
  const filas = Math.round(alto / (C * 1.72));
  const F = alto / filas;

  lienzo.width = ancho * d;
  lienzo.height = alto * d;
  x.setTransform(d, 0, 0, d, 0, 0);
  x.font = `500 ${F}px ${familia}`;
  x.textBaseline = "top";

  for (let r = 0; r < filas; r++) {
    for (let q = 0; q < columnas; q++) {
      const p = (Math.floor(((r + 0.5) * H) / filas) * W + Math.floor(((q + 0.5) * W) / columnas)) * 3;
      const c: Rgb = [datos[p], datos[p + 1], datos[p + 2]];
      const v = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
      x.fillStyle = rgb(mezcla([5, 5, 5], c, 0.62));
      x.fillRect(q * C, r * F, C + 0.3, F + 0.3);
      x.fillStyle = rgb(mezcla(c, [255, 255, 255], 0.22));
      x.fillText(RAMPA[Math.max(2, Math.round(v * 19))], q * C, r * F);
    }
  }
}

/**
 * Foto del proyecto dibujada en caracteres. Se ve nítida al pasar el cursor
 * por la ficha (computadora) o mientras el dedo está sobre ella (celular, ver
 * `RejillaPortafolio`). El contenedor de la ficha debe llevar `group`.
 */
export function FotoCaracteres({ slug, className }: { slug: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    const lienzo = ref.current;
    if (!lienzo) return;
    let vivo = true;
    let tamano: ResizeObserver | undefined;

    // Los datos se piden hasta que la ficha está por entrar en pantalla.
    const cerca = new IntersectionObserver(
      async (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        cerca.disconnect();
        try {
          const [datos, familia] = await Promise.all([
            cargarDatos(`/portafolio/${slug}.bin`, W * H * 3),
            fuenteMono(lienzo),
          ]);
          if (!vivo) return;
          tamano = new ResizeObserver(() => dibujar(lienzo, datos, familia));
          tamano.observe(lienzo);
        } catch {
          // Sin datos no hay caracteres: se queda la foto normal.
          if (vivo) setFallo(true);
        }
      },
      { rootMargin: "600px" },
    );
    cerca.observe(lienzo);

    return () => {
      vivo = false;
      cerca.disconnect();
      tamano?.disconnect();
    };
  }, [slug]);

  return (
    <span className={cn("relative block aspect-[2.12] w-full overflow-hidden bg-black", className)}>
      <Image
        src={`/portafolio/${slug}.webp`}
        alt=""
        fill
        sizes="(min-width: 1152px) 552px, (min-width: 640px) 50vw, 100vw"
        className="object-cover"
      />
      {!fallo && (
        <canvas
          ref={ref}
          aria-hidden
          className="absolute inset-0 size-full bg-[#08090a] font-mono transition-opacity duration-[450ms] group-hover:opacity-0 group-data-viva:opacity-0 motion-reduce:transition-none [@media(hover:hover)]:group-focus-visible:opacity-0"
        />
      )}
    </span>
  );
}

/**
 * Celular: marca con `data-viva` la ficha (`data-obra`) que está bajo el dedo,
 * también mientras se desliza la página. No toca el clic, que abre la ficha.
 */
export function RejillaPortafolio({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    let actual: Element | null = null;
    const marcar = (e: TouchEvent) => {
      const dedo = e.touches[0];
      const ficha =
        (dedo && document.elementFromPoint(dedo.clientX, dedo.clientY)?.closest("[data-obra]")) || null;
      if (ficha === actual) return;
      actual?.removeAttribute("data-viva");
      ficha?.setAttribute("data-viva", "");
      actual = ficha;
    };
    const eventos = ["touchstart", "touchmove", "touchend", "touchcancel"] as const;
    for (const n of eventos) document.addEventListener(n, marcar, { passive: true });
    return () => {
      for (const n of eventos) document.removeEventListener(n, marcar);
      actual?.removeAttribute("data-viva");
    };
  }, []);

  return <div className={className}>{children}</div>;
}

/**
 * Dibujo en caracteres de consola (jaguar de la portada y fotos del
 * portafolio). Trabaja con luminancia / RGB ya calculados en
 * public/portafolio/*.bin: leer píxeles de un canvas en el navegador no sirve,
 * porque Brave altera esa lectura a propósito.
 */
export const RAMPA = " .·:;~+>_/=xcoa*$#%@";

export type Rgb = readonly [number, number, number];

export const mezcla = (a: Rgb, b: Rgb, q: number): Rgb => [
  Math.round(a[0] + (b[0] - a[0]) * q),
  Math.round(a[1] + (b[1] - a[1]) * q),
  Math.round(a[2] + (b[2] - a[2]) * q),
];

export const rgb = (c: Rgb) => `rgb(${c[0]},${c[1]},${c[2]})`;

/** 24 tonos de `a` a `c` pasando por `b`; `medio` es dónde cae `b`. */
export const escala = (a: Rgb, b: Rgb, c: Rgb, medio: number, potencia: number) =>
  Array.from({ length: 24 }, (_, i) => {
    const v = (i / 23) ** potencia;
    return rgb(v < medio ? mezcla(a, b, v / medio) : mezcla(b, c, (v - medio) / (1 - medio)));
  });

export async function cargarDatos(url: string, bytes: number) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const datos = new Uint8Array(await r.arrayBuffer());
  if (datos.length !== bytes) throw new Error(`${url}: tamaño inesperado`);
  return datos;
}

/** La fuente mono del sitio, tal como la nombró next/font, ya cargada. */
export async function fuenteMono(lienzo: HTMLCanvasElement) {
  const familia = getComputedStyle(lienzo).fontFamily;
  await document.fonts.load(`500 12px ${familia}`).catch(() => []);
  return familia;
}

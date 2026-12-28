import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

/**
 * Política de privacidad (texto aprobado por Carlos, 27 dic 2026). Solo en
 * español. La sección de YouTube la exige Google para la app «Fábrica de
 * videos»: si cambia lo que esa herramienta guarda, hay que actualizarla.
 */
const enlace = "text-terminal-green underline underline-offset-4 break-words";
const titulo = "mt-10 text-xl font-semibold";
const lista = "mt-3 list-disc space-y-2 pl-5";

function Correo() {
  return (
    <a href="mailto:hola@creativabalam.com.mx" className={enlace}>
      hola@creativabalam.com.mx
    </a>
  );
}

export function generateStaticParams() {
  return [{ locale: "es" }];
}

export const metadata: Metadata = {
  title: "Política de privacidad | Creativa Balam",
  description:
    "Qué datos reciben el sitio de Creativa Balam y su herramienta Fábrica de videos, para qué se usan y cómo pedir que se eliminen.",
  alternates: { canonical: "/privacidad", languages: {} },
};

export default async function PrivacidadPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== "es") notFound();
  setRequestLocale(locale);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-16 leading-relaxed text-muted-foreground sm:px-6 sm:py-20 [&_h1]:text-foreground [&_h2]:text-foreground [&_strong]:text-foreground">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Política de privacidad de Creativa Balam
      </h1>
      <p className="mt-6">
        Creativa Balam es un estudio de software en Cozumel, Quintana Roo,
        México. Contacto: <Correo />
      </p>

      <h2 className={titulo}>1. Datos que recibimos en este sitio</h2>
      <ul className={lista}>
        <li>
          <strong>Formulario:</strong> nombre, teléfono, negocio, mensaje y, si
          llegaste por un anuncio, la campaña. Los usamos para contactarte.
        </li>
        <li>
          <strong>Chat:</strong> lo que escribes se procesa con inteligencia
          artificial para responderte y puede revisarse para mejorar el
          servicio. La conversación también se guarda en tu navegador.
        </li>
        <li>
          <strong>Visitas:</strong> usamos Google Analytics, que utiliza
          cookies.
        </li>
      </ul>

      <h2 className={titulo}>2. Fábrica de videos y YouTube</h2>
      <p className="mt-3">
        Fábrica de videos es nuestra herramienta interna para subir videos a
        canales de YouTube autorizados por su dueño. Usa los Servicios de API de
        YouTube.
      </p>
      <ul className={lista}>
        <li>
          <strong>Accede a:</strong> identificador, nombre y usuario del canal,
          y permiso para subir videos y miniaturas. También puede crear listas
          de reproducción y editar los textos y la cabecera del canal, cuando su
          dueño lo pide.
        </li>
        <li>
          <strong>Guarda:</strong> ese permiso, los datos del canal y el
          registro de los videos subidos. Nunca recibe tu contraseña.
        </li>
        <li>
          <strong>Uso:</strong> solo comprobar el canal y subir los videos que
          su dueño decide. No vendemos estos datos ni los usamos para
          publicidad. Solo se intercambian con Google.
        </li>
        <li>
          <strong>Cómo retirarlo:</strong> con «Desconectar» en la herramienta o
          en los{" "}
          <a
            href="https://security.google.com/settings/security/permissions"
            className={enlace}
          >
            permisos de tu cuenta de Google
          </a>
          . Para borrar los demás datos, escríbenos; los eliminamos en un máximo
          de 7 días.
        </li>
      </ul>
      <p className="mt-4">
        Aplican los{" "}
        <a href="https://www.youtube.com/t/terms" className={enlace}>
          Términos de YouTube
        </a>{" "}
        y la{" "}
        <a href="https://policies.google.com/privacy" className={enlace}>
          Política de Privacidad de Google
        </a>
        .
      </p>

      <h2 className={titulo}>3. Con quién se comparten</h2>
      <p className="mt-3">
        Solo con los proveedores que hacen funcionar el sitio: alojamiento,
        correo, mensajería, analítica e inteligencia artificial.
      </p>

      <h2 className={titulo}>4. Tus derechos</h2>
      <p className="mt-3">
        Puedes pedir acceso, corrección o eliminación de tus datos, u oponerte a
        su uso, en <Correo />.
      </p>
    </article>
  );
}

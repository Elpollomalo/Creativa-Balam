import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { OpenChatButton } from "@/components/open-chat-button";
import { Jaguar } from "@/components/jaguar";
import { RejillaPortafolio } from "@/components/foto-caracteres";
import { AppCard } from "@/components/app-card";
import { apps } from "@/lib/apps-data";
import { SERVICIOS } from "@/lib/servicios";
import { cn } from "@/lib/utils";

const SECCION = "mx-auto max-w-6xl px-4 py-14 sm:px-6 min-[861px]:py-[76px]";
const ROTULO = "mb-2.5 font-mono text-xs leading-normal text-terminal-cyan sm:text-sm";
const TITULO =
  "text-2xl font-medium leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[clamp(27px,3vw,36px)]";
const TEXTO = "text-sm leading-relaxed text-muted-foreground sm:text-base";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const hero = await getTranslations("hero");
  const principles = await getTranslations("principles");
  const appsT = await getTranslations("apps");
  const homeT = await getTranslations("home.services");
  const serviciosT = await getTranslations("services.items");

  const principleItems = [0, 1, 2].map((i) => ({
    title: principles(`items.${i}.title`),
    body: principles(`items.${i}.body`),
  }));

  return (
    <div className="flex flex-col">
      {/* Hero. En celular el orden es rótulo, jaguar, título, texto y botones
          (`contents` + `order`); en computadora, texto a la izquierda y jaguar
          a la derecha. La altura del jaguar en celular se calcula para que
          todo el texto quepa en la primera pantalla. */}
      <section className="relative overflow-hidden">
        <div className="mx-auto flex max-w-6xl flex-col px-4 sm:px-6 min-[861px]:grid min-[861px]:min-h-[min(860px,calc(100svh-64px))] min-[861px]:grid-cols-[minmax(0,1.16fr)_minmax(0,1fr)] min-[861px]:items-center min-[861px]:gap-5">
          <div className="contents min-[861px]:relative min-[861px]:z-[1] min-[861px]:block min-[861px]:pb-[110px] min-[861px]:pt-12">
            <p className="-order-2 mb-1 mt-3.5 font-mono text-xs leading-normal tracking-[0.06em] text-terminal-cyan sm:text-sm min-[861px]:mb-5 min-[861px]:mt-0 min-[861px]:tracking-normal">
              {/* En celular se parte después del "//" (así lo escribió Carlos);
                  si no, el renglón se cortaba en "Q. / Roo.". */}
              {hero("eyebrow").split(" // ").map((parte, i) => (
                <span key={i}>
                  {i > 0 && (
                    <>
                      {" "}
                      <br className="sm:hidden" />
                    </>
                  )}
                  {i === 0 ? `${parte} //` : parte}
                </span>
              ))}
            </p>
            <h1 className="mt-2 font-mono text-[clamp(29px,3.75vw,50px)] font-medium leading-[1.14] tracking-[-0.045em] text-foreground min-[861px]:mt-0">
              {hero("line1")}{" "}
              <span className="block text-terminal-green">
                {hero("line2")}
                <span
                  aria-hidden
                  className="ml-[0.16em] inline-block h-[0.95em] w-[0.5em] animate-[blink-caret_1.1s_step-end_infinite] bg-terminal-green align-[-0.12em] motion-reduce:animate-none"
                />
              </span>
            </h1>
            <p className="mb-6 mt-4 max-w-[35em] text-base leading-[1.6] text-muted-foreground min-[861px]:mb-8 min-[861px]:mt-6 min-[861px]:text-[17px]">
              {hero("sub")}
            </p>
            <div className="mb-12 flex flex-wrap gap-3 min-[861px]:mb-0">
              <OpenChatButton
                size="lg"
                className="h-[38px] bg-terminal-green px-3.5 font-mono text-background hover:bg-[#74d1ab] sm:h-[46px] sm:px-[18px] sm:text-[15px]"
              >
                {hero("ctaPrimary")}
              </OpenChatButton>
              <Link
                href="/#portafolio"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className:
                    "h-[38px] border-white/20 bg-transparent px-3.5 font-mono text-foreground hover:border-terminal-green hover:bg-transparent hover:text-terminal-green sm:h-[46px] sm:px-[18px] sm:text-[15px] dark:border-white/20 dark:bg-transparent dark:hover:bg-transparent",
                })}
              >
                {hero("ctaSecondary")}
              </Link>
            </div>
          </div>
          <Jaguar
            alt={hero("jaguarAlt")}
            className="-order-1 -mx-4 h-[clamp(110px,calc((100svh-450px)*0.85),39svh)] shrink-0 sm:-mx-6 min-[861px]:order-none min-[861px]:mx-0 min-[861px]:h-auto min-[861px]:self-stretch"
          />
        </div>
      </section>

      {/* Principles */}
      <section>
        <div className={SECCION}>
          <h2 className={ROTULO}>{`// ${principles("title")}`}</h2>
          <div className="mt-7 grid gap-6 min-[861px]:grid-cols-3 min-[861px]:gap-8">
            {principleItems.map((item) => (
              <div key={item.title}>
                <h3 className="mb-2 font-mono text-sm font-medium leading-[1.4] text-terminal-green sm:text-[17px]">
                  {item.title}
                </h3>
                <p className={TEXTO}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Servicios: enlazan a una página propia por servicio. */}
      <section id="servicios" className="scroll-mt-16">
        <div className={SECCION}>
          <p className={ROTULO}>{`// ${homeT("eyebrow")}`}</p>
          <h2 className={TITULO}>{homeT("title")}</h2>
          <p className={cn(TEXTO, "mt-3 max-w-[42em]")}>{homeT("sub")}</p>

          {/* Una sola ventana de consola en vez de tres cajas sueltas. */}
          <div className="mt-9 overflow-hidden rounded-[10px] border border-border bg-card">
            <div className="flex items-center gap-2 border-b border-border bg-terminal-deep px-[18px] py-3 font-mono text-xs leading-[1.4] text-terminal-cyan sm:text-sm">
              <span className="size-2.5 rounded-full bg-[#3f7560]" />
              <span className="size-2.5 rounded-full bg-[#3f7560]" />
              <span className="size-2.5 rounded-full bg-[#3f7560]" />
              <span className="ml-2">{`~/balam/${homeT("eyebrow")}`}</span>
            </div>
            <div className="grid divide-y divide-border min-[861px]:grid-cols-3 min-[861px]:divide-x min-[861px]:divide-y-0">
              {SERVICIOS.map((slug) => (
                <Link
                  key={slug}
                  href={`/servicios/${slug}`}
                  className="group flex flex-col px-5 py-[22px] transition-colors hover:bg-terminal-deep/50 min-[861px]:px-[26px] min-[861px]:py-7"
                >
                  <h3 className="mb-3 font-mono text-lg font-medium leading-[1.3] text-foreground transition-colors group-hover:text-terminal-green sm:text-xl">
                    {serviciosT(`${slug}.name`)}
                  </h3>
                  <p className={cn(TEXTO, "mb-[18px] min-[861px]:mb-[26px]")}>
                    {serviciosT(`${slug}.short`)}
                  </p>
                  <span className="mt-auto font-mono text-xs leading-none text-terminal-green sm:text-sm">
                    {homeT("more")} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Portafolio: vive aquí mismo, con ancla. Antes había una página /apps
          aparte que repetía exactamente esta sección; Carlos pidió dejar solo
          el scroll (24 sep 2026) y /apps ahora redirige a este ancla. */}
      <section id="portafolio" className="scroll-mt-16">
        <div className={SECCION}>
          <p className={ROTULO}>{`// ${appsT("eyebrow")}`}</p>
          <h2 className={TITULO}>{appsT("title")}</h2>

          <RejillaPortafolio className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {apps.map((app, i) => (
              <AppCard
                key={app.slug}
                app={app}
                // Si son impares, la última llena el renglón completo.
                ancha={apps.length % 2 === 1 && i === apps.length - 1}
              />
            ))}
          </RejillaPortafolio>
        </div>
      </section>
    </div>
  );
}

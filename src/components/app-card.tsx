"use client";

import { ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { FotoCaracteres } from "@/components/foto-caracteres";
import { TerminalWindow } from "@/components/terminal-window";
import type { AppEntry, AppStatus } from "@/lib/apps-data";
import { cn } from "@/lib/utils";

/**
 * Estilo del badge por estado. Se usan solo los tokens del tema: verde profundo
 * con el puntito brillante para lo que ya está en línea, y azul caribe para lo
 * que todavía no está afuera.
 */
const ESTILO_ESTADO: Record<AppStatus, { borde: string; punto: string; clave: string }> = {
  online: {
    borde: "border-[#2b6a52] bg-terminal-deep text-[#9fdcc2]",
    punto: "bg-terminal-bright",
    clave: "statusOnline",
  },
  produccion: {
    borde: "border-[#2b6a52] text-[#9fdcc2]",
    punto: "bg-terminal-green",
    clave: "statusProduccion",
  },
  desarrollo: {
    borde: "border-terminal-cyan/35 text-terminal-cyan",
    punto: "bg-terminal-cyan",
    clave: "statusDesarrollo",
  },
};

// Proyectos con imagen en public/portafolio ({slug}.webp y {slug}.bin). Uno que
// no esté aquí (hoy, Ponexo) sale con su ficha de puro texto.
const CON_FOTO = new Set<AppEntry["slug"]>([
  "myrnacleghorn",
  "cozumelglassart",
  "cozutours",
  "tourquesa",
  "tourbrain",
  "bluereef",
  "gnga",
]);

/** `ancha`: la ficha ocupa las dos columnas, con la foto a un lado. */
export function AppCard({ app, ancha = false }: { app: AppEntry; ancha?: boolean }) {
  const t = useTranslations("apps");
  const estilo = ESTILO_ESTADO[app.status];

  const conFoto = CON_FOTO.has(app.slug);

  const badge = (tamano?: string) => (
    <Badge
      variant="outline"
      className={cn("border font-mono text-[10px] tracking-wide", estilo.borde, tamano)}
    >
      <span
        className={cn("mr-1.5 inline-block h-1.5 w-1.5 rounded-full", estilo.punto)}
      />
      {t(estilo.clave)}
    </Badge>
  );

  const stackTags = (tamano?: string) => (
    <div className="flex flex-wrap gap-1.5">
      {app.stack.map((tech) => (
        <span
          key={tech}
          className={cn(
            "rounded border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground",
            tamano,
          )}
        >
          {tech}
        </span>
      ))}
    </div>
  );

  return (
    <Sheet>
      <SheetTrigger
        render={
          <button
            type="button"
            data-obra=""
            className={cn(
              "group relative flex w-full flex-col overflow-hidden rounded-[10px] border border-border bg-card text-left transition-colors hover:border-terminal-green data-viva:border-terminal-green",
              ancha && "sm:col-span-2 sm:flex-row",
            )}
          />
        }
      >
        {conFoto && (
          <FotoCaracteres
            slug={app.slug}
            className={cn(
              "shrink-0 border-b border-border",
              ancha && "sm:w-1/2 sm:self-stretch sm:border-b-0 sm:border-r",
            )}
          />
        )}

        <div
          className={cn(
            "flex w-full min-w-0 flex-1 flex-col p-[18px] sm:px-6 sm:pb-6 sm:pt-[22px]",
            ancha && "sm:justify-center",
          )}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-mono text-lg font-medium leading-[1.3] text-foreground sm:text-[19px]">
              {t(`items.${app.slug}.name`)}
            </h3>
            {badge("shrink-0 sm:h-6 sm:px-[11px] sm:text-[13px]")}
          </div>

          <p className="mb-2 text-sm leading-relaxed text-foreground sm:text-base">
            {t(`items.${app.slug}.tagline`)}
          </p>
          <p className="mb-[18px] font-mono text-xs leading-[1.65] text-muted-foreground sm:text-sm">
            {t(`items.${app.slug}.detail`)}
          </p>

          <div className={cn("mt-auto", ancha && "sm:mt-0")}>
            {stackTags("sm:px-[9px] sm:py-1 sm:text-[13px]")}
          </div>
        </div>
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-0 bg-transparent p-0 sm:max-w-sm"
      >
        {/* SheetTitle solo para lectores de pantalla -- el título visible vive en la barra de la TerminalWindow */}
        <SheetHeader className="sr-only">
          <SheetTitle>{t(`items.${app.slug}.name`)}</SheetTitle>
        </SheetHeader>

        <TerminalWindow
          title={`~/proyectos/${app.slug}`}
          className="h-full rounded-none border-0 border-l bg-background/95"
        >
          <div className="flex h-full flex-col">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono text-xl font-medium text-foreground">
                {t(`items.${app.slug}.name`)}
              </h3>
              {badge()}
            </div>

            <p className="mb-3 text-sm text-foreground/80">
              {t(`items.${app.slug}.tagline`)}
            </p>
            <p className="mb-5 text-xs leading-relaxed text-muted-foreground">
              {t(`items.${app.slug}.detail`)}
            </p>

            <div className="mb-6">{stackTags()}</div>

            <Separator className="mb-6" />

            <a
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-terminal-green/40 px-3 py-1.5 text-xs text-terminal-green transition-colors hover:bg-terminal-green/10"
            >
              {t("visitSite")}
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </TerminalWindow>
      </SheetContent>
    </Sheet>
  );
}

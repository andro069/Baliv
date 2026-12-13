import { NextResponse, type NextRequest } from 'next/server'

import {
  defaultLocale,
  isLocale,
  keyForSlug,
  pathFor,
  routes,
  type Locale,
  type RouteKey,
} from '@/i18n/config'

/**
 * Sprach-Routing mit übersetzten Adressen.
 *
 * Nach außen:  /wohnungen · /en/apartments · /me/stanovi · /tr/daireler
 * Intern:      /de/wohnungen · /en/wohnungen · /me/wohnungen · /tr/wohnungen
 *
 * Die Seiten liegen unter `app/(frontend)/[locale]/<deutscher Ordnername>`.
 * Ob eine Sprache freigegeben ist, prüft das Layout — der Proxy macht keine
 * Datenbankabfragen.
 */
/**
 * Kürzel, mit dem sich eine Sprache direkt über die Adresse aufrufen lässt:
 * `/offer?lang=en` führt auf `/en/offer`. Gedacht für Links, die wir versenden
 * oder in Anzeigen hinterlegen — der Parameter wird dabei wieder entfernt, damit
 * nicht zwei Adressen derselben Seite im Umlauf sind.
 */
const SPRACH_PARAMETER = ['lang', 'sprache'] as const

/** Dieselbe Seite in einer anderen Sprache — versteht übersetzte und deutsche Slugs. */
function inSprache(pathname: string, ziel: Locale): string {
  const segmente = pathname.split('/').filter(Boolean)
  let quelle: Locale = defaultLocale
  if (segmente.length && isLocale(segmente[0])) quelle = segmente.shift() as Locale
  const slug = segmente.join('/')
  const key = keyForSlug(slug, quelle) ?? (slug in routes ? (slug as RouteKey) : null)
  if (key !== null) return pathFor(key, ziel)
  // Seite ohne übersetzte Adresse (z. B. /offer): nur das Sprachpräfix setzen.
  return ziel === defaultLocale ? `/${slug}` : `/${ziel}${slug ? `/${slug}` : ''}`
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const segmente = pathname.split('/').filter(Boolean)

  // ?lang=en / ?sprache=en → dauerhaft auf die Adresse dieser Sprache.
  const gewuenscht = SPRACH_PARAMETER.map((p) => request.nextUrl.searchParams.get(p)).find((wert) =>
    isLocale(wert),
  )
  if (gewuenscht) {
    const ziel = request.nextUrl.clone()
    for (const p of SPRACH_PARAMETER) ziel.searchParams.delete(p)
    ziel.pathname = inSprache(pathname, gewuenscht as Locale)
    return NextResponse.redirect(ziel, 307)
  }

  // /de/... ist nicht die kanonische Adresse → dauerhaft auf die Fassung ohne Präfix.
  if (segmente[0] === defaultLocale) {
    const ziel = request.nextUrl.clone()
    ziel.pathname = '/' + segmente.slice(1).join('/')
    return NextResponse.redirect(ziel, 308)
  }

  let locale: Locale = defaultLocale
  let rest = segmente
  if (segmente.length && isLocale(segmente[0])) {
    locale = segmente[0] as Locale
    rest = segmente.slice(1)
  }
  const slug = rest.join('/')
  const key = keyForSlug(slug, locale)

  if (key === null) {
    // Deutscher Seitenname unter einer anderen Sprache, z. B. /en/wohnungen → /en/apartments
    if (locale !== defaultLocale && slug in routes) {
      const ziel = request.nextUrl.clone()
      ziel.pathname = pathFor(slug as RouteKey, locale)
      return NextResponse.redirect(ziel, 308)
    }
    // Unbekannte Adresse: in die Sprache umschreiben, dort zeigt die 404-Seite.
    return NextResponse.rewrite(new URL(`/${locale}/${slug}${search}`, request.url))
  }

  const intern = key ? `/${locale}/${key}` : `/${locale}`
  return NextResponse.rewrite(new URL(`${intern}${search}`, request.url))
}

export const config = {
  // Admin, API, Next-Interna, Payload-Vorschau-Routen und Dateien mit Endung
  // (Bilder, sitemap.xml, robots.txt …) laufen nicht durch das Sprach-Routing.
  matcher: ['/((?!api|admin|_next|next|.*\\..*).*)'],
}

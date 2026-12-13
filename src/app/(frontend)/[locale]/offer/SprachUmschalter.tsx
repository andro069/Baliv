import Link from 'next/link'
import React from 'react'

import { htmlLang, localeNames, localeShort, type Locale } from '@/i18n/config'

/**
 * Sprachwahl oben rechts auf der Landingpage.
 *
 * Die Adresse der Seite ist in allen Sprachen gleich (`/offer`, `/en/offer` …),
 * nur das Sprachpräfix wechselt. Query-Parameter bleiben erhalten — sonst ginge
 * beim Umschalten die Anzeigen-Zuordnung (`utm_*`, `fbclid`) verloren.
 */
export function SprachUmschalter({
  locale,
  sprachen,
  slug,
  query,
  label,
}: {
  locale: Locale
  sprachen: readonly Locale[]
  slug: string
  query: string
  label: string
}) {
  if (sprachen.length < 2) return null

  return (
    <nav aria-label={label} className="flex items-center gap-1">
      {sprachen.map((l, i) => (
        <React.Fragment key={l}>
          {i > 0 && <span className="text-white/20">·</span>}
          <Link
            href={`${l === 'de' ? '' : `/${l}`}/${slug}${query}`}
            hrefLang={htmlLang[l]}
            lang={htmlLang[l]}
            aria-label={localeNames[l]}
            aria-current={l === locale ? 'true' : undefined}
            className={`px-1 text-xs tracking-widest transition-colors ${
              l === locale ? 'text-[#B69252]' : 'text-white/50 hover:text-white'
            }`}
          >
            {localeShort[l]}
          </Link>
        </React.Fragment>
      ))}
    </nav>
  )
}

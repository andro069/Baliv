'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import Link from 'next/link'

import { useRahmen } from '@/components/SeitenRahmen'
import { pathFor } from '@/i18n/config'

/**
 * Einwilligung in die Messtechnik (Meta-Pixel). Ohne ausdrückliches „Einverstanden"
 * wird nichts geladen und nichts gespeichert — nur die Entscheidung selbst merkt
 * sich der Browser, damit der Hinweis nicht bei jedem Besuch erscheint.
 *
 * Die Entscheidung liegt im localStorage, nicht in einem Cookie: Sie wird nie an
 * den Server geschickt und ist rein technisch nötig.
 */
const SCHLUESSEL = 'baliv-einwilligung-v1'

type Entscheidung = 'offen' | 'ja' | 'nein'

type EinwilligungWert = {
  entscheidung: Entscheidung
  erlaubt: boolean
  setzen: (wert: 'ja' | 'nein') => void
  zuruecksetzen: () => void
}

const EinwilligungContext = createContext<EinwilligungWert | null>(null)

export function EinwilligungProvider({ children }: { children: React.ReactNode }) {
  const [entscheidung, setEntscheidung] = useState<Entscheidung>('offen')

  useEffect(() => {
    try {
      const gespeichert = window.localStorage.getItem(SCHLUESSEL)
      if (gespeichert === 'ja' || gespeichert === 'nein') setEntscheidung(gespeichert)
    } catch {
      // Privater Modus oder blockierter Speicher: Hinweis erscheint erneut.
    }
  }, [])

  const setzen = useCallback((wert: 'ja' | 'nein') => {
    setEntscheidung(wert)
    try {
      window.localStorage.setItem(SCHLUESSEL, wert)
    } catch {
      /* ohne Speicher gilt die Entscheidung nur für diesen Besuch */
    }
  }, [])

  const zuruecksetzen = useCallback(() => {
    setEntscheidung('offen')
    try {
      window.localStorage.removeItem(SCHLUESSEL)
    } catch {
      /* nichts zu tun */
    }
  }, [])

  return (
    <EinwilligungContext.Provider
      value={{ entscheidung, erlaubt: entscheidung === 'ja', setzen, zuruecksetzen }}
    >
      {children}
    </EinwilligungContext.Provider>
  )
}

export function useEinwilligung(): EinwilligungWert {
  const wert = useContext(EinwilligungContext)
  if (!wert) throw new Error('useEinwilligung außerhalb des EinwilligungProvider')
  return wert
}

/** Hinweisleiste am unteren Rand; erscheint nur, solange nichts entschieden ist. */
export function CookieHinweis() {
  const { entscheidung, setzen } = useEinwilligung()
  const { locale, ui } = useRahmen()

  if (entscheidung !== 'offen') return null

  return (
    <div
      role="dialog"
      aria-label={ui.cookieTitel}
      className="fixed inset-x-0 bottom-0 z-[200] p-3 sm:p-4"
    >
      <div className="mx-auto max-w-3xl rounded border border-[#B69252]/30 bg-[#151E39] p-5 shadow-2xl sm:p-6">
        <p
          className="mb-2 text-base text-white sm:text-lg"
          style={{ fontFamily: 'var(--font-playfair), serif' }}
        >
          {ui.cookieTitel}
        </p>
        <p className="mb-5 text-sm leading-relaxed text-white/60">
          {ui.cookieText}{' '}
          <Link
            href={pathFor('datenschutz', locale)}
            className="text-[#B69252] underline underline-offset-2 hover:text-white"
          >
            {ui.cookieDatenschutz}
          </Link>
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => setzen('ja')}
            className="bg-[#B69252] px-6 py-3 text-sm uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#a07e3e]"
          >
            {ui.cookieAlle}
          </button>
          <button
            onClick={() => setzen('nein')}
            className="border border-white/30 px-6 py-3 text-sm uppercase tracking-widest text-white transition-all duration-300 hover:border-white hover:bg-white/10"
          >
            {ui.cookieNoetig}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Link zum Widerruf — für Footer, die nicht `PageFooter` verwenden (Startseite). */
export function CookieEinstellungenLink({ className }: { className?: string }) {
  const { zuruecksetzen } = useEinwilligung()
  const { ui } = useRahmen()
  return (
    <button onClick={zuruecksetzen} className={className}>
      {ui.cookieEinstellungen}
    </button>
  )
}

'use client'

import { useEffect, useRef } from 'react'

import { useEinwilligung } from '@/components/Consent'
import { metaEreignis } from '@/components/MetaPixel'

/**
 * Meldet zwei weitere Ereignisse der Landingpage an Meta — beide erst nach
 * ausdrücklicher Einwilligung:
 *
 * - `ViewContent`, sobald die Hälfte der Seite gelesen wurde (einmal je Aufruf).
 * - `Contact` beim Klick auf einen WhatsApp-Verweis.
 *
 * Die Einwilligung kann nach dem Scrollen erteilt werden. Deshalb wird beim
 * Erteilen sofort geprüft, ob die Hälfte bereits erreicht ist.
 */
export function OfferEreignisse() {
  const { erlaubt } = useEinwilligung()
  const gemeldet = useRef(false)

  useEffect(() => {
    if (!erlaubt) return

    const pruefen = () => {
      if (gemeldet.current) return
      const dok = document.documentElement
      const gesamt = Math.max(dok.scrollHeight, document.body.scrollHeight)
      const gelesen = window.scrollY + window.innerHeight
      if (gesamt <= 0 || gelesen / gesamt < 0.5) return
      // Erst als gemeldet merken, wenn der Pixel das Ereignis wirklich
      // angenommen hat — sonst ginge es verloren, solange er noch lädt.
      if (!metaEreignis('ViewContent', { content_name: 'Landingpage Expose' })) return
      gemeldet.current = true
      window.removeEventListener('scroll', pruefen)
    }

    const klick = (e: MouseEvent) => {
      const ziel = e.target as HTMLElement | null
      const verweis = ziel?.closest?.('a[href*="wa.me"]')
      if (verweis) metaEreignis('Contact', { content_name: 'WhatsApp' })
    }

    window.addEventListener('scroll', pruefen, { passive: true })
    document.addEventListener('click', klick)
    // Beim Laden und beim nachträglichen Einwilligen sofort prüfen; kurz
    // verzögert noch einmal, falls der Pixel noch geladen hat.
    pruefen()
    const nachzügler = window.setTimeout(pruefen, 1500)

    return () => {
      window.removeEventListener('scroll', pruefen)
      document.removeEventListener('click', klick)
      window.clearTimeout(nachzügler)
    }
  }, [erlaubt])

  return null
}

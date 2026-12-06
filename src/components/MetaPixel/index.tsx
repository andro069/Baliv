'use client'

import Script from 'next/script'
import { useEffect } from 'react'

import { useEinwilligung } from '@/components/Consent'

/** Öffentliche Kennung des Meta-Datensatzes „Baliv Residence Website". */
export const PIXEL_ID = '1961160688181513'

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean }
    _fbq?: unknown
  }
}

/**
 * Lädt den Meta-Pixel erst nach ausdrücklicher Einwilligung. Ohne Einwilligung
 * wird kein Skript von Meta geladen und keine Verbindung dorthin aufgebaut.
 */
export function MetaPixel() {
  const { erlaubt } = useEinwilligung()

  useEffect(() => {
    if (!erlaubt || typeof window === 'undefined' || !window.fbq) return
    // Seitenaufruf auch bei Wechseln innerhalb der Seite melden.
    window.fbq('track', 'PageView')
  }, [erlaubt])

  if (!erlaubt) return null

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${PIXEL_ID}');
fbq('track', 'PageView');`}
    </Script>
  )
}

/**
 * Meldet ein Ereignis an Meta — nur, wenn der Pixel geladen ist. `eventID` dient
 * später der Entdopplung mit der serverseitigen Conversions API.
 */
export function metaEreignis(
  name: string,
  parameter: Record<string, unknown> = {},
  eventID?: string,
  eigenes = false,
) {
  if (typeof window === 'undefined' || !window.fbq) return
  window.fbq(eigenes ? 'trackCustom' : 'track', name, parameter, eventID ? { eventID } : undefined)
}

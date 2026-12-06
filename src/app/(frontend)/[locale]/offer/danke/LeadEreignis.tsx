'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

import { metaEreignis } from '@/components/MetaPixel'

/**
 * Meldet den Lead an Meta — einmal pro Aufruf der Danke-Seite. Die Kennung aus
 * dem Formular wandert mit, damit später die serverseitige Meldung über die
 * Conversions API nicht doppelt gezählt wird.
 */
export function LeadEreignis() {
  const params = useSearchParams()

  useEffect(() => {
    metaEreignis('Lead', { content_name: 'Expose' }, params.get('e') ?? undefined)
  }, [params])

  return null
}

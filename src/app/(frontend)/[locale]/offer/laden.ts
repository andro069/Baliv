import { getPayload } from 'payload'
import config from '@payload-config'
import { cache } from 'react'

import type { Locale } from '@/i18n/config'

/** Lädt die Landing Page mit der angegebenen Adresse; `null`, wenn sie fehlt oder nicht veröffentlicht ist. */
export const ladeLandingPage = cache(async (slug: string, locale: Locale): Promise<any | null> => {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'landing-pages' as any,
      where: { slug: { equals: slug } },
      locale,
      depth: 1,
      limit: 1,
    })
    const doc = docs[0] as any
    return doc?.aktiv ? doc : null
  } catch {
    return null
  }
})

/** Exposé-PDF und Betreff aus den Formular-Einstellungen des verknüpften Formulars. */
export const ladeExpose = cache(async (formId: number | null, locale: Locale): Promise<string | null> => {
  if (!formId) return null
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'form-configs' as any,
      where: { form: { equals: formId } },
      locale,
      depth: 1,
      limit: 1,
    })
    const anhang = (docs[0] as any)?.autoresponderAnhang
    return typeof anhang === 'object' && anhang?.url ? (anhang.url as string) : null
  } catch {
    return null
  }
})

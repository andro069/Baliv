import type { CollectionAfterChangeHook } from 'payload'
import { revalidatePath } from 'next/cache'

import { locales } from '@/i18n/config'

/** Erneuert die Landing Page und ihre Danke-Seite in allen Sprachen. */
export const revalidateLandingPages: CollectionAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (context.disableRevalidate) return doc
  const slug = (doc as { slug?: string })?.slug
  if (!slug) return doc

  payload.logger.info(`Revalidating Landing Page /${slug}`)
  revalidatePath('/[locale]/offer', 'page')
  revalidatePath('/[locale]/offer/danke', 'page')
  for (const locale of locales) {
    const praefix = locale === 'de' ? '' : `/${locale}`
    revalidatePath(`${praefix}/${slug}`)
    revalidatePath(`${praefix}/${slug}/danke`)
  }
  return doc
}

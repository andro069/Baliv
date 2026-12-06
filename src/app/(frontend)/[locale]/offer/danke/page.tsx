import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { defaultLocale, isLocale, pathFor, type Locale } from '@/i18n/config'
import { text as t } from '@/i18n/format'
import { seitenLocale } from '@/i18n/server'

import { ladeExpose, ladeLandingPage } from '../laden'
import { LeadEreignis } from './LeadEreignis'

const SLUG = 'offer'
const WHATSAPP_NUMMER = '38268517873'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: roh } = await params
  const locale = isLocale(roh) ? roh : defaultLocale
  const seite = await ladeLandingPage(SLUG, locale)
  return {
    title: { absolute: t(seite?.danke?.headline, 'Danke — Baliv Residence') },
    robots: { index: false, follow: false },
  }
}

export default async function DankePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = await seitenLocale(params)
  const seite = await ladeLandingPage(SLUG, locale)
  if (!seite) notFound()

  const formId =
    typeof seite.formular?.form === 'object' ? (seite.formular.form?.id ?? null) : (seite.formular?.form ?? null)
  const pdf = await ladeExpose(formId, locale)
  const danke = seite.danke ?? {}
  const whatsapp = `https://wa.me/${WHATSAPP_NUMMER}?text=${encodeURIComponent(
    t(seite.abschluss?.whatsappNachricht, 'Hallo, ich habe das Exposé von Baliv Residence erhalten.'),
  )}`

  return (
    <main
      className="flex min-h-screen flex-col bg-[#151E39]"
      style={{ fontFamily: 'var(--font-raleway), sans-serif' }}
    >
      {/* Zählt den Lead für den Pixel — nur nach Einwilligung. */}
      <Suspense fallback={null}>
        <LeadEreignis />
      </Suspense>

      <header className="px-6 py-5 sm:px-8">
        <Link href={pathFor('', locale)}>
          <Image src="/logo-white.svg" alt="Baliv Residence" width={160} height={66} className="h-auto w-28 md:w-36" />
        </Link>
      </header>

      <section className="flex flex-1 items-center px-6 py-16 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="mb-5 text-xs uppercase tracking-[0.3em] text-[#B69252]">✓</p>
          <h1
            className="mb-5 text-3xl leading-tight text-white md:text-5xl"
            style={{ fontFamily: 'var(--font-playfair), serif' }}
          >
            {t(danke.headline, 'Danke! Dein Exposé ist unterwegs.')}
          </h1>
          <p className="mb-10 leading-relaxed text-white/60">{t(danke.text, '')}</p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {pdf && (
              <a
                href={pdf}
                download
                className="bg-[#B69252] px-8 py-4 text-center text-sm uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#a07e3e]"
              >
                {t(danke.downloadLabel, 'Exposé herunterladen')}
              </a>
            )}
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/30 px-8 py-4 text-center text-sm uppercase tracking-widest text-white transition-all duration-300 hover:border-white hover:bg-white/10"
            >
              WhatsApp
            </a>
          </div>

          <p className="mt-10 text-sm text-white/40">{t(danke.weiterText, '')}</p>
        </div>
      </section>
    </main>
  )
}

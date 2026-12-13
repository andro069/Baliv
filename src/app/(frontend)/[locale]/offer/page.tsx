import React from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CookieEinstellungenLink } from '@/components/Consent'
import { defaultLocale, isLocale, pathFor, type Locale } from '@/i18n/config'
import { text as t } from '@/i18n/format'
import { getSprachen, getWebsite, seitenLocale } from '@/i18n/server'
import { SITE_URL } from '@/utilities/mergeOpenGraph'

import { ladeLandingPage } from './laden'
import { OfferEreignisse } from './OfferEreignisse'
import { OfferFormular } from './OfferFormular'
import { SprachUmschalter } from './SprachUmschalter'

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
  const titel = t(seite?.meta?.title, 'Exposé anfordern — Baliv Residence, Bar')
  return {
    title: { absolute: titel },
    description: t(seite?.meta?.description, ''),
    // Anzeigenseiten gehören nicht in die Suchergebnisse.
    robots: seite?.meta?.suchmaschinenAusschliessen === false ? undefined : { index: false, follow: false },
    alternates: { canonical: `${SITE_URL}${pathFor('', locale) === '/' ? '' : pathFor('', locale)}/${SLUG}` },
  }
}

const Abschnitt = ({ children, dunkel = false }: { children: React.ReactNode; dunkel?: boolean }) => (
  <section className={`px-6 py-10 sm:px-8 md:py-20 ${dunkel ? 'bg-[#151E39]' : 'bg-[#F0EDE8]'}`}>
    <div className="mx-auto max-w-5xl">{children}</div>
  </section>
)

const Überschrift = ({ children, dunkel = false }: { children: React.ReactNode; dunkel?: boolean }) => (
  <h2
    className={`mb-6 text-2xl leading-tight md:mb-8 md:text-4xl ${dunkel ? 'text-white' : 'text-[#151E39]'}`}
    style={{ fontFamily: 'var(--font-playfair), serif' }}
  >
    {children}
  </h2>
)

export default async function OfferPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const locale: Locale = await seitenLocale(params)
  const [seite, { ui }, sprachen] = await Promise.all([
    ladeLandingPage(SLUG, locale),
    getWebsite(locale),
    getSprachen(),
  ])
  if (!seite) notFound()

  const parameter = await searchParams
  const utmContent = typeof parameter.utm_content === 'string' ? parameter.utm_content : undefined

  // Beim Sprachwechsel alles mitnehmen, was die Anzeige mitgegeben hat
  // (utm_*, fbclid …); nur das Sprachkürzel selbst fällt weg.
  const uebergabe = new URLSearchParams()
  for (const [name, wert] of Object.entries(parameter)) {
    if (name === 'lang' || name === 'sprache' || wert === undefined) continue
    for (const einzeln of Array.isArray(wert) ? wert : [wert]) uebergabe.append(name, einzeln)
  }
  const angehaengt = uebergabe.toString()
  const query = angehaengt ? `?${angehaengt}` : ''
  const hero = seite.hero ?? {}
  // Überschrift passend zur Anzeige, sonst die Standard-Überschrift.
  const variante = (hero.varianten ?? []).find((v: any) => v?.utmContent && v.utmContent === utmContent)
  const headline = t(variante?.headline, t(hero.headline, 'Dein Zuhause am Fuß von Stari Bar.'))

  const formular = seite.formular ?? {}
  const formId = typeof formular.form === 'object' ? (formular.form?.id ?? null) : (formular.form ?? null)
  const heroBild = typeof hero.bild === 'object' ? hero.bild?.url : null
  const heroVideo = typeof hero.video === 'object' ? hero.video?.url : null
  const foto = typeof seite.ansprechpartner?.foto === 'object' ? seite.ansprechpartner.foto?.url : null
  const gebaeudeBild = typeof seite.gebaeude?.bild === 'object' ? seite.gebaeude.bild?.url : null
  const gebaeudeVideo = typeof seite.gebaeude?.video === 'object' ? seite.gebaeude.video?.url : null
  const karte = typeof seite.lage?.karte === 'object' ? seite.lage.karte?.url : null

  const whatsapp = `https://wa.me/${WHATSAPP_NUMMER}?text=${encodeURIComponent(
    t(seite.abschluss?.whatsappNachricht, 'Hallo, ich habe das Exposé von Baliv Residence gesehen.'),
  )}`

  return (
    <main className="bg-[#F0EDE8] pb-20 md:pb-0" style={{ fontFamily: 'var(--font-raleway), sans-serif' }}>
      <OfferEreignisse />
      {/* ── Hero: Bild bis ganz nach oben, Logo darüber ──────────────── */}
      <section className="relative overflow-hidden bg-[#151E39] px-6 pb-10 pt-5 sm:px-8 md:pb-20 md:pt-6">
        {(heroVideo || heroBild) && (
          <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
            {heroVideo ? (
              <video className="h-full w-full object-cover" src={heroVideo} autoPlay muted loop playsInline poster={heroBild ?? undefined} />
            ) : (
              <Image src={heroBild as string} alt="" fill priority className="object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#151E39]/85 via-[#151E39]/75 to-[#151E39]/95" />
          </div>
        )}
        <div className="relative mx-auto mb-8 flex max-w-5xl items-center justify-between gap-4 md:mb-12">
          <Image src="/logo-white.svg" alt="Baliv Residence" width={160} height={66} priority className="h-auto w-28 md:w-36" />
          <SprachUmschalter locale={locale} sprachen={sprachen} slug={SLUG} query={query} label={ui.sprachwahl} />
        </div>
        <div className="relative mx-auto grid max-w-5xl gap-8 md:grid-cols-2 md:items-center md:gap-10 [&>*]:min-w-0">
          <div>
            <h1 className="mb-4 hyphens-auto break-words text-[1.75rem] leading-[1.15] text-white md:mb-5 md:text-[2.4rem] lg:text-5xl" style={{ fontFamily: 'var(--font-playfair), serif' }}>
              {headline}
            </h1>
            <p className="mb-5 text-sm leading-relaxed text-white/70 md:mb-6 md:text-base">{t(hero.subline, '')}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {(hero.vertrauen ?? []).map((p: any, i: number) => (
                <li key={i} className="text-sm text-white/60">
                  <span className="mr-2 text-[#B69252]">✓</span>
                  {p.text}
                </li>
              ))}
            </ul>
          </div>
          <div id="formular">
            <OfferFormular
              locale={locale}
              formId={formId}
              dankeSlug={SLUG}
              optionen={(formular.optionen ?? []).map((o: any) => ({ wert: o.wert, label: o.label }))}
              anreden={(formular.anredeOptionen ?? []).map((a: any) => ({ wert: a.wert, label: a.label }))}
              texte={{
                schritt1Frage: t(formular.schritt1Frage, 'Was interessiert dich?'),
                auswahlPlatzhalter: t(formular.auswahlPlatzhalter, 'Bitte wählen …'),
                schritt2Titel: t(formular.schritt2Titel, 'Wohin dürfen wir das Exposé schicken?'),
                labelAnrede: t(formular.labelAnrede, 'Anrede'),
                labelVorname: t(formular.labelVorname, 'Vorname'),
                labelNachname: t(formular.labelNachname, 'Nachname'),
                labelEmail: t(formular.labelEmail, 'E-Mail'),
                labelTelefon: t(formular.labelTelefon, 'WhatsApp oder Telefon (optional)'),
                datenschutzText: t(formular.datenschutzText, ''),
                datenschutzLinkWort: t(formular.datenschutzLinkWort, 'Datenschutzerklärung'),
                buttonLabel: t(formular.buttonLabel, 'Exposé jetzt herunterladen'),
                buttonLaedt: t(formular.buttonLaedt, 'Wird gesendet …'),
                fehlerText: t(formular.fehlerText, 'Das hat leider nicht geklappt.'),
              }}
            />
          </div>
        </div>
      </section>

      {/* ── Kennzahlen ───────────────────────────────────────────────── */}
      {(hero.fakten ?? []).length > 0 && (
        <section className="bg-[#151E39] px-6 pb-10 sm:px-8">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-px border-t border-white/10 bg-white/10 sm:grid-cols-4">
            {(hero.fakten ?? []).map((f: any, i: number) => (
              <div key={i} className="bg-[#151E39] px-4 py-6 text-center">
                <p className="text-xl text-white md:text-2xl" style={{ fontFamily: 'var(--font-playfair), serif' }}>
                  {f.wert}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/40">{f.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Preistreppe ──────────────────────────────────────────────── */}
      <Abschnitt>
        <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#B69252]">{t(seite.preistreppe?.eyebrow, '')}</p>
        <Überschrift>{t(seite.preistreppe?.headline, '')}</Überschrift>
        <div className="grid gap-4 sm:grid-cols-3">
          {(seite.preistreppe?.stufen ?? []).map((s: any, i: number) => (
            <div
              key={i}
              className={`rounded-lg border p-6 ${
                i === 0 ? 'border-[#B69252] bg-[#B69252]/5' : 'border-[#151E39]/10 bg-[#F0EDE8]'
              }`}
            >
              <p className="text-2xl text-[#151E39]" style={{ fontFamily: 'var(--font-playfair), serif' }}>{s.preis}</p>
              <p className="mt-2 text-sm text-[#151E39]/60">{s.phase}</p>
              {s.hinweis && <p className="mt-1 text-xs text-[#B69252]">{s.hinweis}</p>}
            </div>
          ))}
        </div>
        {hero.fussnote && <p className="mt-5 text-xs text-[#151E39]/40">{hero.fussnote}</p>}
      </Abschnitt>

      {/* ── Wohnungstypen ────────────────────────────────────────────── */}
      <Abschnitt dunkel>
        <Überschrift dunkel>{t(seite.typen?.headline, '')}</Überschrift>
        <div className="grid gap-6 sm:grid-cols-3">
          {(seite.typen?.eintraege ?? []).map((typ: any, i: number) => {
            const bild = typeof typ.bild === 'object' ? typ.bild?.url : null
            const grundriss = typeof typ.grundriss === 'object' ? typ.grundriss?.url : null
            return (
              <div key={i} className="flex flex-col rounded-lg bg-white/5 p-5">
                {bild && (
                  <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-lg">
                    <Image src={bild} alt={typ.titel ?? ''} fill className="object-cover" sizes="(max-width: 640px) 100vw, 33vw" />
                  </div>
                )}
                <p className="text-white" style={{ fontFamily: 'var(--font-playfair), serif' }}>{typ.titel}</p>
                <p className="mt-1 text-sm text-[#B69252]">{typ.flaeche} · {typ.preis}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{typ.text}</p>
                {grundriss && (
                  <div className="mt-5">
                    {/* Heller Grund, damit die Linien des Grundrisses lesbar bleiben. */}
                    <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#F0EDE8] p-3">
                      <Image
                        src={grundriss}
                        alt={`${ui.grundriss} ${typ.titel ?? ''}`}
                        fill
                        className="object-contain p-3"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-[0.2em] text-white/35">{ui.grundriss}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Abschnitt>

      {/* ── Das Gebäude ──────────────────────────────────────────────── */}
      {(gebaeudeBild || gebaeudeVideo) && (
        <Abschnitt>
          <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10 [&>*]:min-w-0">
            <div>
              <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#B69252]">{t(seite.gebaeude?.eyebrow, '')}</p>
              <Überschrift>{t(seite.gebaeude?.headline, '')}</Überschrift>
              <p className="leading-relaxed text-[#151E39]/70">{t(seite.gebaeude?.text, '')}</p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg md:aspect-[3/4]">
              {gebaeudeVideo ? (
                <video className="h-full w-full object-cover" src={gebaeudeVideo} autoPlay muted loop playsInline />
              ) : (
                <Image src={gebaeudeBild as string} alt={t(seite.gebaeude?.headline, '')} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
              )}
            </div>
          </div>
        </Abschnitt>
      )}

      {/* ── Galerie ──────────────────────────────────────────────────── */}
      {(seite.galerie?.bilder ?? []).length > 0 && (
        <Abschnitt>
          <Überschrift>{t(seite.galerie?.headline, '')}</Überschrift>
          {/* Versetztes Raster über CSS-Spalten: Bilder behalten ihr Seitenverhältnis. */}
          <div className="columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3 [&>figure]:mb-3 sm:[&>figure]:mb-4">
            {(seite.galerie?.bilder ?? []).map((b: any, i: number) => {
              const bild = typeof b.bild === 'object' ? b.bild : null
              if (!bild?.url) return null
              return (
                <figure key={i} className="break-inside-avoid">
                  <Image
                    src={bild.url}
                    alt={b.bildunterschrift ?? ''}
                    width={bild.width ?? 1200}
                    height={bild.height ?? 900}
                    className="w-full rounded-lg object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {b.bildunterschrift && (
                    <figcaption className="mt-2 hidden text-xs text-[#151E39]/50 sm:block">
                      {b.bildunterschrift}
                    </figcaption>
                  )}
                </figure>
              )
            })}
          </div>
        </Abschnitt>
      )}

      {/* ── Lage ─────────────────────────────────────────────────────── */}
      <Abschnitt>
        <Überschrift>{t(seite.lage?.headline, '')}</Überschrift>
        <p className="mb-8 max-w-2xl leading-relaxed text-[#151E39]/70">{t(seite.lage?.text, '')}</p>
        <div className="grid items-start gap-8 md:grid-cols-2 md:gap-10 [&>*]:min-w-0">
          <div>
            {(seite.lage?.ziele ?? []).map((z: any, i: number) => (
              <div key={i} className="flex items-baseline justify-between border-b border-[#151E39]/10 py-3">
                <span className="text-sm text-[#151E39]/70">{z.ort}</span>
                <span className="text-sm text-[#B69252]">{z.zeit}</span>
              </div>
            ))}
          </div>
          {karte && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
              <Image src={karte} alt={t(seite.lage?.headline, '')} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          )}
        </div>
      </Abschnitt>

      {/* ── Sicherheit ───────────────────────────────────────────────── */}
      <Abschnitt dunkel>
        <Überschrift dunkel>{t(seite.sicherheit?.headline, '')}</Überschrift>
        <div className="grid gap-6 sm:grid-cols-2">
          {(seite.sicherheit?.punkte ?? []).map((p: any, i: number) => (
            <div key={i}>
              <div className="mb-3 h-px w-6 bg-[#B69252]" />
              <p className="mb-1 text-white">{p.titel}</p>
              <p className="text-sm leading-relaxed text-white/60">{p.text}</p>
            </div>
          ))}
        </div>
      </Abschnitt>

      {/* ── Ansprechpartner ──────────────────────────────────────────── */}
      {(seite.ansprechpartner?.personName || foto) && (
        <Abschnitt>
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            {foto && (
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full">
                <Image src={foto} alt={t(seite.ansprechpartner?.personName, '')} fill className="object-cover" sizes="112px" />
              </div>
            )}
            <div>
              <Überschrift>{t(seite.ansprechpartner?.headline, '')}</Überschrift>
              <p className="text-[#151E39]">{t(seite.ansprechpartner?.personName, '')}</p>
              <p className="text-sm text-[#151E39]/60">
                {[t(seite.ansprechpartner?.rolle, ''), t(seite.ansprechpartner?.sprachen, '')].filter(Boolean).join(' · ')}
              </p>
              <p className="mt-3 max-w-xl leading-relaxed text-[#151E39]/70">{t(seite.ansprechpartner?.zitat, '')}</p>
            </div>
          </div>
        </Abschnitt>
      )}

      {/* ── Fragen ───────────────────────────────────────────────────── */}
      <Abschnitt dunkel>
        <Überschrift dunkel>{t(seite.faq?.headline, '')}</Überschrift>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {(seite.faq?.fragen ?? []).map((f: any, i: number) => (
            <details key={i} className="group py-4">
              <summary className="cursor-pointer list-none text-white marker:hidden">
                <span className="mr-3 text-[#B69252] transition-transform group-open:rotate-45 inline-block">+</span>
                {f.frage}
              </summary>
              <p className="mt-3 pl-7 text-sm leading-relaxed text-white/60">{f.antwort}</p>
            </details>
          ))}
        </div>
      </Abschnitt>

      {/* ── Abschluss ────────────────────────────────────────────────── */}
      <Abschnitt>
        <Überschrift>{t(seite.abschluss?.headline, '')}</Überschrift>
        <p className="mb-8 max-w-xl leading-relaxed text-[#151E39]/70">{t(seite.abschluss?.text, '')}</p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link
            href="#formular"
            className="bg-[#B69252] px-8 py-4 text-center text-sm uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#a07e3e]"
          >
            {t(seite.abschluss?.stickyLabel, 'Exposé herunterladen')}
          </Link>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-sm text-[#151E39]/60 underline underline-offset-4 hover:text-[#151E39]">
            {t(seite.abschluss?.whatsappLabel, 'WhatsApp')}
          </a>
        </div>
      </Abschnitt>

      {/* ── Fuß: nur Pflichtangaben ──────────────────────────────────── */}
      <footer className="bg-[#151E39] px-6 py-8 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <p className="text-xs text-white/20">© 2026 Real Living d.o.o. · Baliv Residence, Bar, Montenegro</p>
          <div className="flex gap-4">
            <CookieEinstellungenLink className="text-xs text-white/20 transition-colors hover:text-white/50" />
            <Link href={pathFor('impressum', locale)} className="text-xs text-white/20 transition-colors hover:text-white/50">
              {ui.impressum}
            </Link>
            <Link href={pathFor('datenschutz', locale)} className="text-xs text-white/20 transition-colors hover:text-white/50">
              {ui.datenschutz}
            </Link>
          </div>
        </div>
      </footer>

      {/* ── Sticky-Leiste auf dem Handy ──────────────────────────────── */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex gap-2 border-t border-white/10 bg-[#151E39] p-3 md:hidden">
        <Link href="#formular" className="flex-1 bg-[#B69252] px-4 py-3 text-center text-sm uppercase tracking-widest text-white">
          {t(seite.abschluss?.stickyLabel, 'Exposé herunterladen')}
        </Link>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="flex w-12 items-center justify-center border border-white/25"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347" />
          </svg>
        </a>
      </div>
    </main>
  )
}

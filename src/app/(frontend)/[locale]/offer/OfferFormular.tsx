'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { metaEreignis } from '@/components/MetaPixel'
import { pathFor, type Locale } from '@/i18n/config'

export type Option = { wert: string; label: string }

export type FormularTexte = {
  schritt1Frage: string
  auswahlPlatzhalter: string
  schritt2Titel: string
  labelAnrede: string
  labelVorname: string
  labelNachname: string
  labelEmail: string
  labelTelefon: string
  datenschutzText: string
  datenschutzLinkWort: string
  buttonLabel: string
  buttonLaedt: string
  fehlerText: string
}

const feldKlasse =
  'w-full min-w-0 border border-white/20 bg-transparent px-4 py-3 text-white placeholder-white/40 focus:border-[#B69252] focus:outline-none'

/**
 * Kurzes Formular: Auswahl des Wohnungstyps als Aufklappliste, darunter Anrede,
 * Name und Kontaktdaten. Gesendet wird an dieselbe Route wie das Kontaktformular,
 * damit Bestätigungsmail und Exposé-PDF aus den Formular-Einstellungen kommen.
 */
export function OfferFormular({
  locale,
  formId,
  optionen,
  anreden,
  texte,
  dankeSlug,
}: {
  locale: Locale
  formId: number | null
  optionen: Option[]
  anreden: Option[]
  texte: FormularTexte
  dankeSlug: string
}) {
  const router = useRouter()
  const [laedt, setLaedt] = useState(false)
  const [fehler, setFehler] = useState(false)
  const [begonnen, setBegonnen] = useState(false)

  /** Erste Nutzung des Formulars einmalig an Meta melden. */
  const begonnenMelden = (wert?: string) => {
    if (begonnen) return
    setBegonnen(true)
    metaEreignis('FormStart', wert ? { content_name: wert } : {}, undefined, true)
  }

  const absenden = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFehler(false)
    setLaedt(true)
    const f = new FormData(e.currentTarget)
    // Gleiche Kennung im Browser und später serverseitig — für die Entdopplung.
    const eventID = crypto.randomUUID()
    const anredeWert = String(f.get('anrede') ?? '')
    const anredeLabel = anreden.find((a) => a.wert === anredeWert)?.label ?? ''
    const vorname = String(f.get('vorname') ?? '').trim()
    const nachname = String(f.get('nachname') ?? '').trim()

    try {
      const antwort = await fetch('/api/kontakt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId,
          locale,
          eventID,
          data: {
            // Vollständiger Name für Anrede in der Mail und für die Anfragenliste.
            name: [anredeLabel, vorname, nachname].filter(Boolean).join(' '),
            vorname,
            nachname,
            anrede: anredeLabel,
            email: f.get('email'),
            phone: f.get('telefon') ?? '',
            interesse: f.get('interesse') ?? '',
            nachricht: '',
            expose: true,
            datenschutz: true,
          },
          labels: {
            name: texte.labelVorname,
            vorname: texte.labelVorname,
            nachname: texte.labelNachname,
            anrede: texte.labelAnrede,
            email: texte.labelEmail,
            phone: texte.labelTelefon,
            interesse: texte.schritt1Frage,
          },
        }),
      })
      if (!antwort.ok) throw new Error('Senden fehlgeschlagen')
      const praefix = pathFor('', locale) === '/' ? '' : pathFor('', locale)
      router.push(`${praefix}/${dankeSlug}/danke?e=${eventID}`)
    } catch {
      setFehler(true)
      setLaedt(false)
    }
  }

  const [vorText, nachText] = texte.datenschutzText.split(texte.datenschutzLinkWort)

  return (
    <form
      onSubmit={absenden}
      className="rounded-lg border border-white/15 bg-[#151E39]/85 p-4 backdrop-blur sm:p-6"
    >
      <label htmlFor="interesse" className="mb-2 block text-white" style={{ fontFamily: 'var(--font-playfair), serif' }}>
        {texte.schritt1Frage}
      </label>
      <select
        id="interesse"
        name="interesse"
        required
        onChange={(e) => begonnenMelden(e.target.value)}
        defaultValue=""
        className={`${feldKlasse} mb-5 appearance-none bg-[#151E39] text-white`}
      >
        <option value="" disabled>
          {texte.auswahlPlatzhalter}
        </option>
        {optionen.map((o) => (
          <option key={o.wert} value={o.wert}>
            {o.label}
          </option>
        ))}
      </select>

      <p className="mb-3 text-sm text-white/60">{texte.schritt2Titel}</p>
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[9rem_1fr]">
          <select
            name="anrede"
            required
            aria-label={texte.labelAnrede}
            defaultValue=""
            onChange={() => begonnenMelden()}
            className={`${feldKlasse} appearance-none bg-[#151E39]`}
          >
            <option value="" disabled>
              {texte.labelAnrede}
            </option>
            {anreden.map((a) => (
              <option key={a.wert} value={a.wert}>
                {a.label}
              </option>
            ))}
          </select>
          <input
            name="vorname"
            required
            autoComplete="given-name"
            onFocus={() => begonnenMelden()}
            placeholder={texte.labelVorname}
            aria-label={texte.labelVorname}
            className={feldKlasse}
          />
        </div>
        <input
          name="nachname"
          required
          autoComplete="family-name"
          onFocus={() => begonnenMelden()}
          placeholder={texte.labelNachname}
          aria-label={texte.labelNachname}
          className={feldKlasse}
        />
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          onFocus={() => begonnenMelden()}
          placeholder={texte.labelEmail}
          aria-label={texte.labelEmail}
          className={feldKlasse}
        />
        <input
          name="telefon"
          type="tel"
          autoComplete="tel"
          placeholder={texte.labelTelefon}
          aria-label={texte.labelTelefon}
          className={feldKlasse}
        />

        <p className="mt-1 text-xs leading-relaxed text-white/45">
          {vorText}
          <Link href={pathFor('datenschutz', locale)} className="text-[#B69252] underline underline-offset-2">
            {texte.datenschutzLinkWort}
          </Link>
          {nachText}
        </p>

        {fehler && <p className="text-sm text-[#e0a3a3]">{texte.fehlerText}</p>}

        <button
          type="submit"
          disabled={laedt}
          className="mt-2 bg-[#B69252] px-6 py-4 text-sm uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#a07e3e] disabled:opacity-60"
        >
          {laedt ? texte.buttonLaedt : texte.buttonLabel}
        </button>
      </div>
    </form>
  )
}

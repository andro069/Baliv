import type { CollectionConfig, Field } from 'payload'

import { lokalisiert, nichtUebersetzt } from '@/fields/lokalisiert'
import { revalidateLandingPages } from './hooks'

/** Texte sind je Sprache pflegbar; Schlüssel, Links und Zahlenwerte bleiben gleich. */
const schluesselFeld = (feld: Field) => nichtUebersetzt(feld)

export const LandingPages: CollectionConfig = {
  slug: 'landing-pages',
  labels: { singular: 'Landing Page', plural: 'Landing Pages' },
  admin: {
    group: 'Landing Pages',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'aktiv', 'updatedAt'],
    description:
      'Seiten für Werbeanzeigen — ohne Navigation, mit einem Ziel. Die Seite mit der Adresse „offer" liegt unter /offer.',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: { afterChange: [revalidateLandingPages] },
  fields: [
    {
      type: 'row',
      fields: [
        schluesselFeld({ name: 'name', label: 'Name (nur intern)', type: 'text', required: true, admin: { width: '50%' } }),
        schluesselFeld({
          name: 'slug',
          label: 'Adresse',
          type: 'text',
          required: true,
          unique: true,
          defaultValue: 'offer',
          admin: { width: '30%', description: 'z. B. „offer" → /offer' },
        }),
        schluesselFeld({
          name: 'aktiv',
          label: 'Veröffentlicht',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '20%', description: 'Ohne Haken zeigt die Adresse die 404-Seite.' },
        }),
      ],
    },
    ...lokalisiert([
      {
        name: 'meta',
        label: 'SEO / Meta-Angaben',
        type: 'group',
        fields: [
          { name: 'title', label: 'Seitentitel', type: 'text', defaultValue: 'Exposé anfordern — Baliv Residence, Bar' },
          {
            name: 'description',
            label: 'Meta-Beschreibung',
            type: 'textarea',
            defaultValue:
              'Neubau am Fuß von Stari Bar, ab 2.500 €/m². Exposé mit Grundrissen, Preisliste und Zahlungsplan kostenlos anfordern.',
          },
          { name: 'suchmaschinenAusschliessen', label: 'Von Suchmaschinen ausschließen', type: 'checkbox', defaultValue: true, localized: false },
        ],
      },
      {
        name: 'hero',
        label: 'Kopfbereich',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift (Standard)', type: 'text', defaultValue: 'Dein Zuhause am Fuß von Stari Bar.' },
          {
            name: 'varianten',
            label: 'Überschrift je Anzeige (utm_content)',
            labels: { singular: 'Variante', plural: 'Varianten' },
            type: 'array',
            admin: { description: 'Passend zur Anzeige: ?utm_content=reel02 zeigt die hinterlegte Überschrift.' },
            defaultValue: [
              { utmContent: 'reel02', headline: 'Du bist in Montenegro? Dann bist du nicht weit von hier.' },
              { utmContent: 'reel03', headline: 'Tivat 4.462 €, Budva 3.569 € — und Bar ab 2.500 € pro m².' },
            ],
            fields: [
              schluesselFeld({ name: 'utmContent', label: 'utm_content', type: 'text', required: true }),
              { name: 'headline', label: 'Überschrift', type: 'text', required: true },
            ],
          },
          {
            name: 'subline',
            label: 'Unterzeile',
            type: 'textarea',
            defaultValue: 'Neubau am Fuß von Stari Bar · ab 75.800 € · direkt vom Bauträger',
          },
          { name: 'fussnote', label: 'Fußnote (z. B. Quelle der Preise)', type: 'textarea', defaultValue: 'Vergleichspreise: durchschnittliche Angebotspreise laut Estitor, Stand 03.09.2026.' },
          {
            name: 'vertrauen',
            label: 'Vertrauenszeile',
            labels: { singular: 'Punkt', plural: 'Punkte' },
            type: 'array',
            maxRows: 4,
            defaultValue: [
              { text: 'Baugenehmigung erteilt' },
              { text: '0 € Maklerprovision' },
              { text: 'Beratung in vier Sprachen' },
            ],
            fields: [{ name: 'text', label: 'Text', type: 'text', required: true }],
          },
          {
            name: 'fakten',
            label: 'Kennzahlen unter dem Hero',
            labels: { singular: 'Kennzahl', plural: 'Kennzahlen' },
            type: 'array',
            maxRows: 4,
            defaultValue: [
              { wert: '39', label: 'Wohneinheiten' },
              { wert: 'ab 75.800 €', label: 'Kaufpreis' },
              { wert: '2.500 €/m²', label: 'Einstiegspreis' },
              { wert: 'Q2 2028', label: 'Übergabe' },
            ],
            fields: [
              { name: 'wert', label: 'Wert', type: 'text', required: true },
              { name: 'label', label: 'Beschriftung', type: 'text', required: true },
            ],
          },
          { name: 'bild', label: 'Hintergrundbild', type: 'upload', relationTo: 'media' },
          { name: 'video', label: 'Hintergrundvideo (optional)', type: 'upload', relationTo: 'media' },
          { name: 'bildAlt', label: 'Bildbeschreibung', type: 'text', defaultValue: 'Baliv Residence in Bar, Montenegro' },
        ],
      },
      {
        name: 'formular',
        label: 'Formular',
        type: 'group',
        fields: [
          schluesselFeld({
            name: 'form',
            label: 'Verknüpftes Formular',
            type: 'relationship',
            relationTo: 'forms',
            admin: {
              description:
                'Bestimmt, welche Bestätigungsmail und welches Exposé-PDF versendet werden (siehe „Formular-Einstellungen").',
            },
          }),
          { name: 'schritt1Frage', label: 'Schritt 1 — Frage', type: 'text', defaultValue: 'Was interessiert dich?' },
          {
            name: 'optionen',
            label: 'Schritt 1 — Auswahl',
            labels: { singular: 'Option', plural: 'Optionen' },
            type: 'array',
            defaultValue: [
              { wert: 'studio', label: 'Studio' },
              { wert: 'zweizimmer', label: '2 Zimmer' },
              { wert: 'penthouse', label: 'Penthouse-Ebene' },
              { wert: 'offen', label: 'Noch offen' },
            ],
            fields: [
              schluesselFeld({ name: 'wert', label: 'Wert (technisch)', type: 'text', required: true }),
              { name: 'label', label: 'Beschriftung', type: 'text', required: true },
            ],
          },
          { name: 'auswahlPlatzhalter', label: 'Auswahl — erste Zeile', type: 'text', defaultValue: 'Bitte wählen …' },
          { name: 'schritt2Titel', label: 'Überschrift über den Feldern', type: 'text', defaultValue: 'Wohin dürfen wir das Exposé schicken?' },
          { name: 'labelAnrede', label: 'Feld — Anrede', type: 'text', defaultValue: 'Anrede' },
          {
            name: 'anredeOptionen',
            label: 'Anrede — Auswahl',
            labels: { singular: 'Anrede', plural: 'Anreden' },
            type: 'array',
            defaultValue: [
              { wert: 'frau', label: 'Frau' },
              { wert: 'herr', label: 'Herr' },
              { wert: 'keine', label: 'Keine Angabe' },
            ],
            fields: [
              nichtUebersetzt({ name: 'wert', label: 'Wert (technisch)', type: 'text', required: true }),
              { name: 'label', label: 'Beschriftung', type: 'text', required: true },
            ],
          },
          { name: 'labelVorname', label: 'Feld — Vorname', type: 'text', defaultValue: 'Vorname' },
          { name: 'labelNachname', label: 'Feld — Nachname', type: 'text', defaultValue: 'Nachname' },
          { name: 'labelEmail', label: 'Feld — E-Mail', type: 'text', defaultValue: 'E-Mail' },
          { name: 'labelTelefon', label: 'Feld — WhatsApp / Telefon (optional)', type: 'text', defaultValue: 'WhatsApp oder Telefon (optional)' },
          {
            name: 'datenschutzText',
            label: 'Datenschutzhinweis',
            type: 'textarea',
            defaultValue:
              'Mit dem Absenden stimmst du zu, dass wir deine Angaben zur Bearbeitung deiner Anfrage verwenden. Näheres in unserer Datenschutzerklärung.',
          },
          { name: 'datenschutzLinkWort', label: 'Wort, das auf den Datenschutz verlinkt', type: 'text', defaultValue: 'Datenschutzerklärung' },
          { name: 'buttonLabel', label: 'Button', type: 'text', defaultValue: 'Exposé jetzt herunterladen' },
          { name: 'buttonLaedt', label: 'Button — während des Sendens', type: 'text', defaultValue: 'Wird gesendet …' },
          { name: 'fehlerText', label: 'Fehlermeldung', type: 'text', defaultValue: 'Das hat leider nicht geklappt. Bitte versuch es noch einmal.' },
        ],
      },
      {
        name: 'preistreppe',
        label: 'Preistreppe',
        type: 'group',
        fields: [
          { name: 'eyebrow', label: 'Kleine Überschrift', type: 'text', defaultValue: 'Preise' },
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Wer früh kauft, zahlt weniger.' },
          {
            name: 'stufen',
            label: 'Stufen',
            labels: { singular: 'Stufe', plural: 'Stufen' },
            type: 'array',
            defaultValue: [
              { preis: '2.500 €/m²', phase: 'Jetzt · Baugenehmigung erteilt', hinweis: 'Baubeginn Oktober 2026' },
              { preis: '2.700 €/m²', phase: 'Ab Rohbau · Q2 2027', hinweis: '' },
              { preis: '2.900 €/m²', phase: 'Ab Fertigstellung · Q2 2028', hinweis: '' },
            ],
            fields: [
              { name: 'preis', label: 'Preis', type: 'text', required: true },
              { name: 'phase', label: 'Zeitpunkt', type: 'text', required: true },
              { name: 'hinweis', label: 'Hinweis', type: 'text' },
            ],
          },
        ],
      },
      {
        name: 'typen',
        label: 'Wohnungstypen',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Drei Typen. Deine Wahl.' },
          {
            name: 'eintraege',
            label: 'Typen',
            labels: { singular: 'Typ', plural: 'Typen' },
            type: 'array',
            defaultValue: [
              { titel: 'Studio', flaeche: '28,1–29,7 m²', preis: 'ab 2.700 €/m²', text: 'Erdgeschoss mit eigenem Garten, mindestens 4 Meter tief.' },
              { titel: '2 Zimmer', flaeche: '46,7–48,8 m²', preis: 'ab 2.500 €/m²', text: 'Die Wahl der meisten Käufer. Balkon oder Terrasse auf allen Etagen.' },
              { titel: 'Penthouse-Ebene', flaeche: '51,6–81,2 m²', preis: 'ab 3.600 €/m²', text: 'Oberste Etage mit eigener Dachterrasse und Panoramablick.' },
            ],
            fields: [
              { name: 'titel', label: 'Titel', type: 'text', required: true },
              { name: 'flaeche', label: 'Fläche', type: 'text' },
              { name: 'preis', label: 'ab-Preis', type: 'text' },
              { name: 'text', label: 'Text', type: 'textarea' },
              { name: 'bild', label: 'Bild', type: 'upload', relationTo: 'media' },
              { name: 'grundriss', label: 'Grundriss', type: 'upload', relationTo: 'media' },
            ],
          },
        ],
      },
      {
        name: 'gebaeude',
        label: 'Das Gebäude',
        type: 'group',
        admin: { description: 'Ohne Bild oder Video wird der Abschnitt nicht angezeigt.' },
        fields: [
          { name: 'eyebrow', label: 'Kleine Überschrift', type: 'text', defaultValue: 'Das Haus' },
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Sieben Etagen, 39 Wohnungen.' },
          {
            name: 'text',
            label: 'Text',
            type: 'textarea',
            defaultValue:
              'Naturstein, Rundbögen und begrünte Loggien — die Fassade greift die Architektur von Stari Bar auf. Gebaut nach Eurocode 8, dem europäischen Erdbebenstandard.',
          },
          { name: 'bild', label: 'Bild', type: 'upload', relationTo: 'media' },
          { name: 'video', label: 'Video (optional)', type: 'upload', relationTo: 'media' },
        ],
      },
      {
        name: 'galerie',
        label: 'Galerie',
        type: 'group',
        admin: { description: 'Bilder der Wohnungen. Ohne Bilder wird der Abschnitt nicht angezeigt.' },
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'So wohnst du hier.' },
          {
            name: 'bilder',
            label: 'Bilder',
            labels: { singular: 'Bild', plural: 'Bilder' },
            type: 'array',
            fields: [
              { name: 'bild', label: 'Bild', type: 'upload', relationTo: 'media', required: true },
              { name: 'bildunterschrift', label: 'Bildunterschrift', type: 'text' },
            ],
          },
        ],
      },
      {
        name: 'lage',
        label: 'Lage',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Alles in der Nähe.' },
          { name: 'text', label: 'Text', type: 'textarea', defaultValue: 'Am Fuß der Festungsstadt Stari Bar, zwischen Olivenhainen, Rumija-Gebirge und Adria.' },
          { name: 'karte', label: 'Karte oder Bild', type: 'upload', relationTo: 'media' },
          {
            name: 'ziele',
            label: 'Fahrzeiten',
            labels: { singular: 'Ziel', plural: 'Ziele' },
            type: 'array',
            defaultValue: [
              { ort: 'Strand Sutomore', zeit: '15 Min.' },
              { ort: 'Flughafen Podgorica', zeit: '45 Min.' },
              { ort: 'Ulcinj', zeit: '45 Min.' },
              { ort: 'Flughafen Tivat', zeit: '60 Min.' },
              { ort: 'Kotor', zeit: '80 Min.' },
            ],
            fields: [
              { name: 'ort', label: 'Ziel', type: 'text', required: true },
              { name: 'zeit', label: 'Fahrzeit', type: 'text', required: true },
            ],
          },
        ],
      },
      {
        name: 'sicherheit',
        label: 'Sicherheit beim Kauf',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Sicher kaufen, auch aus dem Ausland.' },
          {
            name: 'punkte',
            label: 'Punkte',
            labels: { singular: 'Punkt', plural: 'Punkte' },
            type: 'array',
            defaultValue: [
              { titel: 'Notarieller Kaufvertrag', text: 'Direkt der Hauptvertrag, kein Vorvertrag, keine Reservierungsgebühr.' },
              { titel: 'Zahlung 40 / 40 / 20', text: 'Gebunden an den Baufortschritt: Vertrag, Rohbau, Übergabe.' },
              { titel: 'Volleigentum 1/1', text: 'Eingetragen im Grundbuch, auch für Ausländer möglich.' },
              { titel: 'Euro als Währung', text: 'Kein Wechselkursrisiko für Käufer aus dem Euroraum.' },
              { titel: 'Baugenehmigung und Revision', text: 'Hauptprojekt geprüft, Genehmigung liegt vor.' },
              { titel: 'Nebenkosten 1,5–2,5 %', text: 'Notar, Anwalt, Übersetzung, Grundbuch. Keine Maklerprovision.' },
            ],
            fields: [
              { name: 'titel', label: 'Titel', type: 'text', required: true },
              { name: 'text', label: 'Text', type: 'textarea' },
            ],
          },
        ],
      },
      {
        name: 'ansprechpartner',
        label: 'Ansprechpartner',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Wir zeigen dir alles vor Ort.' },
          { name: 'personName', label: 'Name', type: 'text' },
          { name: 'rolle', label: 'Rolle', type: 'text' },
          { name: 'sprachen', label: 'Sprachen', type: 'text', defaultValue: 'Deutsch · English · Crnogorski · Türkçe' },
          { name: 'zitat', label: 'Satz', type: 'textarea', defaultValue: 'Ich zeige dir Grundstück und Pläne vor Ort — ohne Verkaufsdruck.' },
          { name: 'foto', label: 'Foto', type: 'upload', relationTo: 'media' },
        ],
      },
      {
        name: 'faq',
        label: 'Häufige Fragen',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Häufige Fragen' },
          {
            name: 'fragen',
            label: 'Fragen',
            labels: { singular: 'Frage', plural: 'Fragen' },
            type: 'array',
            defaultValue: [
              { frage: 'Können Ausländer in Montenegro kaufen?', antwort: 'Ja. Wohnungseigentum kann auf den eigenen Namen erworben und im Grundbuch eingetragen werden.' },
              { frage: 'Welche Kosten kommen zum Kaufpreis dazu?', antwort: 'Notar, Anwalt, Übersetzung und Grundbuch, zusammen etwa 1,5–2,5 %. Die Mehrwertsteuer ist im Kaufpreis enthalten, eine Maklerprovision fällt nicht an.' },
              { frage: 'Was passiert, wenn sich der Bau verzögert?', antwort: 'Die Zahlungen sind an den Baufortschritt gebunden, nicht an Kalenderdaten. Fällig wird erst, was auch gebaut ist.' },
              { frage: 'Kann ich die Wohnung vermieten?', antwort: 'Ja. Auf Mieteinnahmen fallen in Montenegro 9 % Einkommensteuer an.' },
              { frage: 'Kann ich mir alles vor Ort ansehen?', antwort: 'Ja, nach Absprache. Auf Wunsch holen wir dich vom Flughafen Podgorica oder Tivat ab.' },
            ],
            fields: [
              { name: 'frage', label: 'Frage', type: 'text', required: true },
              { name: 'antwort', label: 'Antwort', type: 'textarea' },
            ],
          },
        ],
      },
      {
        name: 'abschluss',
        label: 'Abschluss und WhatsApp',
        type: 'group',
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Exposé kostenlos herunterladen.' },
          { name: 'text', label: 'Text', type: 'textarea', defaultValue: 'Grundrisse, Preisliste, Zahlungsplan und Baubeschreibung — in einer PDF.' },
          { name: 'stickyLabel', label: 'Sticky-Leiste (mobil)', type: 'text', defaultValue: 'Exposé herunterladen' },
          { name: 'whatsappLabel', label: 'WhatsApp — Beschriftung', type: 'text', defaultValue: 'Lieber kurz schreiben?' },
          { name: 'whatsappNachricht', label: 'WhatsApp — vorbelegte Nachricht', type: 'textarea', defaultValue: 'Hallo, ich habe das Exposé von Baliv Residence gesehen und hätte eine Frage.' },
        ],
      },
      {
        name: 'danke',
        label: 'Danke-Seite',
        type: 'group',
        admin: { description: 'Erscheint nach dem Absenden unter /<Adresse>/danke und zählt den Lead für den Pixel.' },
        fields: [
          { name: 'headline', label: 'Überschrift', type: 'text', defaultValue: 'Danke! Dein Exposé ist unterwegs.' },
          { name: 'text', label: 'Text', type: 'textarea', defaultValue: 'Du kannst es hier sofort herunterladen — zusätzlich schicken wir es dir per E-Mail.' },
          { name: 'downloadLabel', label: 'Button — Download', type: 'text', defaultValue: 'Exposé herunterladen' },
          { name: 'weiterText', label: 'Nächster Schritt', type: 'textarea', defaultValue: 'Fragen? Schreib uns direkt über WhatsApp.' },
        ],
      },
    ]),
  ],
}

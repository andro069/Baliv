import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { FormConfigs } from './collections/FormConfigs'
import { LandingPages } from './collections/LandingPages'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { Homepage } from './globals/Homepage/config'
import { WohnungenPage } from './globals/WohnungenPage/config'
import { PreisePage } from './globals/PreisePage/config'
import { InvestmentPage } from './globals/InvestmentPage/config'
import { LagePage } from './globals/LagePage/config'
import { KontaktPage } from './globals/KontaktPage/config'
import { Preisstaffel } from './globals/Preisstaffel/config'
import { UeberUnsPage } from './globals/UeberUnsPage/config'
import { ArchitekturPage } from './globals/ArchitekturPage/config'
import { Website } from './globals/Website/config'
import { DatenschutzPage, ImpressumPage } from './globals/Rechtstexte/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // Inhalte werden je Sprache gepflegt. Leere Felder zeigen den deutschen Text.
  // Die Sprach-Codes müssen zu `src/i18n/config.ts` passen.
  localization: {
    locales: [
      { label: 'Deutsch', code: 'de' },
      { label: 'English', code: 'en' },
      { label: 'Crnogorski', code: 'me' },
      { label: 'Türkçe', code: 'tr' },
    ],
    defaultLocale: 'de',
    fallback: true,
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      max: 3,
      idleTimeoutMillis: 0,
      connectionTimeoutMillis: 10000,
    },
  }),
  collections: [Pages, Posts, Media, Categories, Users, ContactSubmissions, FormConfigs, LandingPages],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [
    Website,
    Header,
    Footer,
    Homepage,
    Preisstaffel,
    WohnungenPage,
    PreisePage,
    InvestmentPage,
    LagePage,
    KontaktPage,
    UeberUnsPage,
    ArchitekturPage,
    ImpressumPage,
    DatenschutzPage,
  ],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})

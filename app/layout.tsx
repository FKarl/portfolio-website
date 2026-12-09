import "./globals.css"
import type { Metadata } from "next"
import { Instrument_Sans, IBM_Plex_Mono } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { I18nProvider } from "@/lib/i18n-context"
import { PublicationsProvider } from "@/lib/publications-context"
import { LensProvider } from "@/lib/lens-context"
import { LINKS } from "@/lib/i18n"
import snapshot from "@/lib/dblp-snapshot.json"
import {
  type SparqlBinding,
  parseDblpSparql,
  buildPublicationList,
  getTopicLabel,
} from "@/lib/research-lenses"

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://www.fkarl.de"),
  title: {
    default: "Fabian Karl | NLP Researcher at TU Munich",
    template: "%s | Fabian Karl",
  },
  description:
    "PhD researcher at TU Munich making language models work in expert domains where data is scarce: synthetic data, retrieval, text classification, and evaluation.",
  keywords: [
    "Fabian Karl",
    "NLP",
    "Natural Language Processing",
    "Synthetic Data",
    "Domain Adaptation",
    "Information Retrieval",
    "Text Classification",
    "Medical NLP",
    "LLM Evaluation",
    "PhD Researcher",
    "TU Munich",
    "TUM",
    "sebis",
    "AIdapt",
    "Software Campus",
  ],
  authors: [{ name: "Fabian Karl", url: "https://www.fkarl.de" }],
  creator: "Fabian Karl",
  openGraph: {
    type: "profile",
    firstName: "Fabian",
    lastName: "Karl",
    locale: "en_US",
    alternateLocale: ["de_DE"],
    url: "https://www.fkarl.de",
    title: "Fabian Karl | NLP Researcher at TU Munich",
    description:
      "PhD researcher at TU Munich making language models work in expert domains where data is scarce: synthetic data, retrieval, text classification, and evaluation.",
    siteName: "Fabian Karl",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Fabian Karl, NLP researcher at TU Munich",
      },
    ],
  },
  alternates: {
    canonical: "https://www.fkarl.de",
    types: {
      "text/plain": [
        { url: "/llms.txt", title: "LLM summary (llms.txt)" },
        { url: "/llms-full.txt", title: "Complete LLM dossier (llms-full.txt)" },
      ],
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "Fabian Karl | NLP Researcher at TU Munich",
    description:
      "PhD researcher at TU Munich making language models work in expert domains where data is scarce: synthetic data, retrieval, text classification, and evaluation.",
    creator: "@FabiKarl",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
}

function buildJsonLd() {
  const pubs = buildPublicationList(parseDblpSparql(snapshot.bindings as SparqlBinding[]))

  const scholarlyArticles = pubs.map(p => ({
    "@type": "ScholarlyArticle",
    "@id": `https://www.fkarl.de/#pub-${encodeURIComponent(p.key)}`,
    headline: p.title,
    name: p.title,
    author: p.authors.map(name =>
      /Fabian\s*Karl/i.test(name)
        ? { "@id": "https://www.fkarl.de/#person" }
        : { "@type": "Person", name }
    ),
    ...(p.year ? { datePublished: String(p.year) } : {}),
    ...(p.venue ? { isPartOf: { "@type": "PublicationVolume", name: p.venue } } : {}),
    ...(p.url && p.url !== "#" ? { url: p.url, sameAs: p.url } : {}),
    about: p.topics.map(tid => getTopicLabel(tid, "en")),
  }))

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.fkarl.de/#website",
        url: "https://www.fkarl.de",
        name: "Fabian Karl — NLP Researcher at TU Munich",
        inLanguage: ["en", "de"],
        publisher: { "@id": "https://www.fkarl.de/#person" },
      },
      {
        "@type": "ProfilePage",
        "@id": "https://www.fkarl.de/#profilepage",
        url: "https://www.fkarl.de",
        name: "Fabian Karl | NLP Researcher at TU Munich",
        inLanguage: ["en", "de"],
        dateModified: snapshot.fetchedAt,
        isPartOf: { "@id": "https://www.fkarl.de/#website" },
        mainEntity: { "@id": "https://www.fkarl.de/#person" },
      },
      {
        "@type": "Person",
        "@id": "https://www.fkarl.de/#person",
        name: "Fabian Karl",
        givenName: "Fabian",
        familyName: "Karl",
        url: "https://www.fkarl.de",
        image: "https://www.fkarl.de/assets/hero/portrait.jpg",
        email: `mailto:${LINKS.email}`,
        jobTitle: "PhD Researcher in Natural Language Processing",
        description:
          "PhD researcher at TU Munich making language models work in expert domains where data is scarce: synthetic data, retrieval, text classification, and evaluation.",
        worksFor: {
          "@type": "CollegeOrUniversity",
          name: "Technical University of Munich (TUM)",
          url: "https://www.tum.de",
          department: {
            "@type": "Organization",
            name: "Chair of Software Engineering for Business Information Systems (sebis)",
            url: "https://www.cs.cit.tum.de/sebis/",
          },
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Ulm University",
          url: "https://www.uni-ulm.de",
        },
        homeLocation: { "@type": "Place", name: "Munich, Germany" },
        knowsLanguage: ["en", "de"],
        knowsAbout: [
          "Natural language processing",
          "Synthetic data generation",
          "Domain adaptation of large language models",
          "Information retrieval",
          "Retrieval-augmented generation",
          "Hierarchical text classification",
          "Short-text classification",
          "Evaluation of language models",
          "Medical NLP",
        ],
        identifier: {
          "@type": "PropertyValue",
          propertyID: "ORCID",
          value: "0009-0008-0079-5604",
        },
        sameAs: [
          LINKS.orcid,
          LINKS.scholar,
          "https://dblp.org/pid/239/6427-1.html",
          "https://www.cs.cit.tum.de/sebis/team/fabian-karl/",
          LINKS.github,
          LINKS.linkedin,
          LINKS.x,
        ],
      },
      {
        "@type": "ResearchProject",
        "@id": "https://www.fkarl.de/#aidapt",
        name: "AIdapt: Adapting AI Models to Specialized Domains via Grounded Synthetic Data Generation",
        alternateName: "AIdapt",
        url: LINKS.aidapt,
        description:
          "Software Campus Leadership Accelerator project led by Fabian Karl with DATEV eG and funding from BMFTR (March 2027 to February 2029). Builds an automated pipeline for grounded synthetic data generation and validation in specialized domains.",
        member: { "@id": "https://www.fkarl.de/#person" },
        funder: {
          "@type": "GovernmentOrganization",
          name: "Federal Ministry of Research, Technology and Space (BMFTR)",
        },
        sponsor: {
          "@type": "Organization",
          name: "DATEV eG",
        },
        foundingDate: "2027-03",
        dissolutionDate: "2029-02",
      },
      ...scholarlyArticles,
    ],
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = buildJsonLd()

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${instrumentSans.variable} ${ibmPlexMono.variable}`}
        style={{ fontFamily: "var(--font-sans), system-ui, -apple-system, sans-serif" }}
      >
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
          <I18nProvider>
            <PublicationsProvider>
              <LensProvider>{children}</LensProvider>
            </PublicationsProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

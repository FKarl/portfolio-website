export type TopicId = "synthetic" | "retrieval" | "llms" | "classification"
export type LensId = "all" | TopicId

export interface LensTopicMeta {
  id: LensId
  en: string
  de: string
}

export const LENS_TOPICS: LensTopicMeta[] = [
  { id: "all", en: "All", de: "Alle" },
  { id: "synthetic", en: "Synthetic Data", de: "Synthetische Daten" },
  { id: "retrieval", en: "Retrieval", de: "Retrieval" },
  { id: "llms", en: "LLMs", de: "LLMs" },
  { id: "classification", en: "Text Classification", de: "Textklassifikation" },
]

export const AIDAPT_TOPICS: TopicId[] = ["synthetic", "retrieval", "llms"]

export const RESEARCH_THEME_TOPICS: TopicId[][] = [
  ["synthetic", "llms"],
  ["retrieval"],
  ["llms", "classification", "synthetic"],
]

export interface Pub {
  key: string
  title: string
  authors: string[]
  venue: string
  venueShort: string
  year: number | null
  type: "conference" | "journal" | "workshop" | "preprint" | "thesis" | "article"
  url: string
  dblpKey?: string
  topics: TopicId[]
  bibtex: string
}

export type SparqlBinding = Record<string, { value: string } | undefined>

// Preprints whose published version has a slightly shifted title, so pure
// exact-title matching would otherwise show both entries.
const SUPERSEDED_PREPRINTS = new Set<string>([
  "journals/corr/abs-2412-08528", // published at ICNLSP 2025
  "journals/corr/abs-2211-16878", // published at CD-MAKE 2023
])

interface VenueOverride {
  venue?: string
  venueShort?: string
  type?: Pub["type"]
  url?: string
}

// Targeted metadata refinements for DBLP records that lack workshop tags or
// lag behind ACL Anthology / workshop proceedings.
const VENUE_OVERRIDES: Record<string, VenueOverride> = {
  "journals/corr/abs-2603-13962": {
    venue: "arXiv preprint (ArchEHR-QA 2026 Shared Task)",
    venueShort: "arXiv '26",
  },
  "journals/irrj/KarlS26": {
    venue: "Information Retrieval Research Journal (IRRJ)",
    venueShort: "IRRJ '26",
    type: "journal",
  },
  "conf/emnlp/KarlS25": {
    venue: "EMNLP 2025 (Main Conference)",
    venueShort: "EMNLP '25",
    type: "conference",
  },
  "conf/icnlsp/DieraG0S25": {
    venue: "ICNLSP 2025 (ACL Anthology)",
    venueShort: "ICNLSP '25",
    type: "conference",
  },
  "conf/scolia/KarlS25": {
    venue: "SCOLIA Workshop @ ECIR 2025 (CEUR-WS Vol. 4022)",
    venueShort: "SCOLIA@ECIR '25",
    type: "workshop",
  },
  "conf/cdmake/KarlS23": {
    venue: "CD-MAKE 2023 (Springer LNCS)",
    venueShort: "CD-MAKE '23",
    type: "conference",
  },
  "journals/corr/abs-2311-09707": {
    venue: "GenBench Workshop @ EMNLP 2023",
    venueShort: "GenBench@EMNLP '23",
    type: "workshop",
    url: "https://doi.org/10.18653/v1/2023.genbench-1.2",
  },
}

// Tier 1: automatic multi-label stem/phrase rules on title + venue so any
// newly indexed DBLP paper classifies cleanly with zero manual upkeep.
const TOPIC_RULES: Record<TopicId, { title: RegExp; venue: RegExp }> = {
  synthetic: {
    title: /synthetic|aidapt|grounded.*data|continual learning|bottleneck|domain.*adapt|\behr\b|clinical|medical|\btax\b|specialized/i,
    venue: /\b(archehr|icnlsp)\b/i,
  },
  retrieval: {
    title: /retrieval|ranking|\brag\b|crawldoc|bibliographic|codesearch|search\b|grounded.*qa|question answering/i,
    venue: /\b(irrj|ecir|scolia|sigir|information retrieval|archehr)\b/i,
  },
  llms: {
    title: /language model|\bllm|encoder-only|small language|transformer|ehr qa|distillation|quantization|pruning|inferenc|\bcode|prompt/i,
    venue: /\b(emnlp|acl|naacl|icnlsp|genbench)\b/i,
  },
  classification: {
    title: /classif|hierarchical|short[- ]text|\bhydra\b|topic model|manifesto|graph-mlp/i,
    venue: /\b(cd-make)\b/i,
  },
}

// Tier 2: optional precision overrides by dblpKey (unlisted papers use Tier 1).
const TOPIC_OVERRIDES: Record<string, TopicId[]> = {
  "conf/emnlp/KarlS25": ["classification", "llms"],
  "conf/icnlsp/DieraG0S25": ["synthetic", "llms", "classification"],
  "journals/corr/abs-2603-13962": ["synthetic", "retrieval", "llms", "classification"],
}

export function classifyTextTopics(title: string, venueOrMeta = "", dblpKey?: string): TopicId[] {
  if (dblpKey && TOPIC_OVERRIDES[dblpKey]) return TOPIC_OVERRIDES[dblpKey]
  const matched: TopicId[] = []
  for (const topicId of Object.keys(TOPIC_RULES) as TopicId[]) {
    const rule = TOPIC_RULES[topicId]
    if (rule.title.test(title) || rule.venue.test(venueOrMeta)) {
      matched.push(topicId)
    }
  }
  return matched
}

export function makeShortVenue(venue: string, year: number | null): string {
  const yr = year ? ` '${String(year).slice(-2)}` : ""
  const clean = venue === "CoRR" ? "arXiv" : venue.trim()
  if (!clean) return year ? String(year) : ""
  if (/IEEE Trans\. Knowl\. Data Eng\./i.test(clean)) return `IEEE TKDE${yr}`
  if (clean.length <= 16) return `${clean}${yr}`
  const acronym = clean.match(/\(([A-Z0-9@-]{2,14})\)/)?.[1]
  if (acronym) return `${acronym}${yr}`
  return `${clean.slice(0, 14).trim()}…${yr}`
}

function makeCiteKey(pub: Pick<Pub, "authors" | "year" | "title">): string {
  const firstAuthor = (pub.authors[0] || "karl").split(/\s+/).pop() || "karl"
  const surname = firstAuthor.toLowerCase().replace(/[^a-z0-9]/g, "")
  const yr = pub.year ?? "nd"
  const stop = new Set(["a", "an", "the", "for", "on", "of", "in", "to", "how", "are", "at", "with", "via"])
  const firstWord =
    pub.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .find(w => w.length > 2 && !stop.has(w)) || "paper"
  return `${surname}${yr}${firstWord}`
}

function formatBibAuthors(authors: string[]): string {
  return authors
    .map(name => {
      const parts = name.trim().split(/\s+/)
      if (parts.length < 2) return name.trim()
      const last = parts.pop()
      return `${last}, ${parts.join(" ")}`
    })
    .join(" and ")
}

export function generateBibtex(pub: Omit<Pub, "bibtex">): string {
  const key = makeCiteKey(pub)
  const isProc = pub.type === "conference" || pub.type === "workshop"
  const entryType = isProc ? "inproceedings" : pub.type === "thesis" ? "mastersthesis" : "article"
  const venueField = isProc ? "booktitle" : "journal"
  const doiMatch = pub.url.match(/doi\.org\/(.+)$/i)
  const lines = [
    `@${entryType}{${key},`,
    `  title={${pub.title}},`,
    `  author={${formatBibAuthors(pub.authors)}},`,
    pub.venue ? `  ${venueField}={${pub.venue}},` : null,
    pub.year ? `  year={${pub.year}},` : null,
    doiMatch ? `  doi={${doiMatch[1]}},` : pub.url && pub.url !== "#" ? `  url={${pub.url}},` : null,
    `}`,
  ].filter(Boolean) as string[]
  // Remove trailing comma on last field before closing brace
  if (lines.length >= 2) {
    lines[lines.length - 2] = lines[lines.length - 2].replace(/,$/, "")
  }
  return lines.join("\n")
}

// Manually curated entries if a paper is not yet indexed on DBLP.
const MANUAL: Omit<Pub, "topics" | "bibtex">[] = []

export function parseDblpSparql(bindings: SparqlBinding[]): Pub[] {
  return bindings.map(b => {
    const val = (k: string) => b[k]?.value?.trim() ?? ""
    const dblpKey = val("pub").replace(/^https?:\/\/dblp\.org\/rec\//, "") || undefined
    const title = val("title").replace(/\.$/, "")
    const rawVenue = val("venue")
    const bibType = val("type").split("#").pop()?.toLowerCase() ?? ""
    const authors = val("authors")
      .split("|")
      .filter(Boolean)
      .map(a => {
        const i = a.indexOf(":")
        return {
          ord: parseInt(a.slice(0, i), 10) || 0,
          name: a.slice(i + 1).replace(/\s+\d+$/, ""),
        }
      })
      .sort((x, y) => x.ord - y.ord)
      .map(a => a.name)

    let type: Pub["type"] = "article"
    if (rawVenue === "CoRR") type = "preprint"
    else if (bibType === "inproceedings") type = /@|workshop/i.test(rawVenue) ? "workshop" : "conference"
    else if (bibType === "article") type = "journal"
    else if (bibType === "phdthesis" || bibType === "mastersthesis") type = "thesis"

    const year = parseInt(val("year"), 10) || null
    const override = dblpKey ? VENUE_OVERRIDES[dblpKey] : undefined
    const venue = override?.venue ?? (rawVenue === "CoRR" ? "arXiv" : rawVenue)
    const finalType = override?.type ?? type
    const url = override?.url ?? (val("ee") || "#")
    const venueShort = override?.venueShort ?? makeShortVenue(rawVenue, year)

    const inferred = classifyTextTopics(title, `${venue} ${rawVenue}`, dblpKey)
    const topics: TopicId[] = inferred.length ? inferred : ["llms"]

    const base: Omit<Pub, "bibtex"> = {
      key: dblpKey || title,
      title,
      authors,
      venue,
      venueShort,
      year,
      type: finalType,
      url,
      dblpKey,
      topics,
    }
    return { ...base, bibtex: generateBibtex(base) }
  })
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")
const byYearDesc = (a: Pub, b: Pub) =>
  (b.year ?? 0) - (a.year ?? 0) ||
  Number(a.type === "preprint") - Number(b.type === "preprint") ||
  a.title.localeCompare(b.title)

export function buildPublicationList(all: Pub[]): Pub[] {
  // Drop exact-title preprints when a published version exists, plus curated
  // superseded preprints whose published title shifted slightly.
  const published = new Set(all.filter(p => p.type !== "preprint").map(p => norm(p.title)))
  const list = all.filter(p => {
    if (p.dblpKey && SUPERSEDED_PREPRINTS.has(p.dblpKey)) return false
    if (p.type === "preprint" && published.has(norm(p.title))) return false
    return true
  })

  const seen = new Set(list.map(p => norm(p.title)))
  for (const m of MANUAL) {
    if (!seen.has(norm(m.title))) {
      const topics = classifyTextTopics(m.title, m.venue, m.dblpKey)
      const base: Omit<Pub, "bibtex"> = { ...m, topics: topics.length ? topics : ["llms"] }
      list.push({ ...base, bibtex: generateBibtex(base) })
    }
  }
  return list.sort(byYearDesc)
}

export function getTopicLabel(id: LensId, lang: "en" | "de"): string {
  const found = LENS_TOPICS.find(t => t.id === id)
  return found ? found[lang] : id
}

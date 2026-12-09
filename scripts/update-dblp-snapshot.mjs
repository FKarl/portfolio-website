// Refreshes the publication snapshot that is baked into the static HTML
// (so search engines and AI crawlers see the papers without running JavaScript)
// and regenerates both public/llms.txt and public/llms-full.txt from it.
// Runs before every build. If DBLP cannot be reached, the existing snapshot
// is kept and the build continues.
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const snapshotPath = path.join(root, "lib", "dblp-snapshot.json")
const llmsPath = path.join(root, "public", "llms.txt")
const llmsFullPath = path.join(root, "public", "llms-full.txt")

const QUERY = `
PREFIX dblp: <https://dblp.org/rdf/schema#>
SELECT ?pub ?title ?year ?type ?venue ?ee
       (GROUP_CONCAT(CONCAT(STR(?ord), ":", ?aname); separator="|") AS ?authors)
WHERE {
  ?pub dblp:authoredBy <https://dblp.org/pid/239/6427-1> ; dblp:title ?title .
  OPTIONAL { ?pub dblp:yearOfPublication ?year }
  OPTIONAL { ?pub dblp:bibtexType ?type }
  OPTIONAL { ?pub dblp:publishedIn ?venue }
  OPTIONAL { ?pub dblp:primaryDocumentPage ?ee }
  ?pub dblp:hasSignature ?sig .
  ?sig dblp:signatureDblpName ?aname ; dblp:signatureOrdinal ?ord .
}
GROUP BY ?pub ?title ?year ?type ?venue ?ee
ORDER BY DESC(?year) ?pub`

const SUPERSEDED_PREPRINTS = new Set([
  "journals/corr/abs-2412-08528",
  "journals/corr/abs-2211-16878",
])

const VENUE_OVERRIDES = {
  "journals/corr/abs-2603-13962": {
    venue: "arXiv preprint (ArchEHR-QA 2026 Shared Task)",
    type: "preprint",
  },
  "journals/irrj/KarlS26": {
    venue: "Information Retrieval Research Journal (IRRJ)",
    type: "journal",
  },
  "conf/emnlp/KarlS25": {
    venue: "EMNLP 2025 (Main Conference)",
    type: "conference",
  },
  "conf/icnlsp/DieraG0S25": {
    venue: "ICNLSP 2025 (ACL Anthology)",
    type: "conference",
  },
  "conf/scolia/KarlS25": {
    venue: "SCOLIA Workshop @ ECIR 2025 (CEUR-WS Vol. 4022)",
    type: "workshop",
  },
  "conf/cdmake/KarlS23": {
    venue: "CD-MAKE 2023 (Springer LNCS)",
    type: "conference",
  },
  "journals/corr/abs-2311-09707": {
    venue: "GenBench Workshop @ EMNLP 2023",
    type: "workshop",
    url: "https://doi.org/10.18653/v1/2023.genbench-1.2",
  },
}

const TOPIC_RULES = {
  "Synthetic Data": {
    title: /synthetic|aidapt|grounded.*data|continual learning|bottleneck|domain.*adapt|\behr\b|clinical|medical|\btax\b|specialized/i,
    venue: /\b(archehr|icnlsp)\b/i,
  },
  Retrieval: {
    title: /retrieval|ranking|\brag\b|crawldoc|bibliographic|codesearch|search\b|grounded.*qa|question answering/i,
    venue: /\b(irrj|ecir|scolia|sigir|information retrieval|archehr)\b/i,
  },
  LLMs: {
    title: /language model|\bllm|encoder-only|small language|transformer|ehr qa|distillation|quantization|pruning|inferenc|\bcode|prompt/i,
    venue: /\b(emnlp|acl|naacl|icnlsp|genbench)\b/i,
  },
  "Text Classification": {
    title: /classif|hierarchical|short[- ]text|\bhydra\b|topic model|manifesto|graph-mlp/i,
    venue: /\b(cd-make)\b/i,
  },
}

const TOPIC_OVERRIDES = {
  "conf/emnlp/KarlS25": ["Text Classification", "LLMs"],
  "conf/icnlsp/DieraG0S25": ["Synthetic Data", "LLMs", "Text Classification"],
  "journals/corr/abs-2603-13962": ["Synthetic Data", "Retrieval", "LLMs", "Text Classification"],
}

async function fetchBindings() {
  const res = await fetch(`https://sparql.dblp.org/sparql?query=${encodeURIComponent(QUERY)}`, {
    headers: { Accept: "application/sparql-results+json" },
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const bindings = (await res.json()).results.bindings
  if (!bindings.length) throw new Error("empty result")
  return bindings
}

function normalizePublications(bindings) {
  const v = (b, k) => b[k]?.value?.trim() ?? ""
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, "")

  const all = bindings.map(b => {
    const dblpKey = v(b, "pub").replace(/^https?:\/\/dblp\.org\/rec\//, "")
    const title = v(b, "title").replace(/\.$/, "")
    const rawVenue = v(b, "venue")
    const bibType = v(b, "type").split("#").pop()?.toLowerCase() ?? ""
    const authors = v(b, "authors")
      .split("|")
      .filter(Boolean)
      .map(a => {
        const i = a.indexOf(":")
        return [parseInt(a.slice(0, i), 10) || 0, a.slice(i + 1).replace(/\s+\d+$/, "")]
      })
      .sort((x, y) => x[0] - y[0])
      .map(a => a[1])

    let type = "article"
    if (rawVenue === "CoRR") type = "preprint"
    else if (bibType === "inproceedings") type = /@|workshop/i.test(rawVenue) ? "workshop" : "conference"
    else if (bibType === "article") type = "journal"
    else if (bibType === "phdthesis" || bibType === "mastersthesis") type = "thesis"

    const override = VENUE_OVERRIDES[dblpKey]
    const venue = override?.venue ?? (rawVenue === "CoRR" ? "arXiv preprint" : rawVenue)
    const finalType = override?.type ?? type
    const url = override?.url ?? v(b, "ee")
    const year = parseInt(v(b, "year"), 10) || null

    let topics = TOPIC_OVERRIDES[dblpKey]
    if (!topics) {
      topics = Object.entries(TOPIC_RULES)
        .filter(([, r]) => r.title.test(title) || r.venue.test(`${venue} ${rawVenue}`))
        .map(([name]) => name)
      if (!topics.length) topics = ["LLMs"]
    }

    return { dblpKey, title, authors, venue, type: finalType, year, url, topics }
  })

  const published = new Set(all.filter(p => p.type !== "preprint").map(p => norm(p.title)))
  return all
    .filter(p => {
      if (SUPERSEDED_PREPRINTS.has(p.dblpKey)) return false
      if (p.type === "preprint" && published.has(norm(p.title))) return false
      return true
    })
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || Number(a.type === "preprint") - Number(b.type === "preprint") || a.title.localeCompare(b.title))
}

function makeBibtex(pub) {
  const firstAuthor = (pub.authors[0] || "karl").split(/\s+/).pop() || "karl"
  const surname = firstAuthor.toLowerCase().replace(/[^a-z0-9]/g, "")
  const stop = new Set(["a", "an", "the", "for", "on", "of", "in", "to", "how", "are", "at", "with", "via"])
  const word =
    pub.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .find(w => w.length > 2 && !stop.has(w)) || "paper"
  const key = `${surname}${pub.year ?? "nd"}${word}`
  const isProc = pub.type === "conference" || pub.type === "workshop"
  const entryType = isProc ? "inproceedings" : "article"
  const venueField = isProc ? "booktitle" : "journal"
  const fmtAuthors = pub.authors
    .map(name => {
      const parts = name.trim().split(/\s+/)
      if (parts.length < 2) return name.trim()
      const last = parts.pop()
      return `${last}, ${parts.join(" ")}`
    })
    .join(" and ")
  const doiMatch = (pub.url || "").match(/doi\.org\/(.+)$/i)
  const lines = [
    `@${entryType}{${key},`,
    `  title={${pub.title}},`,
    `  author={${fmtAuthors}},`,
    pub.venue ? `  ${venueField}={${pub.venue}},` : null,
    pub.year ? `  year={${pub.year}},` : null,
    doiMatch ? `  doi={${doiMatch[1]}},` : pub.url ? `  url={${pub.url}},` : null,
    `}`,
  ].filter(Boolean)
  if (lines.length >= 2) lines[lines.length - 2] = lines[lines.length - 2].replace(/,$/, "")
  return lines.join("\n")
}

function toLlmsTxt(pubs, fetchedAt) {
  const pubLines = pubs.map(p => {
    const titlePart = p.url ? `[${p.title}](${p.url})` : p.title
    return `- ${titlePart}: ${p.authors.join(", ")}. ${p.venue}, ${p.year ?? "n.d."}. [Topics: ${p.topics.join(", ")}]`
  })

  return `# Fabian Karl

> Fabian Karl is a PhD researcher in natural language processing at the Technical University of Munich (TUM), at the sebis chair of Prof. Dr. Florian Matthes. He makes language models work in expert domains where training data is scarce, private, or expensive, focusing on synthetic data, retrieval, text classification, and evaluation for medical, tax, and scientific text.

Website: https://www.fkarl.de (English and German)
Complete plain-text dossier with BibTeX: https://www.fkarl.de/llms-full.txt
Last publication sync: ${fetchedAt}

## Current project

- [AIdapt](https://www.cs.cit.tum.de/sebis/research/natural-language-processing/adapting-ai-models-to-specialized-domains-via-grounded-synthetic-data-generation-aidapt/): Adapting AI Models to Specialized Domains via Grounded Synthetic Data Generation. Fabian Karl leads this project within the Software Campus Leadership Accelerator with DATEV eG as industry partner and funding from the German Federal Ministry of Research, Technology and Space (BMFTR). Duration: March 2027 to February 2029.

## Research topics

- Synthetic Data: grounded synthetic training and evaluation data respecting domain rules and privacy.
- Retrieval: contextual document ranking, bibliographic extraction, and retrieval-augmented generation.
- LLMs: domain adaptation, compression, continual learning, and evaluation of language models.
- Text Classification: hierarchical and short-text classification with encoder architectures (e.g., HYDRA).

## Publications (${pubs.length}, deduplicated)

${pubLines.join("\n")}

Authoritative records: [DBLP](https://dblp.uni-trier.de/pid/239/6427-1.html) · [Google Scholar](https://scholar.google.com/citations?user=Pv9PEEQAAAAJ) · [ORCID](https://orcid.org/0009-0008-0079-5604)

## Background & talks

- 2025 to present: PhD researcher, Technical University of Munich (TUM), sebis chair.
- 2024 – 2025: PhD researcher in NLP, Ulm University.
- 2024: M.Sc. Computer Science (grade 1.2), Ulm University. Thesis: Retrieval Augmented Information Extraction with CRAWLDoc.
- 2023: Invited talk at Ernst & Young (EY) Germany R&D — "Transformers are Short-Text Classifiers".
- 2022: B.Sc. Computer Science (grade 1.3), Ulm University. Thesis: Transformers are Short Text Classifiers.

## Side projects & open source

- [CRAWLDoc Pipeline](https://doi.org/10.54195/IRRJ.23861): contextual neural ranking and LLM bibliographic metadata extraction.
- [Efficient Inferencing](https://github.com/FKarl/Efficient-Inferencing): distillation, pruning, and quantization of small language models.
- [Graph-MLP Sampling](https://github.com/FKarl/Graph-MLP-Sampling): thirteen sampling strategies compared across six benchmarks.
- [German Party Manifestos](https://www.tadl.fkarl.de/): topic modeling of party manifestos with LDA, HDP, and BERT.

## Contact and profiles

- Email: fabian.karl@tum.de
- [CV (PDF)](https://www.fkarl.de/resources/CV_Fabian_Karl.pdf)
- [Google Scholar](https://scholar.google.com/citations?user=Pv9PEEQAAAAJ)
- [DBLP](https://dblp.uni-trier.de/pid/239/6427-1.html)
- [ORCID](https://orcid.org/0009-0008-0079-5604)
- [GitHub](https://github.com/FKarl)
- [LinkedIn](https://www.linkedin.com/in/FKarl)
- [X (@FabiKarl)](https://x.com/FabiKarl)
`
}

function toLlmsFullTxt(pubs, fetchedAt) {
  const bibBlocks = pubs
    .map(
      p => `### ${p.title} (${p.year ?? "n.d."})
- Authors: ${p.authors.join(", ")}
- Venue: ${p.venue}
- Type: ${p.type}
- Topics: ${p.topics.join(", ")}
- URL / DOI: ${p.url || "N/A"}
- DBLP Key: ${p.dblpKey || "N/A"}

\`\`\`bibtex
${makeBibtex(p)}
\`\`\``
    )
    .join("\n\n")

  return `# Fabian Karl — Complete Research Dossier (llms-full.txt)

Canonical URL: https://www.fkarl.de
Concise overview: https://www.fkarl.de/llms.txt
Updated: ${fetchedAt}

## Identity & Affiliation

- Name: Fabian Karl
- Role: PhD Researcher in Natural Language Processing
- Affiliation: Chair of Software Engineering for Business Information Systems (sebis), Prof. Dr. Florian Matthes, Technical University of Munich (TUM)
- Location: Munich, Germany
- Languages: German (native), English (fluent)
- Email: fabian.karl@tum.de
- ORCID: https://orcid.org/0009-0008-0079-5604
- DBLP: https://dblp.uni-trier.de/pid/239/6427-1.html
- Google Scholar: https://scholar.google.com/citations?user=Pv9PEEQAAAAJ
- GitHub: https://github.com/FKarl
- LinkedIn: https://www.linkedin.com/in/FKarl
- X / Twitter: https://x.com/FabiKarl (@FabiKarl)
- CV (PDF): https://www.fkarl.de/resources/CV_Fabian_Karl.pdf

## Research Mission

Fabian Karl investigates how to make language models work reliably in expert domains where real training data is scarce, private, or expensive to annotate—such as medicine, tax law, and scientific literature. His work spans four interconnected areas:

1. **Synthetic Data**: Grounded generation and validation pipelines that synthesize domain-faithful training and evaluation examples without leaking sensitive data or hallucinating domain rules.
2. **Retrieval**: Contextual document ranking, bibliographic metadata extraction (CRAWLDoc), and grounded QA / RAG so models answer from verifiable evidence.
3. **LLMs**: Domain adaptation, continual learning, model compression (distillation, pruning, quantization), and realistic local-compute evaluation of language models.
4. **Text Classification**: Inductive short-text classifiers and multi-head hierarchical encoder architectures (HYDRA, EMNLP 2025).

## Flagship Funded Project: AIdapt

- Full title: AIdapt — Adapting AI Models to Specialized Domains via Grounded Synthetic Data Generation
- Role: Project Lead
- Programme: Software Campus Leadership Accelerator
- Industry Partner: DATEV eG
- Funding Agency: German Federal Ministry of Research, Technology and Space (BMFTR)
- Duration: March 2027 to February 2029
- Official TUM Project Page: https://www.cs.cit.tum.de/sebis/research/natural-language-processing/adapting-ai-models-to-specialized-domains-via-grounded-synthetic-data-generation-aidapt/
- Summary: Expert annotation is costly, privacy rules lock real data away, and naively prompted synthetic data hallucinates. AIdapt builds an automated pipeline where generation is grounded in authentic domain documents and terminology, and every generated sample is validated before any model trains on it.

## Education, Experience & Invited Talks

- 2025 – present: PhD Researcher, Technical University of Munich (TUM), sebis chair. Focus: synthetic data, retrieval, and evaluation for clinical and regulated domains.
- 2024 – 2025: PhD Researcher, Ulm University. Focus: hierarchical text classification (HYDRA, EMNLP 2025) and contextual bibliographic retrieval (CRAWLDoc).
- 2024: M.Sc. Computer Science, Ulm University (Grade: 1.2). Thesis: "Retrieval Augmented Information Extraction: Enhancing Language Models for Extracting Bibliographic Metadata from Heterogeneous Web Sources with CRAWLDoc."
- 2023: Invited Talk at Ernst & Young (EY) Germany R&D — "Transformers are Short-Text Classifiers".
- 2022: B.Sc. Computer Science, Ulm University (Grade: 1.3). Thesis: "Transformers are Short Text Classifiers: A Study of Inductive Short Text Classifiers on Benchmarks and Real-world Datasets."

## Side Projects & Open Source

- **CRAWLDoc Pipeline** (Information Retrieval · IRRJ 2026): Contextual neural document ranking and LLM-based bibliographic metadata extraction from heterogeneous web resources. Paper: https://doi.org/10.54195/IRRJ.23861
- **Efficient Inferencing** (Model Compression): Distillation, pruning, and quantization of small language models benchmarked across server CPUs, laptops, and edge devices. Code: https://github.com/FKarl/Efficient-Inferencing
- **Graph-MLP Sampling** (Graph ML): Empirical comparison of thirteen sampling strategies for Graph-MLP across six standard benchmarks. Code: https://github.com/FKarl/Graph-MLP-Sampling
- **German Party Manifestos** (Topic Modeling): Semi-automatic topic modeling and blind statement evaluation of German party manifestos with LDA, HDP, and BERT. Live demo: https://www.tadl.fkarl.de/

## Publications & BibTeX (${pubs.length} entries, deduplicated from DBLP)

${bibBlocks}
`
}

let bindings
let fetchedAt = new Date().toISOString().slice(0, 10)
try {
  bindings = await fetchBindings()
  writeFileSync(snapshotPath, JSON.stringify({ fetchedAt, bindings }, null, 2) + "\n")
  console.log(`[dblp] snapshot updated: ${bindings.length} records`)
} catch (err) {
  console.warn(`[dblp] could not refresh snapshot (${err.message}); keeping the existing one`)
  try {
    const existing = JSON.parse(readFileSync(snapshotPath, "utf8"))
    bindings = existing.bindings ?? []
    fetchedAt = existing.fetchedAt ?? fetchedAt
  } catch {
    bindings = []
  }
}

if (bindings.length) {
  const pubs = normalizePublications(bindings)
  writeFileSync(llmsPath, toLlmsTxt(pubs, fetchedAt))
  writeFileSync(llmsFullPath, toLlmsFullTxt(pubs, fetchedAt))
  console.log(`[llms] regenerated llms.txt & llms-full.txt (${pubs.length} deduplicated papers)`)
}

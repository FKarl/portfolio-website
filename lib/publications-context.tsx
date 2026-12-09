"use client"

import * as React from "react"
import snapshot from "@/lib/dblp-snapshot.json"
import {
  type Pub,
  type SparqlBinding,
  parseDblpSparql,
  buildPublicationList,
} from "@/lib/research-lenses"

const DBLP_PID = "https://dblp.org/pid/239/6427-1"
const SPARQL_ENDPOINT = "https://sparql.dblp.org/sparql"
const SPARQL_QUERY = `
PREFIX dblp: <https://dblp.org/rdf/schema#>
SELECT ?pub ?title ?year ?type ?venue ?ee
       (GROUP_CONCAT(CONCAT(STR(?ord), ":", ?aname); separator="|") AS ?authors)
WHERE {
  ?pub dblp:authoredBy <${DBLP_PID}> ; dblp:title ?title .
  OPTIONAL { ?pub dblp:yearOfPublication ?year }
  OPTIONAL { ?pub dblp:bibtexType ?type }
  OPTIONAL { ?pub dblp:publishedIn ?venue }
  OPTIONAL { ?pub dblp:primaryDocumentPage ?ee }
  ?pub dblp:hasSignature ?sig .
  ?sig dblp:signatureDblpName ?aname ; dblp:signatureOrdinal ?ord .
}
GROUP BY ?pub ?title ?year ?type ?venue ?ee`

// Baked in at build time by scripts/update-dblp-snapshot.mjs so search engines,
// AI crawlers, and offline visitors immediately see the complete list in HTML.
export const SNAPSHOT_PUBS: Pub[] = buildPublicationList(
  parseDblpSparql(snapshot.bindings as SparqlBinding[])
)

async function loadLivePubs(): Promise<Pub[] | null> {
  try {
    const res = await fetch(
      `${SPARQL_ENDPOINT}?query=${encodeURIComponent(SPARQL_QUERY)}`,
      { headers: { Accept: "application/sparql-results+json" } }
    )
    if (!res.ok) throw new Error(`${res.status}`)
    const bindings = (await res.json())?.results?.bindings as SparqlBinding[] | undefined
    if (!bindings?.length) throw new Error("empty")
    return buildPublicationList(parseDblpSparql(bindings))
  } catch {
    return null
  }
}

interface PublicationsContextValue {
  pubs: Pub[]
  source: "loading" | "dblp" | "fallback"
}

const PublicationsContext = React.createContext<PublicationsContextValue>({
  pubs: SNAPSHOT_PUBS,
  source: "loading",
})

export function PublicationsProvider({ children }: { children: React.ReactNode }) {
  const [pubs, setPubs] = React.useState<Pub[]>(SNAPSHOT_PUBS)
  const [source, setSource] = React.useState<"loading" | "dblp" | "fallback">("loading")

  React.useEffect(() => {
    let active = true
    loadLivePubs().then(live => {
      if (!active) return
      if (live) {
        setPubs(live)
        setSource("dblp")
      } else {
        setSource("fallback")
      }
    })
    return () => {
      active = false
    }
  }, [])

  const value = React.useMemo(() => ({ pubs, source }), [pubs, source])
  return <PublicationsContext.Provider value={value}>{children}</PublicationsContext.Provider>
}

export function usePublications() {
  return React.useContext(PublicationsContext)
}

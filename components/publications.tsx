"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { useI18n } from "@/lib/i18n-context"
import { LINKS } from "@/lib/i18n"
import { useLens } from "@/lib/lens-context"
import { usePublications } from "@/lib/publications-context"
import { getTopicLabel, type Pub, type TopicId } from "@/lib/research-lenses"

const PUB_LIMIT = 5
const FILTER_ORDER = ["all", "conference", "journal", "workshop", "preprint", "thesis"]

export function Publications() {
  const { t, lang } = useI18n()
  const { lens, isAll, matches } = useLens()
  const { pubs, source } = usePublications()
  const p = t.publications

  const [filter, setFilter] = React.useState("all")
  const [expanded, setExpanded] = React.useState(false)
  const [openBibKey, setOpenBibKey] = React.useState<string | null>(null)
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null)

  const filtered = filter === "all" ? pubs : pubs.filter(x => x.type === filter)
  const availableFilters = FILTER_ORDER.filter(k => k === "all" || pubs.some(x => x.type === k))
  const matchCount = isAll ? filtered.length : filtered.filter(x => matches(x.topics)).length

  // Every publication stays in the static HTML (for search engines and LLMs).
  // When a topic lens is active, matching papers past the 5-paper fold
  // automatically surface so the full substory is immediately visible.
  const entries = filtered.map((pub, i) => {
    const isMatch = matches(pub.topics)
    const hidden = !expanded && i >= PUB_LIMIT && (isAll || !isMatch)
    return { pub, isMatch, hidden }
  })

  const hiddenCount = entries.filter(e => e.hidden).length
  const shownCount = entries.length - hiddenCount

  const groups: Array<{
    year: number | null
    items: Array<{ pub: Pub; isMatch: boolean; hidden: boolean }>
  }> = []
  entries.forEach(item => {
    const last = groups[groups.length - 1]
    if (last && last.year === item.pub.year) last.items.push(item)
    else groups.push({ year: item.pub.year, items: [item] })
  })

  const handleCopyBibtex = (pub: Pub) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(pub.bibtex).catch(() => {})
    }
    setCopiedKey(pub.key)
    window.setTimeout(() => {
      setCopiedKey(curr => (curr === pub.key ? null : curr))
    }, 1800)
  }

  const dblpLink = <a href={LINKS.dblp} target="_blank" rel="noopener">DBLP</a>

  return (
    <section id="publications" className="wrap section pubs">
      <div className="pubs-head">
        <div>
          <h2 className="h2">
            {p.title}{" "}
            <span
              className="pub-count"
              aria-label={p.total.replace("{total}", String(pubs.length))}
            >
              {isAll ? filtered.length : `${matchCount}/${filtered.length}`}
            </span>
          </h2>
          <p className="pubs-status" aria-live="polite">
            <span className={`dot${source === "fallback" ? " off" : ""}`} aria-hidden="true" />
            {source !== "fallback" && <span>{p.subtitleA} {dblpLink}{p.subtitleB}</span>}
            {source === "fallback" && <span>{p.sourceFallback} {dblpLink}.</span>}
          </p>
        </div>
        {availableFilters.length > 2 && (
          <div className="filters">
            {availableFilters.map(k => (
              <button
                key={k}
                type="button"
                className="filter"
                aria-pressed={filter === k}
                onClick={() => { setFilter(k); setExpanded(false) }}
              >
                {p.filters[k] ?? k}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pub-list">
        {filtered.length === 0 && <p className="muted">{p.empty}</p>}
        {groups.map(g => {
          const allHidden = g.items.every(it => it.hidden)
          const groupHasMatch = isAll || g.items.some(it => it.isMatch)
          return (
            <div className="year-group" key={g.year ?? "undated"} hidden={allHidden}>
              <h3 className={`year focusable${groupHasMatch ? "" : " is-soft"}`}>
                {g.year ?? p.undated}
              </h3>
              <ul className="year-pubs">
                {g.items.map(({ pub, isMatch, hidden }) => {
                  const isOpen = openBibKey === pub.key
                  return (
                    <li
                      className={`pub focusable${!isAll && isMatch ? " is-match-row" : ""}${isMatch ? "" : " is-soft"}`}
                      key={pub.key}
                      hidden={hidden}
                    >
                      <div className="pub-main">
                        <h4>{pub.title}</h4>
                        <p className="pub-authors">{fmtAuthors(pub.authors)}</p>
                        {pub.venue && <p className="pub-venue">{pub.venue}</p>}
                        {!isAll && (
                          <div className="topic-chips">
                            {pub.topics.map(tid => (
                              <span
                                key={tid}
                                className={`topic-chip${tid === (lens as TopicId) ? " is-lit" : ""}`}
                              >
                                {getTopicLabel(tid, lang)}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="pub-links">
                          {pub.url !== "#" && (
                            <a href={pub.url} target="_blank" rel="noopener">{p.paper}</a>
                          )}
                          <button
                            type="button"
                            className="pub-link-btn"
                            aria-expanded={isOpen}
                            onClick={() => setOpenBibKey(isOpen ? null : pub.key)}
                          >
                            {isOpen ? p.hideBibtex : p.bibtex}
                          </button>
                          {pub.dblpKey && (
                            <a
                              href={`https://dblp.org/rec/${pub.dblpKey}.html?view=bibtex`}
                              target="_blank"
                              rel="noopener"
                            >
                              {p.dblpRecord}
                            </a>
                          )}
                        </div>
                        {isOpen && (
                          <div className="bibtex-box">
                            <button
                              type="button"
                              className="bibtex-copy"
                              onClick={() => handleCopyBibtex(pub)}
                            >
                              {copiedKey === pub.key ? p.copiedBibtex : p.copyBibtex}
                            </button>
                            <pre>{pub.bibtex}</pre>
                          </div>
                        )}
                      </div>
                      <span
                        className={`badge${pub.type === "conference" || pub.type === "journal" ? " accent" : ""}`}
                        title={p.types[pub.type] ?? pub.type}
                      >
                        {pub.venueShort}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}

        {(hiddenCount > 0 || expanded) && filtered.length > PUB_LIMIT && (
          <div className="more-row">
            <span className="more-count">
              {p.showing
                .replace("{shown}", String(shownCount))
                .replace("{total}", String(filtered.length))}
            </span>
            <button
              type="button"
              className="btn-outline more-btn"
              aria-expanded={expanded}
              onClick={() => {
                if (expanded) document.getElementById("publications")?.scrollIntoView({ block: "start" })
                setExpanded(v => !v)
              }}
            >
              <span>{expanded ? p.showLess : p.showMore.replace("{total}", String(filtered.length))}</span>
              <ChevronDown size={20} aria-hidden="true" className="more-chevron" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function fmtAuthors(authors: string[]) {
  return authors.map((a, i) => (
    <React.Fragment key={`${a}-${i}`}>
      {i > 0 && ", "}
      {/Fabian\s*Karl/i.test(a) ? <strong>{a}</strong> : a}
    </React.Fragment>
  ))
}

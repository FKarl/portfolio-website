"use client"

import * as React from "react"
import { Check, ChevronDown, X } from "lucide-react"
import { useI18n } from "@/lib/i18n-context"
import { useLens } from "@/lib/lens-context"
import { usePublications } from "@/lib/publications-context"
import {
  AIDAPT_TOPICS,
  LENS_TOPICS,
  classifyTextTopics,
  getTopicLabel,
  type LensId,
  type TopicId,
} from "@/lib/research-lenses"

export function FocusBar() {
  const { t, lang } = useI18n()
  const { lens, setLens, isAll } = useLens()
  const { pubs } = usePublications()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [menuOpen])

  const getCountsForTopic = (id: LensId) => {
    if (id === "all") {
      return { aidapt: false, pubCount: pubs.length, projCount: t.projects.items.length }
    }
    const topic = id as TopicId
    return {
      aidapt: AIDAPT_TOPICS.includes(topic),
      pubCount: pubs.filter(p => p.topics.includes(topic)).length,
      projCount: t.projects.items.filter(pr =>
        classifyTextTopics(pr.title, `${pr.tag} ${pr.body}`).includes(topic)
      ).length,
    }
  }

  const activeCounts = getCountsForTopic(lens)

  const summaryParts = !isAll
    ? [
        activeCounts.aidapt ? "AIdapt" : null,
        activeCounts.pubCount > 0
          ? `${activeCounts.pubCount} ${activeCounts.pubCount === 1 ? t.focus.paperSingular : t.focus.paperPlural}`
          : null,
        activeCounts.projCount > 0
          ? `${activeCounts.projCount} ${activeCounts.projCount === 1 ? t.focus.projectSingular : t.focus.projectPlural}`
          : null,
      ].filter(Boolean)
    : []

  const mobileCount = !isAll
    ? `${activeCounts.pubCount} ${activeCounts.pubCount === 1 ? t.focus.paperSingular : t.focus.paperPlural}`
    : ""

  const handleSelect = (id: LensId) => {
    setLens(id)
    setMenuOpen(false)
  }

  return (
    <div className="focus-bar" role="region" aria-label={t.focus.label}>
      <div className="wrap focus-bar-inner">
        {/* Desktop & tablet pills (> 680px) */}
        <div className="focus-desktop">
          <div className="focus-controls">
            <span className="focus-label">{t.focus.label}:</span>
            <div className="focus-pills" role="group" aria-label={t.focus.label}>
              {LENS_TOPICS.map(topic => (
                <button
                  key={topic.id}
                  type="button"
                  className="focus-pill"
                  aria-pressed={lens === topic.id}
                  onClick={() => setLens(topic.id)}
                >
                  {topic[lang]}
                </button>
              ))}
            </div>
          </div>
          <span className="focus-summary" aria-live="polite">
            {isAll ? (
              t.focus.hint
            ) : (
              <>
                <strong>{getTopicLabel(lens, lang)}</strong>
                {summaryParts.length > 0 && ` · ${summaryParts.join(" · ")}`}
              </>
            )}
          </span>
        </div>

        {/* Compact one-line mobile Focus dropdown (<= 680px) */}
        <div className="focus-mobile" ref={menuRef}>
          <span className="focus-mobile-label" id="mobile-focus-label">
            {t.focus.label}:
          </span>
          <div className="focus-dropdown-anchor">
            <button
              type="button"
              className={`focus-trigger${isAll ? "" : " is-active"}`}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-labelledby="mobile-focus-label mobile-focus-value"
              onClick={() => setMenuOpen(o => !o)}
            >
              <span id="mobile-focus-value">
                {isAll ? t.focus.allTopics : getTopicLabel(lens, lang)}
              </span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`focus-trigger-chevron${menuOpen ? " is-open" : ""}`}
              />
            </button>

            {menuOpen && (
              <ul
                className="focus-menu"
                role="listbox"
                aria-labelledby="mobile-focus-label"
              >
                {LENS_TOPICS.map(topic => {
                  const selected = lens === topic.id
                  const counts = getCountsForTopic(topic.id)
                  const badge =
                    topic.id === "all"
                      ? String(counts.pubCount)
                      : `${counts.pubCount}`
                  return (
                    <li key={topic.id} role="none">
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`focus-menu-item${selected ? " is-selected" : ""}`}
                        onClick={() => handleSelect(topic.id)}
                      >
                        <span className="focus-menu-check" aria-hidden="true">
                          {selected && <Check size={14} />}
                        </span>
                        <span className="focus-menu-text">
                          {topic.id === "all" ? t.focus.allTopics : topic[lang]}
                        </span>
                        <span className="focus-menu-count">{badge}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {!isAll && (
            <div className="focus-mobile-meta">
              {mobileCount && <span className="focus-mobile-count">{mobileCount}</span>}
              <button
                type="button"
                className="focus-clear-btn"
                aria-label={t.focus.clear}
                onClick={() => {
                  setLens("all")
                  setMenuOpen(false)
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

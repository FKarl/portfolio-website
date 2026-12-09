"use client"

import * as React from "react"
import { useI18n } from "@/lib/i18n-context"
import { useLens } from "@/lib/lens-context"
import { classifyTextTopics, getTopicLabel, type TopicId } from "@/lib/research-lenses"

export function Projects() {
  const { t, lang } = useI18n()
  const { lens, isAll, matches } = useLens()
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null)

  React.useEffect(() => {
    if (lightboxIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightboxIdx])

  const activeItem = lightboxIdx !== null ? t.projects.items[lightboxIdx] : null

  return (
    <section id="projects" className="wrap section projects">
      <div className="projects-aside">
        <h2>{t.projects.title}</h2>
        <p className="projects-hint">{t.projects.hint}</p>
      </div>
      <div className="projects-list">
        {t.projects.items.map((item, idx) => {
          const topics = classifyTextTopics(item.title, `${item.tag} ${item.body}`)
          const isMatch = matches(topics)
          return (
            <article
              key={item.id}
              className={`project-row focusable${!isAll && isMatch ? " is-match-row" : ""}${isMatch ? "" : " is-soft"}`}
            >
              <button
                type="button"
                className="project-media"
                onClick={() => setLightboxIdx(idx)}
                aria-label={`${t.projects.zoomLabel}: ${item.title}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="project-zoom-hint">{t.projects.zoomLabel}</span>
              </button>
              <div className="project-main">
                <span className="project-tag">{item.tag}</span>
                <div className="project-top">
                  <h3 className="project-title">{item.title}</h3>
                  <a
                    className="project-link"
                    href={item.href}
                    target="_blank"
                    rel="noopener"
                  >
                    {item.linkLabel} ↗
                  </a>
                </div>
                <p className="project-body">{item.body}</p>
                {!isAll && topics.length > 0 && (
                  <div className="topic-chips">
                    {topics.map(tid => (
                      <span
                        key={tid}
                        className={`topic-chip${tid === (lens as TopicId) ? " is-lit" : ""}`}
                      >
                        {getTopicLabel(tid, lang)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {activeItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={e => {
            if (e.target === e.currentTarget) setLightboxIdx(null)
          }}
        >
          <div className="lightbox-dialog">
            <div className="lightbox-bar">
              <span>{activeItem.figCaption}</span>
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setLightboxIdx(null)}
              >
                {t.projects.closeLabel} (Esc)
              </button>
            </div>
            <div className="lightbox-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activeItem.image} alt={activeItem.title} />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

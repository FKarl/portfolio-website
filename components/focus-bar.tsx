"use client"

import { useI18n } from "@/lib/i18n-context"
import { useLens } from "@/lib/lens-context"
import { usePublications } from "@/lib/publications-context"
import {
  AIDAPT_TOPICS,
  LENS_TOPICS,
  classifyTextTopics,
  getTopicLabel,
  type TopicId,
} from "@/lib/research-lenses"

export function FocusBar() {
  const { t, lang } = useI18n()
  const { lens, setLens, isAll } = useLens()
  const { pubs } = usePublications()

  const activeTopic = isAll ? null : (lens as TopicId)
  const aidaptMatches = activeTopic ? AIDAPT_TOPICS.includes(activeTopic) : false
  const pubCount = activeTopic
    ? pubs.filter(p => p.topics.includes(activeTopic)).length
    : pubs.length
  const projCount = activeTopic
    ? t.projects.items.filter(pr =>
        classifyTextTopics(pr.title, `${pr.tag} ${pr.body}`).includes(activeTopic)
      ).length
    : t.projects.items.length

  const summaryParts = activeTopic
    ? [
        aidaptMatches ? "AIdapt" : null,
        pubCount > 0
          ? `${pubCount} ${pubCount === 1 ? t.focus.paperSingular : t.focus.paperPlural}`
          : null,
        projCount > 0
          ? `${projCount} ${projCount === 1 ? t.focus.projectSingular : t.focus.projectPlural}`
          : null,
      ].filter(Boolean)
    : []

  return (
    <div className="focus-bar" role="region" aria-label={t.focus.label}>
      <div className="wrap focus-bar-inner">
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
    </div>
  )
}

"use client"

import { useI18n } from "@/lib/i18n-context"
import { LINKS } from "@/lib/i18n"
import { LensMark, useLens } from "@/lib/lens-context"
import { AIDAPT_TOPICS, RESEARCH_THEME_TOPICS } from "@/lib/research-lenses"

export function Research() {
  const { t } = useI18n()
  const { isAll, matches } = useLens()
  const r = t.research
  const aidaptMatches = matches(AIDAPT_TOPICS)

  return (
    <section id="research" className="tint">
      <div className="wrap section research">
        <div className={`aidapt focusable${aidaptMatches ? "" : " is-soft"}`}>
          <div className="aidapt-head">
            <p className="kicker">{r.kicker}</p>
            <h2 className="h2">
              {/* eslint-disable @next/next/no-img-element */}
              <img className="aidapt-icon only-light" src="/assets/aidapt/aidapt-icon.svg" alt="" width={66} height={64} />
              <img className="aidapt-icon only-dark" src="/assets/aidapt/aidapt-icon-dark.svg" alt="" width={66} height={64} />
              {/* eslint-enable @next/next/no-img-element */}
              {r.title}
            </h2>
          </div>
          <div className="aidapt-text">
            <p className="lead">{r.lead}</p>
            <p className="muted" style={{ margin: 0 }}>
              {r.bodyBefore}
              <LensMark topics={["synthetic"]}>{r.bodySynth}</LensMark>
              {r.bodyMid}
              <LensMark topics={["retrieval"]}>{r.bodyRet}</LensMark>
              {r.bodyPreModel}
              <LensMark topics={["llms"]}>{r.bodyModel}</LensMark>
              {r.bodyAfter}
            </p>
            <a className="ulink" href={LINKS.aidapt} target="_blank" rel="noopener">{r.link}</a>
          </div>
          <dl className="facts">
            {r.facts.map(f => (
              <div className="fact" key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="themes">
          {r.themes.map((th, i) => {
            const topics = RESEARCH_THEME_TOPICS[i] ?? []
            const isMatch = matches(topics)
            return (
              <article
                className={`theme focusable${!isAll && isMatch ? " is-match" : ""}${isMatch ? "" : " is-soft"}`}
                key={th.title}
              >
                <span className="theme-num" aria-hidden="true">0{i + 1}</span>
                <h3>{th.title}</h3>
                <p>{th.body}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

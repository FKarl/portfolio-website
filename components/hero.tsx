"use client"

import { useI18n } from "@/lib/i18n-context"
import { LINKS } from "@/lib/i18n"
import { LensMark } from "@/lib/lens-context"

export function Hero() {
  const { t } = useI18n()
  const h = t.hero

  return (
    <section id="top" className="wrap hero">
      <div className="hero-text">
        <div className="hero-intro-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-avatar-mobile"
            src="/assets/hero/portrait.jpg"
            alt={h.photoAlt}
            width={160}
            height={160}
          />
          <p className="hero-kicker">{h.kicker}</p>
        </div>
        <h1>
          {h.h1Before}
          <LensMark topics={["llms"]}>{h.h1Llm}</LensMark>
          {h.h1Mid}
          <LensMark topics={["synthetic"]}>{h.h1Synth}</LensMark>
          {h.h1After}
        </h1>
        <p className="hero-lead">
          <LensMark topics={["synthetic"]}>{h.leadSynth}</LensMark>,{" "}
          <LensMark topics={["retrieval"]}>{h.leadRet}</LensMark>,{" "}
          <LensMark topics={["classification"]}>{h.leadCls}</LensMark>
          {h.leadRest}
        </p>
        <div className="hero-links">
          <a className="btn" href={`mailto:${LINKS.email}`}>{h.cta}</a>
          <span className="hero-profiles">
            <a className="ulink" href={LINKS.cv}>{h.cv}</a>
            <a className="ulink" href={LINKS.scholar} target="_blank" rel="noopener">Scholar</a>
            <a className="ulink" href={LINKS.github} target="_blank" rel="noopener">GitHub</a>
            <a className="ulink" href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          </span>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="hero-photo"
        src="/assets/hero/portrait.jpg"
        alt={h.photoAlt}
        width={1100}
        height={1375}
      />
    </section>
  )
}

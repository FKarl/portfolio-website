"use client"

import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { useI18n } from "@/lib/i18n-context"

export default function NotFound() {
  const { t } = useI18n()

  return (
    <>
      <SiteHeader />
      <main className="wrap section not-found">
        <p className="kicker">404</p>
        <h1 className="h2">{t.notFound.title}</h1>
        <p className="lead muted">{t.notFound.body}</p>
        <Link className="btn" href="/">{t.notFound.back}</Link>
      </main>
      <SiteFooter />
    </>
  )
}

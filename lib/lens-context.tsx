"use client"

import * as React from "react"
import type { LensId, TopicId } from "@/lib/research-lenses"

interface LensContextValue {
  lens: LensId
  setLens: (lens: LensId) => void
  isAll: boolean
  matches: (topics: TopicId[]) => boolean
}

const LensContext = React.createContext<LensContextValue>({
  lens: "all",
  setLens: () => {},
  isAll: true,
  matches: () => true,
})

export function LensProvider({ children }: { children: React.ReactNode }) {
  const [lens, setLens] = React.useState<LensId>("all")

  const value = React.useMemo<LensContextValue>(
    () => ({
      lens,
      setLens,
      isAll: lens === "all",
      matches: (topics: TopicId[]) => lens === "all" || topics.includes(lens),
    }),
    [lens]
  )

  return <LensContext.Provider value={value}>{children}</LensContext.Provider>
}

export function useLens() {
  return React.useContext(LensContext)
}

export function LensMark({
  topics,
  children,
}: {
  topics: TopicId[]
  children: React.ReactNode
}) {
  const { lens, isAll } = useLens()
  const isLit = !isAll && topics.includes(lens as TopicId)
  return <mark className={`lens-mark${isLit ? " is-lit" : ""}`}>{children}</mark>
}

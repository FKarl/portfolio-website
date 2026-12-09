import type { MetadataRoute } from "next"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return [
    {
      url: "https://www.fkarl.de/",
      lastModified,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: "https://www.fkarl.de/llms.txt",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://www.fkarl.de/llms-full.txt",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://www.fkarl.de/resources/CV_Fabian_Karl.pdf",
      lastModified,
      changeFrequency: "yearly",
      priority: 0.7,
    },
  ]
}

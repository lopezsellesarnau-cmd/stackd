import { MAC_APPS } from '@/lib/mac-apps'
import type { MetadataRoute } from 'next'
import { POSTS, postUrl } from '@/lib/posts'
import { REGISTRY } from '@/registry'
import { CATALOG } from '@/lib/catalog'

/**
 * La landing es de una sola página; el sitemap tiene una entrada y ya. Está
 * igualmente porque es lo que Search Console pide para empezar a rastrear.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://www.stackd.codes',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: 'https://www.stackd.codes/skill',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    { url: 'https://www.stackd.codes/sounds', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://www.stackd.codes/staky', lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: 'https://www.stackd.codes/blog', lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    ...Object.keys(REGISTRY).filter((n) => CATALOG[n]).map((n) => ({ url: `https://www.stackd.codes/components/${n}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...MAC_APPS.map(({ slug: a }) => ({ url: `https://www.stackd.codes/mac/${a}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...POSTS.map((p) => ({ url: postUrl(p.slug), lastModified: new Date(p.date), changeFrequency: 'yearly' as const, priority: 0.6 })),
  ]
}

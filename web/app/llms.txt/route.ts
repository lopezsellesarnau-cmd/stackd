import { REGISTRY } from '@/registry'
import { CATALOG } from '@/lib/catalog'
import { POSTS, postUrl } from '@/lib/posts'

// /llms.txt: a plain map of StackD for AI agents and crawlers (llmstxt.org)
export const dynamic = 'force-static'

export function GET() {
  const comps = Object.values(REGISTRY).filter((e) => CATALOG[e.name]).map((e) => `- [${e.title}](https://www.stackd.codes/components/${e.name}): ${e.description} (${e.free ? 'free' : 'in StackD Pro'}; code: https://www.stackd.codes/r/${e.name}.json)`)
  const posts = POSTS.map((p) => `- [${p.title}](${postUrl(p.slug)}): ${p.description}`)
  const body = `# StackD

> Interface components for React + Tailwind with soft, springy motion, each with its Figma file. Live previews of every component at https://www.stackd.codes. Made by Arnau López.

AI agents can install the components through the MCP server (https://www.stackd.codes/mcp, tools: list_components, get_component, get_skill; get_component needs a StackD Pro key) or the shadcn CLI (npx shadcn@latest add https://www.stackd.codes/r/<name>.json). Paid components need a Gumroad licence key.

## Skill

- [StackD skill](https://www.stackd.codes/skill): a free skill that teaches AI agents to design app and SaaS screens in the StackD style and use StackD components.

## Components

${comps.join('\n')}

## Blog

${posts.join('\n')}
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

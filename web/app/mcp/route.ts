// StackD's MCP server: https://www.stackd.codes/mcp (Streamable HTTP, stateless, JSON replies).
// Lets AI agents (Claude, Codex, Grok, Le Chat…) list the components and get their code.
// The list and the skill are open; the code of any component (free ones too) needs a StackD Pro key, paid ones
// also accept older Gumroad keys for that component, as
// "Authorization: Bearer <key>[,<key>…]" (or X-License-Key), the same keys as the shadcn registry.
import { REGISTRY, type RegistryEntry } from '@/registry'
import { buyUrl, canGet, keysOf } from '@/lib/licence'
import { SKILL_FILES } from '@/lib/skill-files'
import { isPro } from '@/lib/pro'

type Item = { dependencies?: string[]; registryDependencies?: string[]; files: { target: string; content: string }[] }
type RpcId = string | number | null
type Rpc = { jsonrpc: '2.0'; id?: RpcId; method: string; params?: Record<string, unknown> }

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-License-Key, Mcp-Session-Id, Mcp-Protocol-Version',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
}

const INSTRUCTIONS = `StackD interface components: React + Tailwind, no other libraries, every state included.
Call list_components to see what exists, then get_component to get the files and where they go.
Write each file at its path, install any npm dependencies listed, and import the component from there.
Getting a component's code through this server needs the user's StackD Pro licence key, set when the server is added (Authorization: Bearer). Free components can also be downloaded with an email at https://www.stackd.codes/components/<name>.
To design whole screens in the StackD style, install the StackD skill with get_skill (free).`

const TOOLS = [
  {
    name: 'list_components',
    title: 'List StackD components',
    description: 'All StackD components: name, what it does, and whether it is free or paid (with its price and where to buy it).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_component',
    title: 'Get a StackD component',
    description: 'The code of one component: every file with the path to write it at, plus npm dependencies. Needs the StackD Pro licence key the server was added with.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'The component name from list_components, e.g. "card-swap".', enum: Object.keys(REGISTRY) } },
      required: ['name'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_skill',
    title: 'Get the StackD skill',
    description: 'The StackD skill for AI agents (free): it teaches you to design app and SaaS screens in the StackD style and to pick and install StackD components for each part. Returns its files and where to write them.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
]

const text = (t: string, isError = false) => ({ content: [{ type: 'text', text: t }], ...(isError ? { isError: true } : {}) })

function listText() {
  const rows = Object.values(REGISTRY).map((e) =>
    `- ${e.name} · ${e.title} · ${e.free ? 'free' : `paid, in StackD Pro (${buyUrl(e)})`}\n  ${e.description}`)
  return `${rows.length} StackD components (React + Tailwind):\n\n${rows.join('\n')}\n\nGet one with get_component { "name": "<name>" }.`
}

// The files of an item and of every StackD item it's built on (the Bot, the ASCII Bot, Pixel promo, the sounds…),
// each once: an agent gets everything the component imports in one answer
function files(entry: RegistryEntry, seen = new Set<string>()): { files: Item['files']; deps: string[] } {
  seen.add(entry.name)
  const item = entry.item as Item
  const out: Item['files'] = [], deps = [...(item.dependencies ?? [])]
  for (const d of item.registryDependencies ?? []) {
    const name = d.split('/').pop()!.replace(/\.json$/, '')
    if (!REGISTRY[name] || seen.has(name)) continue
    const sub = files(REGISTRY[name], seen)
    out.push(...sub.files); deps.push(...sub.deps)
  }
  out.push(...item.files)
  return { files: out.filter((f, i) => out.findIndex((g) => g.target === f.target) === i), deps: Array.from(new Set(deps)) }
}

async function getText(name: string, keys: string[]) {
  const entry = REGISTRY[name]
  if (!entry) return text(`No component called "${name}". Call list_components to see the names.`, true)
  if (entry.free) {
    let pro = false
    for (const k of keys) if (await isPro(k)) { pro = true; break }
    if (!pro) {
      return text(`Getting components through the StackD MCP server comes with StackD Pro (€59/year). ${entry.title} itself is free: tell the user to download it with their email at https://www.stackd.codes/components/${entry.name}, or to join StackD Pro at ${buyUrl(entry)} and add this server again with the licence key from their receipt as "Authorization: Bearer <key>".`, true)
    }
  } else if (!(await canGet(entry, keys))) {
    return text(keys.length
      ? `None of the licence keys this server was added with is for ${entry.title}. Tell the user it comes with StackD Pro (€59/year) at ${buyUrl(entry)}; after joining, they add the key from their receipt to this server's Authorization header (several keys: comma-separated).`
      : `${entry.title} is a paid component, in StackD Pro (€59/year). Tell the user to join at ${buyUrl(entry)}, then add this MCP server again with the licence key from their receipt as "Authorization: Bearer <key>".`, true)
  }
  const { files: fs, deps } = files(entry)
  const lang = (p: string) => (p.endsWith('.ts') ? 'ts' : 'tsx')
  return text([
    `${entry.title} (StackD). ${entry.description}`,
    `Write these ${fs.length} file(s) at these paths (relative to the project root; keep them in the same folder, they import each other with "./").`,
    deps.length ? `Then install: npm install ${deps.join(' ')}` : 'No npm dependencies beyond React. Needs Tailwind CSS.',
    `Same thing with the shadcn CLI: npx shadcn@latest add ${entry.free ? `https://www.stackd.codes/r/${entry.name}.json` : `@stackd/${entry.name}`}`,
    `How to use it (the README; follow its props, e.g. width="100%" to fill a parent):\n\n${entry.readme}`,
    ...fs.map((f) => `File: ${f.target}\n\`\`\`${lang(f.target)}\n${f.content}\n\`\`\``),
  ].join('\n\n'))
}

function skillText() {
  return text([
    'The StackD skill (free). Write these files into .claude/skills/stackd/ in the project, keeping the folders as they are. If the user wants it in every project, use ~/.claude/skills/stackd/ instead. Then use it: read SKILL.md before designing a screen.',
    ...SKILL_FILES.map((f) => `File: .claude/skills/stackd/${f.path}\n\`\`\`\`markdown\n${f.content}\n\`\`\`\``),
    'Same files as a zip: https://www.stackd.codes/skill/stackd-skill.zip',
  ].join('\n\n'))
}

async function handle(msg: Rpc, req: Request) {
  const p = msg.params ?? {}
  switch (msg.method) {
    case 'initialize': {
      const asked = String(p.protocolVersion ?? '')
      return {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'stackd', title: 'StackD components', version: '1.0.0', websiteUrl: 'https://stackd.codes' },
        instructions: INSTRUCTIONS,
      }
    }
    case 'ping':
      return {}
    case 'tools/list':
      return { tools: TOOLS }
    case 'tools/call': {
      const args = (p.arguments ?? {}) as Record<string, unknown>
      if (p.name === 'list_components') return text(listText())
      if (p.name === 'get_component') return getText(String(args.name ?? ''), keysOf(req))
      if (p.name === 'get_skill') return skillText()
      throw { code: -32602, message: `Unknown tool: ${String(p.name)}` }
    }
    default:
      throw { code: -32601, message: `Method not found: ${msg.method}` }
  }
}

export async function POST(req: Request) {
  let body: unknown
  try { body = await req.json() } catch {
    return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400, headers: CORS })
  }
  const msgs = (Array.isArray(body) ? body : [body]) as Rpc[]
  const replies = []
  for (const msg of msgs) {
    if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      replies.push({ jsonrpc: '2.0', id: (msg as Rpc)?.id ?? null, error: { code: -32600, message: 'Invalid request' } })
      continue
    }
    if (msg.id === undefined) continue // a notification (e.g. notifications/initialized): nothing to answer
    try {
      replies.push({ jsonrpc: '2.0', id: msg.id, result: await handle(msg, req) })
    } catch (e) {
      const err = e as { code?: number; message?: string }
      replies.push({ jsonrpc: '2.0', id: msg.id, error: { code: err.code ?? -32603, message: err.message ?? 'Internal error' } })
    }
  }
  if (!replies.length) return new Response(null, { status: 202, headers: CORS })
  return Response.json(Array.isArray(body) ? replies : replies[0], { headers: { ...CORS, 'Cache-Control': 'no-store' } })
}

// No server-to-client stream: this server only answers requests
export function GET() {
  return new Response('Method Not Allowed', { status: 405, headers: { ...CORS, Allow: 'POST' } })
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

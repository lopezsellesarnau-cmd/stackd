// Packs the StackD skill (~/StackD/skill/stackd) for the site: node scripts/build-skill.mjs
// - lib/skill-files.ts: every file as text, for the MCP server's get_skill tool
// - public/skill/stackd-skill.zip: the download on /skill (and the one-line install)
// Run it whenever the skill changes.
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join, relative } from 'node:path'

const ROOT = join(homedir(), 'StackD/skill')
const SKILL = join(ROOT, 'stackd')
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith('.md') ? [join(d, f)] : []))
const files = walk(SKILL).sort().map((f) => ({ path: relative(SKILL, f), content: readFileSync(f, 'utf8') }))

writeFileSync(new URL('../lib/skill-files.ts', import.meta.url),
  `// Built by scripts/build-skill.mjs from ~/StackD/skill/stackd. Don't edit by hand.\nexport const SKILL_FILES: { path: string; content: string }[] = ${JSON.stringify(files, null, 2)}\n`)

const zip = new URL('../public/skill/stackd-skill.zip', import.meta.url).pathname
rmSync(zip, { force: true })
execFileSync('zip', ['-qr', zip, 'stackd', '-x', '*.DS_Store'], { cwd: ROOT })
console.log(`${files.length} skill files → lib/skill-files.ts and public/skill/stackd-skill.zip`)

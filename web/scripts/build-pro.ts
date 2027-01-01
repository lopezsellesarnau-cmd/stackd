// Rebuilds the StackD Pro zip (the file on Polar) from what is in the store today:
//   npx tsx scripts/build-pro.ts   →  ~/StackD/kit/release/pro/stackd-pro.zip  (and figma.zip)
// components/<name>/stackd-<name>/  every store component, from kit/release/stackd-<name>/
// components/sounds/stackd-sounds/   the sounds pack
// figma/stackd-kit/                  the StackD Kit plugin (fig_plugins/stackd-kit)
// mac/StackD-Snow.zip                StackD Snow for Mac
// mac/StackD-Contrail.zip            StackD Contrail for Mac
// mac/StackD-Bot.zip                 StackD Bot for Mac
// mac/StackD-Radial.zip              StackD Radial for Mac
// mac/StackD-Finish.zip              StackD Finish for Mac
// mac/StackD-Ship.zip, StackD-Sale.zip, StackD-Errors.zip, StackD-Zip.zip   Ship, Sale, Errors and Zip for Mac
// mac/StackD-Bunny.zip, StackD-Commit-garden.zip                          Bunny and Commit garden for Mac
// mac/StackD-Token-meter.zip                                              Token meter for Mac
// mac/StackD-Dock-Player.zip                                              Dock Player for Mac
// After it: node scripts/sync-zips.mjs --upload (for figma.zip and stackd-pro.zip), then upload stackd-pro.zip to Polar.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'fs'
import { execSync } from 'child_process'
import { homedir, tmpdir } from 'os'
import { join } from 'path'
import { REGISTRY } from '../registry'
import { CATALOG } from '../lib/catalog'

const ROOT = join(homedir(), 'StackD')
const RELEASE = join(ROOT, 'kit/release')
const OUT = join(RELEASE, 'pro')
const work = join(tmpdir(), 'stackd-pro-build')
const pro = join(work, 'stackd-pro')

rmSync(work, { recursive: true, force: true })
mkdirSync(join(pro, 'components'), { recursive: true })

const names = Object.keys(REGISTRY).filter((n) => (CATALOG as Record<string, unknown>)[n] && !n.startsWith('sound-') && n !== 'stackd-sounds')
const FOLDER: Record<string, string> = { 'activity-grid': 'stackd-activity' } // release folders with an older name
const missing: string[] = []
for (const n of names) {
  const src = join(RELEASE, FOLDER[n] ?? `stackd-${n}`)
  if (!existsSync(src)) { missing.push(n); continue }
  cpSync(src, join(pro, 'components', n, `stackd-${n}`), { recursive: true })
}
cpSync(join(RELEASE, 'stackd-sounds'), join(pro, 'components/sounds/stackd-sounds'), { recursive: true })

const kit = join(ROOT, 'fig_plugins/stackd-kit')
mkdirSync(join(pro, 'figma/stackd-kit'), { recursive: true })
for (const f of ['manifest.json', 'code.js', 'ui.html']) cpSync(join(kit, f), join(pro, 'figma/stackd-kit', f))

mkdirSync(join(pro, 'mac'))
cpSync(join(ROOT, 'snow-mac/release/StackD-Snow.zip'), join(pro, 'mac/StackD-Snow.zip'))
cpSync(join(ROOT, 'contrail-mac/release/StackD-Contrail.zip'), join(pro, 'mac/StackD-Contrail.zip'))
cpSync(join(ROOT, 'bot-mac/release/StackD-Bot.zip'), join(pro, 'mac/StackD-Bot.zip'))
cpSync(join(ROOT, 'radial-mac/release/StackD-Radial.zip'), join(pro, 'mac/StackD-Radial.zip'))
cpSync(join(ROOT, 'finish-mac/release/StackD-Finish.zip'), join(pro, 'mac/StackD-Finish.zip'))
cpSync(join(ROOT, 'ship-mac/release/StackD-Ship.zip'), join(pro, 'mac/StackD-Ship.zip'))
cpSync(join(ROOT, 'sale-mac/release/StackD-Sale.zip'), join(pro, 'mac/StackD-Sale.zip'))
cpSync(join(ROOT, 'errors-mac/release/StackD-Errors.zip'), join(pro, 'mac/StackD-Errors.zip'))
cpSync(join(ROOT, 'zip-mac/release/StackD-Zip.zip'), join(pro, 'mac/StackD-Zip.zip'))
cpSync(join(ROOT, 'bunny-mac/release/StackD-Bunny.zip'), join(pro, 'mac/StackD-Bunny.zip'))
cpSync(join(ROOT, 'garden-mac/release/StackD-Commit-garden.zip'), join(pro, 'mac/StackD-Commit-garden.zip'))
cpSync(join(ROOT, 'tokens-mac/release/StackD-Token-meter.zip'), join(pro, 'mac/StackD-Token-meter.zip'))
cpSync(join(ROOT, 'dockplayer-mac/release/StackD-Dock-Player.zip'), join(pro, 'mac/StackD-Dock-Player.zip'))
cpSync(join(ROOT, 'plates-mac/release/StackD-Plates.zip'), join(pro, 'mac/StackD-Plates.zip'))
cpSync(join(ROOT, 'cast-mac/release/StackD-Cast.zip'), join(pro, 'mac/StackD-Cast.zip'))

writeFileSync(join(pro, 'README.md'), `# StackD Pro

Thanks for joining. This folder has every StackD component (${names.length - missing.length}), the sounds, and the StackD Kit plugin for Figma.

## Code
\`components/\` has one folder per component. Each one has its React files and a README with how to use it.

You can also install any component with your license key:

    npx shadcn@latest add "https://www.stackd.codes/r/<name>.json?key=YOUR_KEY"

Or let your agent install them through the StackD MCP server:

    claude mcp add --transport http stackd https://www.stackd.codes/mcp --header "Authorization: Bearer YOUR_KEY"

## Figma
1. In Figma: Plugins > Development > Import plugin from manifest.
2. Pick \`figma/stackd-kit/manifest.json\`.
3. Paste your license key in the plugin to unlock the paid components.

## Mac
\`mac/StackD-Snow.zip\`: StackD Snow, snow that falls on your Mac and settles on your windows. Unzip it, drag the app to Applications and open it. It lives in the menu bar (the snowflake).

\`mac/StackD-Contrail.zip\`: StackD Contrail, a trail of code behind your cursor, over every app. Open it the same way. It lives in the menu bar (the moving arrow), where you can pause it.

\`mac/StackD-Bot.zip\`: StackD Bot, the hex Bot living on your Mac. Its eyes follow your cursor; click it to chat with Claude (your own API key), find files and save them to folders, and it watches your sites and worries if one goes down. Open it the same way. It lives in the menu bar (the hexagon), where you pick its shape and colour.

\`mac/StackD-Radial.zip\`: StackD Radial, the Radial menu in frosted glass for your whole Mac. Press ⌃⌥Space anywhere and it opens at your cursor: your running dev servers (open, copy the URL, stop), your own apps and links, Screenshot, Pick colour, Save as JPG and Share. Open it the same way. Pick what goes in the ring, and the shortcut, from its menu bar icon (the circle).

\`mac/StackD-Finish.zip\`: StackD Finish, the Focus timer's notch for your terminal. A command that runs a while shows in the notch with the Bot and the time, then how it ended; Claude Code shows when it finishes and when it wants to run something, with Allow and Deny in the notch. Open it the same way: on first launch it asks to connect your terminal (one line in ~/.zshrc) and Claude Code (hooks in ~/.claude/settings.json, a copy is kept). It lives in the menu bar (the checkered flag).

\`mac/StackD-Ship.zip\`: StackD Ship, the Rolling status card under your menu bar. Your Vercel deployments and GitHub Actions runs show in a card while they run, the word rolling with each step, then green or red at the end. Open it the same way: on first launch it asks for a read-only Vercel or GitHub token (it stays in your Keychain). It lives in the menu bar (the arrow).

\`mac/StackD-Sale.zip\`: StackD Sale, the Sale card under your menu bar. Today's total in the menu bar; each new Stripe or Polar sale drops in as a bank card that floats and tilts, with the rainbow sound. Open it the same way: on first launch it asks for a read-only Stripe key or Polar token (it stays in your Keychain). It lives in the menu bar (today's total).

\`mac/StackD-Errors.zip\`: StackD Errors, the Pulse pill in your menu bar. A small heart monitor that beats with your Sentry errors: a new issue is one big beat and the pill opens with the error, a spike makes it race, and an hour with no errors turns it into a steady green line. Open it the same way: on first launch it asks for a read-only Sentry personal token (event:read, org:read, project:read; it stays in your Keychain). It lives in the menu bar (the heartbeat).

\`mac/StackD-Zip.zip\`: StackD Zip, the Notch pocket. Drag a folder to the notch: it zips only what belongs in it (it follows your .gitignore and always leaves out .git, node_modules and .env) and checks the files that go in for live keys (Stripe, AWS, GitHub, OpenAI, Anthropic, private keys…) before they leave your Mac. A key stops the zipper until you choose; the zip lands next to the folder and is copied, ready to paste. No account, no permissions, nothing leaves your Mac.

\`mac/StackD-Bunny.zip\`: StackD Bunny, a fluffy little rabbit in 3D fur that lives by your cursor. It hops after it, holds the file you drag in its mouth, jumps onto the folder you open and rests as a loaf. Select files in Finder and press ⌃⌥B: it carries them to the folder you click (⌘Z undoes it). Open it the same way: the first time you carry files it asks to control Finder. It lives in the menu bar (the hare).

\`mac/StackD-Commit-garden.zip\`: StackD Commit garden, a small lavender planet on your desktop. Every commit you make in the repos you choose plants the next bush in the row; days without one and the lavender droops. Drag it to turn it, hover a bush for its commit, drag the line under it to move it. Open it the same way: on first launch it asks for the folder where your projects live. It needs Git (the Command Line Tools). It lives in the menu bar (the flower).

\`mac/StackD-Token-meter.zip\`: StackD Token meter, a rail of rings on the right edge of your screen with what your Claude usage costs today, one ring per model. Tap a ring for what it spent and what is left, tap the gear for the table. It reads Claude Code's logs at API rates; add an Anthropic Admin key (Budgets) for what your API organisation really paid this month. It lives in the menu bar (the gauge, with today's total).

\`mac/StackD-Dock-Player.zip\`: StackD Dock Player, the album cover of what you are playing right inside your Dock, with pause (a ring fills as the song plays) and next. It works with Spotify and Apple Music. Open it the same way: on first launch it asks for Accessibility (to find its spot in the Dock) and, when a song plays, to control your music app. It adds a gap to your Dock, so the Dock restarts once when you open it and once when you quit it. It lives in the menu bar (the music note).

\`mac/StackD-Plates.zip\`: StackD Plates, any website taken apart. Paste a link, edit the sentence (layers, a sheet or a row, how far apart, colour or wireframe) and save a PNG, an SVG, an MP4 of the page coming apart or a 9:16 reel. It needs the internet to open the website; the rest happens on your Mac. It opens in its own window, like any app.

\`mac/StackD-Cast.zip\`: StackD Cast, your logo in liquid chrome. Add a picture, a photo or a 3D file, edit the sentence (the shape, the tone, how deep, how melted) and save a PNG, an MP4 of one turn, a GLB or an STL. Everything happens on your Mac. It opens in its own window, like any app.

## Your key
Your key is in your Polar receipt email. It works while your plan is active.
New components come out often, so download this file again from Polar now and then.

Questions: reply to your Polar receipt email.
`)

mkdirSync(OUT, { recursive: true })
rmSync(join(OUT, 'stackd-pro.zip'), { force: true })
execSync(`zip -qrX "${join(OUT, 'stackd-pro.zip')}" stackd-pro -x "*.DS_Store"`, { cwd: work })
// figma.zip (the Figma button on the site): the same plugin in stackd-figma-kit/, with its own README
const fk = join(work, 'stackd-figma-kit')
cpSync(join(pro, 'figma/stackd-kit'), fk, { recursive: true })
writeFileSync(join(fk, 'README.md'), `# StackD Kit for Figma

Every StackD component as a Figma component set, built right in your file.

1. Open Figma desktop and a design file.
2. Plugins > Development > Import plugin from manifest, and pick \`manifest.json\` from this folder.
3. Run StackD Kit, paste your StackD Pro key, and pick a component. It builds on a new page.

Your key is in your Polar receipt email. New components come out often: download the plugin again from stackd.codes to get them.
`)
rmSync(join(OUT, 'figma.zip'), { force: true })
execSync(`zip -qrX "${join(OUT, 'figma.zip')}" stackd-figma-kit -x "*.DS_Store"`, { cwd: work })

console.log(`stackd-pro.zip: ${names.length - missing.length} components, sounds, Figma kit, Mac apps`)
if (missing.length) console.log(`NOT INCLUDED (no kit/release/stackd-<name>/ folder): ${missing.join(', ')}`)
console.log(readdirSync(join(pro, 'components')).length, 'folders in components/')

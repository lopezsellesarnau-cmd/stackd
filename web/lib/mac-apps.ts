// The StackD apps for the Mac: one page each at /mac/<slug>. All come with StackD Pro, except the free ones (free: true).
export type MacApp = {
  slug: 'dock' | 'tokens' | 'garden' | 'bunny' | 'darkroom' | 'bot' | 'radial' | 'finish' | 'ship' | 'sale' | 'errors' | 'zip' | 'contrail' | 'snow'
  name: string
  component: string // its web component, in the registry
  tile: string // the store tile that shows its motion
  icon: string // what it shows in the menu bar
  line: string
  about: string
  features: [string, string][]
  size: string
  free?: boolean // download with just an email, no StackD Pro
  code?: false // no web component of its own
}

export const MAC_APPS: MacApp[] = [
  {
    slug: 'dock',
    name: 'StackD Dock Player',
    component: 'dock',
    tile: 'radial',
    icon: 'a music note',
    line: 'The album cover of what you are playing, right inside your Dock, with pause and next.',
    about: 'A small player that lives inside your Dock, next to your apps. It makes a gap in the Dock and sits in it, with the Dock\'s own glass around it: the album cover of the song playing in Spotify or Apple Music, a pause button with a ring that fills as the song plays, and next. Skip a song and the new cover slides in.',
    features: [
      ['Really in the Dock', 'It adds a gap to your Dock (right after the divider, before the Bin) and sits exactly on it, at the size of your icons. The Dock makes room for it like for any app. Quit it and the gap goes away.'],
      ['Spotify and Apple Music', 'It reads the song from whichever is playing and follows it at once: new cover, ring and pause state. Click the cover to bring the player to the front.'],
      ['Quiet when nothing plays', 'Pause and the last cover stays in its spot, dimmed, with a play button to pick up where you left off.'],
      ['Light and private', 'No account and nothing leaves your Mac. It asks once for Accessibility (to find its gap in the Dock) and to control your music app. Works with the Dock at the bottom of the screen.'],
    ],
    size: '190 KB',
    code: false,
  },
  {
    slug: 'tokens',
    name: 'StackD Token meter',
    component: 'tokens',
    tile: 'radial',
    icon: 'a gauge',
    line: 'What your Claude usage costs today, in a rail of rings on the edge of your screen.',
    about: 'A small rail docked to the right edge of your screen, with one ring per Claude model, filled to how much of its budget you have used today. Tap a ring and a little bubble pops out with what it spent and what is left. Tap the gear and the rail opens into a table where every ring flies down to its row and the numbers count up.',
    features: [
      ['Your Claude Code, priced', 'It reads Claude Code\'s own logs on your Mac and prices every reply at the API rates, cache and fast mode included. On a Pro or Max plan it shows what the same work would cost on the API. No key needed.'],
      ['Real API cost, if you want it', 'Paste an Anthropic Admin key and a row shows what your API organisation really paid this month. The key stays in your Keychain.'],
      ['Budgets you choose', 'Set a budget per model, per day (and per month for the API). The rings fill up to it, and today\'s total sits in the menu bar.'],
      ['Never in the way', 'It stays on the edge in every Space and in full screen, and only catches the mouse right over the rail. Move it higher or lower from the menu bar, and it opens at login if you want.'],
    ],
    size: '250 KB',
    code: false,
  },
  {
    slug: 'garden',
    name: 'StackD Commit garden',
    component: 'garden',
    tile: 'radial',
    icon: 'a flower',
    line: 'A tiny lavender planet on your desktop: every commit you make plants the next bush in the row.',
    about: 'A small planet that sits on your desktop like a widget, with no box around it. Lavender grows in rows around it, and every commit you make, in any of your repos, plants the next bush in the row while a little bot rolls over to plant it. Go days without a commit and the lavender greys and droops; commit and it blooms again.',
    features: [
      ['Your commits, planted live', 'It reads your own commits (your git email) from the repos you choose, a year back. Commit, and within a second or two the planet turns, the bot rolls over and the bush grows, with the message on top.'],
      ['Turn it, read it', 'Drag the planet to turn it any way. Hover a bush to see its commit: message, repo, when, lines added and removed. Your streak and today\'s commits sit under it and in the menu bar.'],
      ['A widget with no box', 'It stays on the desktop under your windows, in every Space. Drag the line under the planet to put it anywhere; it remembers.'],
      ['Light on your Mac', 'It only draws when something moves: about 5% of one core while it turns by itself, nothing when it stands still, the desktop is covered or the screen sleeps. Nothing leaves your Mac.'],
    ],
    size: '290 KB',
    code: false,
  },
  {
    slug: 'bunny',
    name: 'StackD Bunny',
    component: 'bunny',
    tile: 'radial',
    icon: 'a hare',
    line: 'A fluffy little rabbit that lives by your cursor and carries your files.',
    about: 'A real-looking baby rabbit, in soft 3D fur, that follows your cursor as fast as you move. It hops, sits up and watches, washes its face and rests as a round loaf. Drag a file and it holds it in its mouth; open a folder and it jumps onto it.',
    features: [
      ['Keeps up with you', 'Quick hops when you move a little, long low bounds when you move fast. Stop, and it sits up beside the cursor, nose twitching, ears turning to you.'],
      ['Carries your files', 'Drag a file or a folder and it takes the icon in its mouth and hops along with it. Or select files in Finder, press ⌃⌥B, and click a folder: it jumps there and drops them. Finder moves them, so ⌘Z undoes it.'],
      ['Real rabbit things', 'Double-click a folder and it jumps onto it. Scroll and it digs. Right-click and it stands up to look. Shake the mouse and it thumps the floor. Leave it and it washes its face, then rests as a loaf.'],
      ['Never in the way', 'Every click and drop goes through it, in every Space and in full screen. Four coats and three sizes in the menu bar, and it opens at login if you want.'],
    ],
    size: '260 KB',
    code: false,
  },
  {
    slug: 'darkroom',
    name: 'StackD Darkroom',
    component: 'darkroom',
    tile: 'radial',
    icon: 'a camera aperture',
    line: 'Drop a photo on a small glass circle and make it black and white, negative, PNG or JPG from a radial menu.',
    about: 'A photo editor that is just a Radial menu. Start dragging a picture and a small glass circle shows up; drop it there and the ring opens out of the circle with your photo in the middle. Point at a slice to see the effect on your photo, click to save a copy next to the original. Free, no StackD Pro needed.',
    features: [
      ['Six quick changes', 'The opposite format (JPG to PNG, PNG to JPG), black and white, negative, for the web (longest side 1600 px), rotate, and cut out the subject with Apple\'s own subject lifting.'],
      ['See it first', 'The photo sits in the middle of the ring and turns into the effect you point at, before you click. The pill under it shows the file it will save.'],
      ['Never touches the original', 'Every change is a new file next to the photo: sunset-bw.jpg, sunset.png, sunset-cutout.png. Hold ⇧ to stack effects: sunset-bw-small.jpg.'],
      ['From Finder too', 'Select one or more photos in Finder and press ⌃⌥D: the ring opens at your cursor and does them all. The drop circle can stay on screen, and you can drag it anywhere.'],
    ],
    size: '220 KB',
    free: true,
    code: false,
  },
  {
    slug: 'bot',
    name: 'StackD Bot',
    component: 'bot',
    tile: 'bot',
    icon: 'a hexagon',
    line: 'A small Bot that lives under your menu bar, chats with Claude, moves your files and watches your sites.',
    about: 'The hex Bot from StackD, on your desktop. Its eyes follow your cursor across every app. Click it and a chat opens below it, with Claude and your own API key.',
    features: [
      ['Chat with Claude', 'Click the Bot to ask anything. It answers in a small card under it, can search the web, and remembers the chat between launches. Your API key stays in the Keychain.'],
      ['Find and save files', 'Ask for a file or folder and it finds it. Drop pictures on the Bot, or ask, and it moves them to a folder: a trail of light flies them in. Save, Cancel and Undo.'],
      ['Watch your sites', 'Tell it "watch stackd.codes". It checks every 5 minutes. Slow: it gets uneasy. Down: an amber heartbeat glow and a notification. Back up: it smiles.'],
      ['2D or 3D', 'Pick the flat Bot in its glass circle, or Bot Fury: the same Bot as a real 3D character with short fur, ten bodies and six colours. Both draw nothing while they rest.'],
      ['Make it yours', 'Nine shapes and six colours in 2D, ten in 3D, from the menu bar. Drag it anywhere on the screen.'],
    ],
    size: '800 KB',
  },
  {
    slug: 'radial',
    name: 'StackD Radial',
    component: 'radial-menu',
    tile: 'radial',
    icon: 'a circle',
    line: 'A small glass menu at your cursor: your dev servers, your apps and quick actions, one shortcut away.',
    about: 'The Radial menu from StackD, in frosted glass, for your whole Mac. Press ⌃⌥Space anywhere and it opens where your cursor is. Localhost lists the dev servers you have running: open one, copy its URL or stop it. Add your own apps and links next to Screenshot, Pick colour, Save as JPG and Share.',
    features: [
      ['Your dev servers', 'Localhost shows how many are running and which project each one is. Open it in the browser, copy the URL or stop it, without hunting for the terminal.'],
      ['Your apps and links', 'Put Claude, Figma, Slack or any app in the ring, and the pages you open all day. Up to 8 segments, picked from the menu bar.'],
      ['Quick actions', 'Screenshot opens the macOS screenshot bar. Pick colour copies the hex. Save as JPG saves the pictures selected in Finder, or the image you copied. Share sends the files selected in Finder.'],
      ['Feels like the menu', 'Thick glass segments, a fill that swells on a loose spring when you point, a squash when you press, and the Bot in the middle looking where you point.'],
    ],
    size: '220 KB',
  },
  {
    slug: 'finish',
    name: 'StackD Finish',
    component: 'focus-timer',
    tile: 'timer',
    icon: 'a checkered flag',
    line: 'Your Mac\'s notch tells you when a long command or a Claude Code task ends, and lets you allow Claude from there.',
    about: 'The Focus timer\'s notch, for your terminal. Start a build and look away: after 10 seconds the notch stretches, with the Bot on one side and the time on the other. When it ends it drops open green, or red with a shake. Claude Code shows up too: when it finishes, and when it wants to run something, with Allow and Deny right in the notch.',
    features: [
      ['Long commands', 'Any command that runs longer than 10 seconds (or the time you pick) shows in the notch while it runs, then how it ended: done, failed with its exit code, or stopped. Servers, editors and other commands meant to stay open are left out.'],
      ['Claude Code', 'See when Claude finishes a task, and allow or deny what it wants to run without going back to the terminal. If the app is closed, Claude asks in the terminal as usual.'],
      ['Back to the tab', 'Click a result to bring back the Terminal or iTerm tab where it ran. Hover the notch to see everything running, stop a command, and the last ones that ended.'],
      ['Feels like the notch', 'It grows out of the real notch on a spring, with a rainbow light along its edge while it runs and the StackD sounds when it ends. Works on Macs without a notch too.'],
    ],
    size: '300 KB',
  },
  {
    slug: 'ship',
    name: 'StackD Ship',
    component: 'rolling-status',
    tile: 'status',
    icon: 'an arrow',
    line: 'Your deploys and CI runs, in a card that drops from the menu bar while they run and turns green or red when they end.',
    about: 'The Rolling status card, for your Mac. Push and look away: when Vercel starts a deployment or GitHub Actions starts a run, a card comes down under the arrow in the menu bar. Each new step rolls the big word like an odometer, INSTALL, BUILD, DEPLOY, and at the end it turns green and says LIVE, or red and says FAILED, with a sound. Click it to open the site or the logs.',
    features: [
      ['Vercel', 'Every deployment of the projects your token sees: queued, building, then live, failed or canceled, with the commit message and how long it took. Click a live one to open the site.'],
      ['GitHub Actions', 'Runs on the repos you pushed to last, with the step they are on (INSTALL, LINT, TEST…) and how far along. If one fails, the card says which step broke and opens its logs.'],
      ['Out of the way', 'Nothing shows while nothing runs. The card comes down once, only the word moves after that, and a few seconds after the end it folds back up. The arrow keeps a dot: amber while something runs, then green or red.'],
      ['Your tokens stay here', 'Connect with a read-only token for Vercel, GitHub or both. They stay in your Keychain and the app talks only to Vercel and GitHub, every 15 seconds while something runs and every minute otherwise.'],
    ],
    size: '280 KB',
  },
  {
    slug: 'sale',
    name: 'StackD Sale',
    component: 'sale-card',
    tile: 'sale',
    icon: "today's total",
    line: "Today's sales in your menu bar, and every new one as a bank card that drops in and floats.",
    about: "The Sale card, for your Mac. Today's total sits in the menu bar. When a Stripe or Polar sale comes in, it drops in under it as a bank card in pink: your business, the amount big, what was sold and where, today's sales by hour with the new one rising in rainbow. It floats and tilts toward your cursor, plays the rainbow sound, then folds back up and the total moves on.",
    features: [
      ['Stripe and Polar', 'Each new successful payment or paid order, from one or both, in the order they came. Refunds and failed payments stay out. Click the card to open the payment.'],
      ["Today, at a glance", "The menu bar shows today's total in the currency most of it came in. Its menu lists the last sales with their time and starts again at midnight."],
      ['A card to look at', 'It comes down on a hinge, floats, and tilts toward your cursor with a sheen of light. Two sales close together: the amount rolls to the new one like an odometer.'],
      ['Your keys stay here', 'Connect with a read-only Stripe key or a Polar token. They stay in your Keychain and the app only talks to Stripe and Polar, every 30 seconds.'],
    ],
    size: '290 KB',
  },
  {
    slug: 'errors',
    name: 'StackD Errors',
    component: 'pulse-pill',
    tile: 'pulse',
    icon: 'a heartbeat',
    line: 'Your Sentry errors as a heartbeat in the menu bar: calm, racing on a spike, steady and green when all is clear.',
    about: "The Pulse pill, for your Mac. A small heart monitor sits in the menu bar and beats with your Sentry errors: slow and small while things are calm. A new issue is one big beat; a spike makes it race. Either way the pill opens with a spring and a red light on its edge, with the count big, the error and where it threw, then shrinks back. When an hour passes with no errors, the beats slow into a steady green line and it tells you: All clear.",
    features: [
      ['New issues', 'Each new Sentry issue lands as one big beat and a heartbeat sound. The pill shows how many are new today, the error type and the file and function it came from. Click it to open the issue.'],
      ['Spikes', "When errors come in at least 4 times faster than usual for the hour (and 10 a minute or more), the heart races and the pill shows the rate and the issue making the noise. At most one alert every 10 minutes."],
      ['All clear', 'An hour with no errors: the beats slow down and flatten into a green line, with a soft chime. It stays green until the next error.'],
      ['Your token stays here', 'Connect with a read-only Sentry personal token (event:read, org:read, project:read). It stays in your Keychain and the app only talks to Sentry, every 30 seconds. EU organizations work too.'],
    ],
    size: '330 KB',
  },
  {
    slug: 'zip',
    name: 'StackD Zip',
    component: 'notch-pocket',
    tile: 'pocket',
    icon: 'a zipper',
    line: 'Drag a folder to the notch: a clean zip without node_modules, .git or .env, and a stop if a live key is going in.',
    about: "The Notch pocket, for your Mac. Drag a folder up to the notch and a black pocket opens to take it. It follows your .gitignore, always leaves out .git, node_modules and .env, and reads every file that goes in for live keys. A zipper closes across with rainbow teeth while it checks; a key jams it in red, with the line it's on, until you leave that file out or zip anyway. Then the saving, big, and the zip is next to your folder and copied, ready to paste in an email or a chat.",
    features: [
      ['Only what belongs', "It follows the project's .gitignore and always leaves out .git, node_modules, .venv, build caches, .DS_Store and .env files (.env.example stays). The pocket shows what goes in and what stays out, and how much lighter the zip is."],
      ['Live keys stop it', 'Every text file that goes in is read for live keys: Stripe, AWS, GitHub, OpenAI, Anthropic, Slack, Google, SendGrid and private keys. One jams the zipper and shows the line it is on, masked. Leave the file out or zip anyway.'],
      ['From the notch', 'Drag a folder or a file close to the notch, or onto the menu bar icon, and drop it. The zip goes next to the folder, is copied to paste anywhere, and you can drag it straight out of the pocket.'],
      ['Nothing leaves your Mac', 'No account and no permissions to give. It only reads the folder you drop, and it never sends anything anywhere.'],
    ],
    size: '360 KB',
  },
  {
    slug: 'contrail',
    name: 'StackD Contrail',
    component: 'contrail',
    tile: 'contrail',
    icon: 'a moving arrow',
    line: 'Your cursor leaves a trail of code behind it, over every app, like a plane in the sky.',
    about: 'The Contrail component, for your whole Mac. Move the cursor and a thin rope of code follows behind it, never in front, and fades about a second after you stop.',
    features: [
      ['Over every app', 'The trail draws above everything, in every Space and in full screen, and never gets in the way of a click.'],
      ['Only behind you', 'It paints only where the cursor has been, and is gone a second after you stop.'],
      ['Pause it', 'Pause and resume it from the menu bar when you need to focus or share your screen.'],
    ],
    size: '110 KB',
  },
  {
    slug: 'snow',
    name: 'StackD Snow',
    component: 'snow-layer',
    tile: 'snow',
    icon: 'a snowflake',
    line: 'Snow that falls on your Mac and settles on top of your windows.',
    about: 'The Snow component, for your desktop. Flakes fall over every app and pile up on the top edges of your windows. Move a window and the snow slides off; close it and the snow falls.',
    features: [
      ['It settles', 'Snow piles up on top of each window and on the Dock, with soft rounded corners.'],
      ['It reacts', 'Move a window and the snow slides off. Close it and its snow falls down.'],
      ['Stop and clear', 'A small button and the menu bar: Stop snowing, Let it snow, Clear snow.'],
      ['No screen recording', 'It only reads where your windows are, never what is in them.'],
    ],
    size: '95 KB',
  },
]
export const MAC_APP = Object.fromEntries(MAC_APPS.map((a) => [a.slug, a])) as Record<MacApp['slug'], MacApp>
// component name in the registry → its app
export const APP_OF: Record<string, MacApp> = Object.fromEntries(MAC_APPS.filter((a) => a.code !== false).map((a) => [a.component, a]))
// the ones that come with StackD Pro (the counts say "all N")
export const PRO_APPS = MAC_APPS.filter((a) => !a.free)

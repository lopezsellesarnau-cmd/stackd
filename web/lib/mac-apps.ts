// The StackD apps for the Mac (StackD Pro): one page each at /mac/<slug>
export type MacApp = {
  slug: 'bot' | 'contrail' | 'snow'
  name: string
  component: string // its web component, in the registry
  tile: string // the store tile that shows its motion
  icon: string // what it shows in the menu bar
  line: string
  about: string
  features: [string, string][]
  size: string
}

export const MAC_APPS: MacApp[] = [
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
      ['Make it yours', 'Nine shapes and six colours, from the menu bar. Drag it anywhere on the screen.'],
    ],
    size: '660 KB',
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
export const APP_OF: Record<string, MacApp> = Object.fromEntries(MAC_APPS.map((a) => [a.component, a]))

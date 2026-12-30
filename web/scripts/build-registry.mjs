// Builds the shadcn registry for stackd.codes from the kit sources (~/StackD/kit).
// Run: node scripts/build-registry.mjs   → writes registry/items/*.json and registry/index.ts
// Commit the output: the site serves it from /r/{name}.json (paid items need a Gumroad licence key).
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const KIT = join(homedir(), 'StackD/kit')
const OUT = new URL('../registry/', import.meta.url).pathname
const SITE = process.env.REGISTRY_SITE || 'https://www.stackd.codes'
const BOT = `${SITE}/r/bot.json`

// Gumroad product IDs (the License key block in each product's Content tab shows it). Gumroad
// won't check a key by the product's URL name, only by this ID.
const PRODUCT_IDS = {
  'bot': 'bzHy86jjfJab3ELXoQvJgQ==',
  'prompt-bar': 'ZrrRcXWObVgM2FNdHluTZQ==',
  'slide-to-pay': 'YzT6bqLyMYwc1_JaaR_Nug==',
  'stat-card': 'vEP00WEn2-9US2vOvHBZGg==',
  'notification-stack': 't0QcPKkRHH2MqrtQ4bBmnQ==',
  'split-flap': 'XyoqnEeTlDTBAnxqf3DXrA==',
  'rotary-dial': 'D807pK7tXldTQ8VuJFQixw==',
  'focus-timer': 'xuHVra4-_pdo18Z1yTfXCw==',
  'bot-login': '5BExo_sJ4rjNpMtbGVueIg==',
  'elastic-tabs': 'tAuUcpWm3_kw-5xifCZlww==',
  'bot-feedback': 'PxiuEGTnW01I1Y0slRWywQ==',
  'command-palette': 'MiRiP7fpx9iqw4BE7_nqZg==',
  'file-drop': 'u_bQNmLWx0xw0LUdLTmElA==',
  'bot-loader': 'ECJsUGLh1TwZoYqu2jmgUw==',
  'otp-input': 'X7x02BQyVKbmO0rHKmauWw==',
  'glass-tiles': 'tkjRb3NZZJLtFmBbYwjYxg==',
  'card-swap': 't_IVviwQT5D1x6Riv17gBQ==',
  'before-after': 'mXS8Arj-gdLXde1EQk7ebg==',
  'voice-memo': 'KQ5LKMi3cWlU8zeGLcJSrw==',
  'world-clock': 'oZB-kMoA9s9FHR1OVBt9jA==',
  'pull-to-refresh': 'KdQFp1EexriX3AE6BTmvAg==',
  'activity-grid': '3J1jvqKnMaXtEk5IJ2JZvg==',
  'toast': 'vUsBWXKOe-heq2HA_YxDnQ==',
  'heat-word': 'ZZjiFSRtYaW3cWsEf0eUfA==',
  'spending-ring': 'y_mnOO1ID-gm0Gx9h7l79Q==',
  'stacked-bars': 's7G0V5flmtu8BinO58qBCw==',
  'dot-morph': 'uKNTGhIuHfZ-S1pmZ4d_-g==',
  'squeeze-button': 'AZH4eLIUQ8Hbc3Pq3EE_Xw==',
  'split-list': 'VSWiXBQ5OEKkQZ3J-CV4Tg==',
  'tape-measure': 'YiETVHiVxun_efJnAYniMA==',
  'label-maker': 'JQKZ30hBtiRAFGFSFnLk6A==',
  'ascii-bot': 'sJvuuap0SAxc3iMaOMfE5A==',
  'radial-menu': '-s4xg9UOsOxt3ZEZf4xdWg==',
  generate: 'eaZAXVCCrSfLjCPEdFyyNA==',
  'image-accordion': 'FuQEX7Y8ljC2y2j7ryCI3Q==',
  'hex-performance': 'FgdZBFfq9LKzOZXJBv-8kg==',
  'hero-card': '-lTUBbHNWxHxJdPY1Ucmgg==',
  'workflow-canvas': 'jVZQ7y-3pkZK2q0gbpUfJA==',
  'jelly-sidebar': '9jH0--F71ltgxrtGACYF8g==',
  'iron-filings': 'FPFMhfjJGRw1ntUueFgPCw==',
  'record-flow': 'gVop8inw_d9caYuLktNeSg==',
  'wheel-picker': 'BRxNsqRMJQgW3sV3T4paPQ==',
  'dotted-globe': 'Jcb0Z3fVy0zhoVPwvzrSxw==',
  'bot-chat': 'O9nbayQJR4iqVurlneznXA==',
  'jelly-folder': 'J5kNwuxWWpTxnYRCNgi8Qw==',
  'live-dashboard': 'GtnVdlK-lKZjxYGBb4ZVCA==',
  'hex-dashboard': 'bKUcNnP0MAMH8QZGzD014g==',
  'chrome-word': 'ldjWu5I5sWHUythp4sSTLw==',
  'bot-cookies': 'YbqkLWGmmceegn7Al8XN5Q==',
  'bot-avatar': 'APHW-nGfDAJki4xotqking==',
  'pixel-promo': 'OdZscCOCl16YNry7L2gibw==',
  'stackd-sounds-free': 'LpSDpQTxBn2P0pPzjsF3pA==',
  'stackd-sounds': 'xNQQwODvhtNt7ERmF3wt4Q==',
  'bot-paywall': 'msCxGLa-UN-KdNX5aY0YCg==',
}

// Release folders named differently from the registry (kit/release/stackd-<folder>)
const RELEASE_DIR = { 'activity-grid': 'activity', 'stackd-sounds': 'sounds', 'stackd-sounds-free': 'sounds-free' }

// name · title · file · free? · Gumroad permalink · uses the Bot? · description
const ITEMS = [
  ['bot', 'Bot', 'Bot.tsx', true, 'stackd', false, 'A round character whose eyes follow the cursor. Four bodies, four kinds of eyes, any colour.'],
  ['prompt-bar', 'AI prompt bar', 'PromptBar.tsx', true, 'prompt_bar', true, 'A prompt bar with attachments, a model menu, a thinking shimmer and a streamed answer. Optional Bot.'],
  ['slide-to-pay', 'Slide to pay', 'SlideToPay.tsx', true, 'slide_to_pay', false, 'Drag to pay, editorial: a thin ruled bar, a square ink handle, the words turn white as the ink passes, then PAID with a receipt number.'],
  ['stat-card', 'Live stat card', 'StatCard.tsx', true, 'stat_card', false, 'A number that counts up, a sparkline and a tooltip.'],
  ['notification-stack', 'Notification stack', 'NotificationStack.tsx', true, 'notification_stack', false, 'Notifications that stack, fan out on hover and swipe away.'],
  ['split-flap', 'Split flap', 'SplitFlap.tsx', false, 'split_flap', false, 'Text on flipping split-flap letters, like an old departures board.'],
  ['rotary-dial', 'Rotary dial', 'RotaryDial.tsx', false, 'rotary_dial', false, 'A knob you turn by dragging in a circle, with stepped ticks and a rubbery end.'],
  ['focus-timer', 'Focus timer', 'FocusTimer.tsx', true, 'focus_timer', true, 'A focus timer in a notch that grows into an island, with the Bot.'],
  ['bot-login', 'Bot login', 'BotLogin.tsx', false, 'bot_login', true, 'A sign-in form with the Bot: it reads your email and looks away from your password.'],
  ['elastic-tabs', 'Elastic tabs', 'ElasticTabs.tsx', true, 'Elastictabs', false, 'Tabs whose highlight stretches like elastic between options.'],
  ['bot-feedback', 'Bot feedback', 'BotFeedback.tsx', false, 'feedback', true, 'A rating set like a page: the Bot reacts as you move along five big numerals, a ruled comment line, and a RECEIVED stamp with the score.'],
  ['command-palette', 'Command palette', 'CommandPalette.tsx', false, 'command_palette', true, 'A ⌘K palette with fuzzy search, pages, shortcuts and light and dark themes.'],
  ['file-drop', 'File drop', 'FileDrop.tsx', true, 'file_drop', true, 'A dropzone where the Bot eats your files, with upload progress, retry and limits.'],
  ['bot-loader', 'Bot loader', 'BotLoader.tsx', true, 'bot_loader', true, 'A multi-step loader where the Bot reads, thinks or works: the step in thin type, one hairline for the whole task, an index with the time of each step, a DONE stamp.'],
  ['otp-input', 'OTP input', 'OtpInput.tsx', true, 'otp_input', true, 'A one-time code input with paste, resend timer and error states.'],
  ['glass-tiles', 'Glass tiles', 'GlassTiles.tsx', true, 'glass_tiles', true, 'Drag over a picture to cover it with glass tiles, and save it as a PNG.'],
  // off (4 dec 2026, too close to Bencho)   ['card-swap', 'Card swap', 'CardSwap.tsx', false, 'card_swap', false, 'A stack of pictures in depth you press or fling to the back.'],
  // off (4 dec 2026, too close to Bencho)   ['before-after', 'Before / after', 'BeforeAfter.tsx', false, 'before_after', false, 'Compare two pictures with a jelly line you drag.'],
  // off (4 dec 2026, too close to Bencho)   ['voice-memo', 'Voice memo', 'VoiceMemo.tsx', false, 'voice_memo', true, 'Trim a voice note. The Bot says it, and Save sends a ring of light through the card.'],
  ['world-clock', 'World clock', 'WorldClock.tsx', true, 'world_clock', false, 'A clock per city. Drag one minute hand and every clock turns with it, to find a time that works for everyone.'],
  ['pull-to-refresh', 'Pull to refresh', 'PullToRefresh.tsx', true, 'pull_to_refresh', true, 'Pull a list down and a strand of ink snaps into the Bot, which turns round while your refresh runs.'],
  ['activity-grid', 'Activity', 'ActivityGrid.tsx', false, 'activity', false, 'A grid of days, darker for busier ones, with a lens under the cursor. Switch to 3D and every day rises into a bar.'],
  // off (4 dec 2026, too close to Bencho)   ['heat-word', 'Heat word', 'HeatWord.tsx', false, 'heat_word', false, 'A word in solid ink that melts under the cursor: strokes swell, fuse and glow. Or the Bot, or dots.'],
  // off (4 dec 2026, too close to Bencho)   ['spending-ring', 'Spending ring', 'SpendingRing.tsx', false, 'spending_ring', false, 'Where the money went, as a ring of liquid ink pills. Hover to read one, tap to leave it out and the ring flows closed.'],
  // off (4 dec 2026, too close to Bencho)   ['stacked-bars', 'Stacked bars', 'StackedBars.tsx', false, 'ptmot', false, 'A traffic card with a stacked bar per day. Run along it and the column opens to show the breakdown. Day / Week regrows the bars in a wave.'],
  // off (4 dec 2026, too close to Bencho)   ['dot-morph', 'Dot morph', 'DotMorph.tsx', false, 'dot_morph', false, 'A swarm of dots that holds a shape. The cursor stirs it, a tap spins a whirlpool and the dots curl into the next shape.'],
  ['squeeze-button', 'Squeeze button', 'SqueezeButton.tsx', true, 'squeeze_button', true, 'Words in ink blocks that squeeze each other on hover; click and they slide into one block with the Bot saying Sent.'],
  ['split-list', 'Split list', 'SplitList.tsx', true, 'split_list', false, 'A list split down the middle that parts around the cursor like a lens and turns bold there.'],
  ['tape-measure', 'Tape measure', 'TapeMeasure.tsx', true, 'tape_measure', true, 'A slider you pull like a real tape measure: it whips back when you let go, or stays with the lock on. The Bot is the hub.'],
  ['label-maker', 'Label maker', 'LabelMaker.tsx', true, 'label_maker', true, 'A tag input like a shop\'s label printer: the Bot stands by a thin ruled machine, letters print onto the strip, Enter cuts it and it hangs on a rail as a clothing tag.'],
  ['ascii-bot', 'ASCII Bot', 'AsciiBot.tsx', true, 'ascii_bot', true, 'The Bot as a halftone of ink dots that turn into characters under the cursor and cool back along the trail.'],
  ['radial-menu', 'Radial menu', 'RadialMenu.tsx', false, 'radial_menu', true, 'A round menu cut like a citrus around the Bot: segments fill like jelly when pointed at and open into their own rings.'],
  ['generate', 'Generate', 'Generate.tsx', false, 'generate', true, 'A picture forming like a generated image, with the Bot as the loader in the pill; a failure dries the haze into ink dots.'],
  // off (4 dec 2026, too close to Bencho)   ['image-accordion', 'Image accordion', 'ImageAccordion.tsx', true, 'image_accordion', false, 'Pictures that share one fixed frame: the one you point at opens on a jelly spring and the rest give up the room. Grid, rows or columns.'],
  ['hex-performance', 'Hex performance', 'HexPerformance.tsx', true, 'hex_performance', false, 'A honeycomb heatmap card for dashboards: hexagons with soft corners, a jelly legend that lights one stat, and spongy motion.'],
  ['hero-card', 'Hero card', 'HeroCard.tsx', true, 'hero_card', false, 'A mobile hero with a living picture: a breathing halo, a pixel gradient that sharpens where you touch, or colour behind reeded glass.'],
  ['workflow-canvas', 'Workflow canvas', 'WorkflowCanvas.tsx', false, 'workflow_canvas', true, 'An automation canvas: drag nodes on jelly wires, press Run and the Bot rides them from node to node; conditions branch green or red.'],
  ['jelly-sidebar', 'Jelly sidebar', 'JellySidebar.tsx', true, 'jelly_sidebar', true, 'An app side menu that moves like jelly: it folds to a rail on a spring, and an ink blob stretches to the item you pick. Groups, counts and the Bot as the avatar.'],
  ['record-flow', 'Record flow', 'RecordFlow.tsx', false, 'record_flow', false, 'Pictures in a dark tray in real 3D, like records in a crate: drag or flick through them, a row or a column, square or wide cards.'],
  ['wheel-picker', 'Wheel picker', 'WheelPicker.tsx', true, 'wheel_picker', false, 'A quiet picker wheel in thin type between two hairlines, with a tick ruler that turns with it: flick, soft landing, loops for hours and minutes, text or icons.'],
  ['dotted-globe', 'Dotted globe', 'DottedGlobe.tsx', false, 'dotted_globe', false, 'Where your users are, on a world of dots: the land rises into 3D hills where they gather; drag, pinch to zoom, click a city to turn to it. Map built in.'],
  ['bot-chat', 'Bot chat', 'BotChat.tsx', true, 'bot_chat', true, 'A chat where the Bot listens: it watches you type, looks up while it thinks, its mouth moves as the answer streams in and its face takes the mood. Plug in any AI with onSend.'],
  ['jelly-folder', 'Jelly folder', 'JellyFolder.tsx', false, 'jelly_folder', false, 'A soft folder for dashboards: drop files and they fly in along an arc, the flap opens and the folder squashes like a sponge; papers fan out on hover.'],
  // replaced by Atelier (9 dec 2026)   ['live-dashboard', 'Live dashboard', 'LiveDashboard.tsx', true, 'live_dashboard', true, 'A whole dashboard that feels alive: rolling stat cards, a streaming chart, the Dotted globe, a live feed, deploys by day and the Jelly sidebar; lays itself out from phone to desktop.'],
  ['atelier', 'Atelier', 'AtelierDashboard.tsx', true, 'atelier', false, 'A clothing store dashboard laid out like a fashion magazine, and alive: takings that roll digit by digit, live orders with their garment, size and city, bestsellers and cities that slide past each other, stock by size that fades as it sells, sales by hour against yesterday. Phone to desktop.'],
  ['bot-avatar', 'Bot avatar', 'BotAvatar.tsx', true, 'bot_avatar', true, 'A profile picture uploader set like a portrait: the Bot stands in for you between crop marks, the photo is uncovered, drag and pinch to crop, Save gives a square JPEG, WebP or PNG.'],
  ['bot-cookies', 'Bot cookies', 'BotCookies.tsx', true, 'bot_cookies', true, 'A cookie banner where the cookie is the consent: chips for each kind you allow, the Bot eats it on Accept all; jelly switches, remembers the choice and calls onChoice.'],
  ['chrome-word', 'Chrome word', 'ChromeWord.tsx', false, 'chrome_word', false, 'A shape in flat grey that melts into chrome or a heat map under the cursor, in hard bands from rim to core; the Bot, a word or three more shapes.'],
  ['hex-dashboard', 'Hex dashboard', 'HexDashboard.tsx', true, 'hex_dashboard', true, 'A store dashboard in ink: a live funnel shoppers flow through, a hexagon radar you rearrange by drag, traffic sources, sales by hour and revenue by plan; lays itself out from phone to desktop.'],
  ['pixel-promo', 'Pixel promo', 'PixelPromo.tsx', false, 'pixel_promo', false, 'A discount badge made of pixels, each one filled with halftone dots: it builds itself row by row, and a halftone lens follows your cursor.'],
  // the sounds in one file: no page of their own (each sound has one, below), but agents and the paywall install them
  ['stackd-sounds-free', 'StackD Sounds (free)', 'soundsFree.ts', true, 'stackd_sounds_free', false, 'The five free StackD sounds made with Web Audio, no audio files: boop, blink, blob, yep and nope. Off until the user turns them on; pitch and volume per use.'],
  ['stackd-sounds', 'StackD Sounds', 'sounds.ts', false, 'stackd_sounds', false, 'Every StackD interface sound made with Web Audio (boop, blob, yep, nope, whee, fly, oof, page, yay, hmm, psst, rainbow and more), and a band of twelve that play music (pluck, choir, bwah, growl, glass, tok, whistle, drop and zap play any note; boots, kah and tss are the drums), plus WAV files. Same API as the free five.'],
  ['lava-lines', 'Lava lines', 'LavaLines.tsx', false, 'lava_lines', false, 'A word, a circle or a person in rows of small rounded bars, painted in liquid chrome or a colour map that moves like lava under glass; the cursor stirs it.'],
  ['bot-fury', 'Bot Fury', 'BotFury.tsx', false, 'bot_fury', false, 'The StackD Bot as a real 3D character with short fur, like a cat\'s: ten bodies, any colour, flat eyes painted into the coat. It looks at your cursor, leans as it turns, hops when clicked and draws nothing while still.'],
  ['model-sheet', 'Model sheet', 'ModelSheet.tsx', false, 'model_sheet', false, 'Any 3D model (.glb) on an architect\'s drawing sheet: a thin frame, the sheet number and a title block with name, place, date and notes. It turns slowly by itself, drag to turn and pinch to zoom. Unlit like the AI 3D tools\' own view, with a soft contact shadow; paper, white or ink.'],
  ['contrail', 'Contrail', 'Contrail.tsx', false, 'contrail', false, 'A cursor trail made of code: small coloured blocks stack into a staircase behind the cursor, like the line a plane draws in the sky, and fold shut a second later. An arrow that points the way you move, your own lines and colours, one section or the whole page.'],
  ['snow-layer', 'Snow', 'SnowLayer.tsx', false, 'snow', false, 'Snow that falls over the page and settles on your interface: mark any element with data-snow and a soft drift builds on its top edge, following its corners; move it fast and the snow slides off.'],
  ['editorial-hero', 'Editorial hero', 'EditorialHero.tsx', true, 'editorial_hero', false, 'A shop\'s first screen: a giant pale word, mono labels and a black and white mosaic. Coordinates follow the cursor, a live caption names the picture you point at, the mosaic slides as you scroll and [+] flies the pictures into a Density grid.'],
  ['size-guide', 'Size guide', 'SizeGuide.tsx', true, 'size_guide', false, 'Which size, editorial: height and weight on two tape measures, the fit you like, and the size rolls huge and thin to the one that suits you; a frame slides along the size chart.'],
  ['fit-preview', 'Fit preview', 'FitPreview.tsx', false, 'fit_preview', false, 'A T-shirt of real fabric on a hanger, drawn from its measurements: pick a size and it grows with tailor lines in cm; drag it and it turns to show the back.'],
  ['fold', 'Fold', 'Fold.tsx', true, 'fold', false, 'A T-shirt that folds itself like a shop assistant does it (sides with their sleeves behind, the bottom half up) and is laid on a pile in its colour; tap the pile to unfold the top one. Autoplay loops it, for a shop window or a video.'],
  ['lookbook', 'Lookbook', 'Lookbook.tsx', false, 'lookbook', false, 'A printed lookbook you turn with your finger: a real page curl from any corner, bound at the spine, with magazine spreads (a huge serif name, a close-up, reference and price, the picture full bleed). Pass your own pictures.'],
  ['swatch-fan', 'Swatch fan', 'SwatchFan.tsx', false, 'swatch_fan', false, 'A fan of colour chips on a pin: it springs open, chips lift under the finger, and the one you pick is pulled out and flips to show the colour with its hex and RGB. A colour or variant picker.'],
  ['workspace-setup', 'Workspace setup', 'WorkspaceSetup.tsx', true, 'workspace_setup', false, 'An onboarding with no form: the questions sit inside the empty app and each answer builds its part. The name flies into the sidebar, the colour spreads like ink, the team flips in like coins, the panels drop into the grid; a phone layout with a bottom sheet.'],
  ['sale-card', 'Sale card', 'SaleCard.tsx', true, 'sale_card', false, 'A sale as a bank card: the business where the number goes, the amount big where VISA goes, today\'s sales by hour. It drops in on a hinge, floats and tilts toward the cursor; a new amount rolls like an odometer.'],
  ['notch-pocket', 'Notch pocket', 'NotchPocket.tsx', true, 'notch_pocket', false, 'A black pocket that hangs from the top like the notch: drag a folder close and it opens, drop it and a zipper closes across with rainbow teeth while files go in as rows and what stays out as chips. A live key jams the zipper in red with the line it is on, until you choose.'],
  ['pulse-pill', 'Pulse pill', 'PulsePill.tsx', true, 'pulse_pill', false, 'A heart monitor in a pill: a flat line with sharp beats that follows your error rate. A new error is one big beat, a spike makes it race, all clear turns it into a steady green line; it opens with a spring to show the count and the error.'],
  ['rolling-status', 'Rolling status card', 'RollingStatus.tsx', true, 'rolling_status', false, 'One card for something that runs, like a deploy or a CI run: it drops in on a hinge, each new step rolls the big word like an odometer, and it turns green or red at the end.'],
  ['order-tracker', 'Order tracker', 'OrderTracker.tsx', true, 'order_tracker', false, 'Where an order is, editorial: the status in big thin type, the steps on a thin line that draws itself to the step and takes each date, a Delivered stamp, the items and the tracking number with Copy.'],
  ['product-page', 'Product page', 'ProductPage.tsx', true, 'product_page', false, 'One product, editorial: pictures in a column, details beside them. The size you pick stretches into the Add button and shrinks to a tick; another colour wipes down like a curtain; the picture counter rolls.'],
  ['density-grid', 'Density grid', 'DensityGrid.tsx', true, 'density_grid', false, 'A product listing with one control, how many columns: 1 is a lookbook, 2 and 4 the shop, 8 a contact sheet. Every picture travels to its new place in a wave and the one you look at stays still; dial, + / − or pinch.'],
  ['bag-drop', 'Bag drop', 'BagDrop.tsx', false, 'bag_drop', false, 'A small shop, editorial: tall product columns and the bag in the header. Drag a picture to the bag (it grows to show where) or Add; open the bag, Pay, and a paper ticket prints.'],
  ['bot-paywall', 'Bot paywall', 'BotPaywall.tsx', false, 'bot_paywall', false, 'A paywall with plans as square picture cards in a flow that tilt toward the cursor, an ASCII Bot that changes shape with the plan and Pixel promo savings. Desktop and mobile layouts.'],
]

// Every sound is an item of its own, with its page and download (README, sounds.ts and its WAV, from
// kit/release/stackd-sound-<name>). They all install as sounds.ts: the free ones get the free five, the others
// every sound. Older Gumroad keys for the sounds pack still unlock the paid ones.
const FREE_SOUNDS = ['boop', 'blink', 'blob', 'yep', 'nope']
const SOUND_INFO = [...readFileSync(join(KIT, 'src/components/SoundCard.tsx'), 'utf8').matchAll(/^  (\w+): \{ label: '([^']+)', about: '([^']+)' \},$/gm)]
for (const [, n, label, about] of SOUND_INFO) {
  const free = FREE_SOUNDS.includes(n)
  ITEMS.push([`sound-${n}`, `${label} sound`, free ? 'soundsFree.ts' : 'sounds.ts', free, `sound_${n}`, false, `${about.replace(/^./, (c) => c.toUpperCase())}. A StackD interface sound made with Web Audio, no audio file to load, plus its WAV.`])
  if (!free) PRODUCT_IDS[`sound-${n}`] = PRODUCT_IDS['stackd-sounds']
}
if (SOUND_INFO.length < 27) throw new Error(`only ${SOUND_INFO.length} sounds found in SoundCard.tsx`)

const read = (f) => {
  const src = readFileSync(join(KIT, 'src/components', f), 'utf8')
  return src.startsWith("'use client'") ? src : `'use client'\n\n${src}`
}
const file = (name, content, extra = {}) => ({ path: `registry/stackd/${name}`, type: 'registry:component', target: `components/stackd/${name}`, content, ...extra })

rmSync(join(OUT, 'items'), { recursive: true, force: true })
mkdirSync(join(OUT, 'items'), { recursive: true })

const index = []
for (const [name, title, f, free, permalink, bot, description] of ITEMS) {
  // the free sounds install as sounds.ts too, so moving up to all of them is replacing one file
  const files = [file(f === 'soundsFree.ts' ? 'sounds.ts' : f, read(f))]
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:component',
    title,
    description,
    author: 'StackD <https://stackd.codes>',
    dependencies: [],
    registryDependencies: bot ? [BOT] : [],
    files,
    meta: { free, price: free ? 0 : 7, gumroad: `https://arnolop.gumroad.com/l/${permalink}` },
  }
  if (name === 'prompt-bar') {
    // The ready Next.js route that streams Claude's answer
    files.push(file('route.ts', readFileSync(join(KIT, 'release/stackd-prompt-bar/app/api/chat/route.ts'), 'utf8'),
      { type: 'registry:file', target: 'app/api/chat/route.ts' }))
    item.dependencies.push('@anthropic-ai/sdk')
  }
  if (name === 'bot-paywall') {
    // its pieces are items of their own: the ASCII Bot (and the Bot), Pixel promo and the free sounds
    item.type = 'registry:block'
    item.registryDependencies.push(...['ascii-bot', 'pixel-promo', 'stackd-sounds-free'].map((n) => `${SITE}/r/${n}.json`))
  }
  if (name === 'bot-fury') item.dependencies.push('three') // three.js draws it
  if (name === 'model-sheet') item.dependencies.push('three') // three.js draws it
  if (name === 'bag-drop') {
    // it plays the StackD sounds: the file comes with it
    files.push(file('sounds.ts', read('sounds.ts')))
  }
  if (name === 'editorial-hero') {
    // [+] opens a Density grid, so the grid comes with it
    item.registryDependencies.push(`${SITE}/r/density-grid.json`)
  }
  if (name === 'lava-lines') {
    // it paints with Chrome word's tables, so Chrome word comes with it
    item.registryDependencies.push(`${SITE}/r/chrome-word.json`)
  }
  if (name === 'hex-dashboard') {
    // the template: the sidebar is an item of its own (the Bot comes in with registryDependencies already)
    item.type = 'registry:block'
    item.registryDependencies.push(`${SITE}/r/jelly-sidebar.json`)
  }
  if (name === 'live-dashboard') {
    // the template: its own chart and feed come with it, the other pieces are items of their own
    files.push(file('LiveChart.tsx', read('LiveChart.tsx')), file('LiveFeed.tsx', read('LiveFeed.tsx')))
    item.type = 'registry:block'
    item.registryDependencies.push(...['stat-card', 'jelly-sidebar', 'dotted-globe'].map((n) => `${SITE}/r/${n}.json`))
  }
  writeFileSync(join(OUT, 'items', `${name}.json`), JSON.stringify(item, null, 2) + '\n')
  // The README from the release zip: how to use it and every prop (the MCP server sends it to agents)
  const readme = readFileSync(join(KIT, 'release', `stackd-${RELEASE_DIR[name] ?? name}`, 'README.md'), 'utf8')
  index.push({ name, title, description, free, permalink, productId: PRODUCT_IDS[name] ?? '', readme })
}

// What the route needs: every item, imported statically so the server bundle carries it
const ts = `// Generated by scripts/build-registry.mjs. Don't edit by hand.
${index.map((i, n) => `import i${n} from './items/${i.name}.json'`).join('\n')}

export type RegistryEntry = { name: string; title: string; description: string; free: boolean; permalink: string; productId: string; readme: string; item: unknown }

export const REGISTRY: Record<string, RegistryEntry> = {
${index.map((i, n) => `  '${i.name}': { name: '${i.name}', title: ${JSON.stringify(i.title)}, description: ${JSON.stringify(i.description)}, free: ${i.free}, permalink: '${i.permalink}', productId: '${i.productId}', readme: ${JSON.stringify(i.readme)}, item: i${n} },`).join('\n')}
}
`
writeFileSync(join(OUT, 'index.ts'), ts)
console.log(`${index.length} items → registry/items (${index.filter((i) => i.free).length} free)`)
const missing = index.filter((i) => !i.free && !i.productId).map((i) => i.name)
if (missing.length) console.log(`No Gumroad product ID yet (paid installs refused): ${missing.join(', ')}`)

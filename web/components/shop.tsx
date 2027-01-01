'use client'

/**
 * StackD Components: the shop (10 nov 2026).
 * Full screen: a filter panel on the left, and a 4-column grid of rounded tiles with empty
 * cells between them (Flow reference). Each tile is a live component you can try before
 * opening it. On a phone: the filters scroll across the top and the tiles are a full-width list.
 * Its own type, system sans in sentence case, not the editorial mono of the old studio page.
 * Since 10 nov 2026 this shop is the whole of stackd.codes; the developer side lives on arnau-lopez.com.
 * The dark tiles are stand-ins until there are more components.
 */

import Image from 'next/image'
import Link from 'next/link'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Bot, EYES, SHAPES, type BotEyes, type BotShape } from './kit/bot'
import { MacBotDesktop } from './mac-bot-desktop'
// Bot Fury pulls in three.js: loaded on its own, only in the browser, so the store doesn't carry it
const BotFury = dynamic(() => import('./kit/bot-fury').then((m) => m.BotFury), { ssr: false })
// Model sheet pulls in three.js too: same, loaded on its own
const ModelSheet = dynamic(() => import('./kit/model-sheet').then((m) => m.ModelSheet), { ssr: false })
import { MacRadialDesktop } from './mac-radial-desktop'
import { MacDarkroomDesktop } from './mac-darkroom-desktop'
import { MacBunnyDesktop } from './mac-bunny-desktop'
import { MacGardenDesktop } from './mac-garden-desktop'
import { MacTokensDesktop } from './mac-tokens-desktop'
import { MacDockDesktop } from './mac-dock-desktop'
import { MacCastDesktop } from './mac-cast-desktop'
import { MacPlatesDesktop } from './mac-plates-desktop'
import { MacFinishDesktop } from './mac-finish-desktop'
import { MacShipDesktop, StatusDemo } from './mac-ship-desktop'
import { MacSaleDesktop, SaleDemo } from './mac-sale-desktop'
import { MacErrorsDesktop, ErrorsDemo } from './mac-errors-desktop'
import { MacZipDesktop, ZipDemo } from './mac-zip-desktop'
import { MAC_APPS, PRO_APPS } from '@/lib/mac-apps'
import { PromptBar } from './kit/prompt-bar'
import { SlideToPay } from './kit/slide-to-pay'
import { StatCard } from './kit/stat-card'
import { NotificationStack, type Note } from './kit/notification-stack'
import { SplitFlap } from './kit/split-flap'
import { RotaryDial } from './kit/rotary-dial'
import { FocusTimer } from './kit/focus-timer'
import { BotLogin } from './kit/bot-login'
import { ElasticTabs } from './kit/elastic-tabs'
import { BotFeedback } from './kit/bot-feedback'
import { CommandPalette, type CommandItem } from './kit/command-palette'
import { FileDrop, type SampleFile } from './kit/file-drop'
import { BotLoader, type LoaderStep } from './kit/bot-loader'
import { OtpInput } from './kit/otp-input'
import { GlassTiles } from './kit/glass-tiles'
import { CardSwap, type SwapCard } from './kit/card-swap'
import { BeforeAfter } from './kit/before-after'
import { VoiceMemo } from './kit/voice-memo'
import { WorldClock } from './kit/world-clock'
import { PullFeed } from './pull-feed'
import { ActivityGrid } from './kit/activity-grid'
import { HeatWord, type HeatShape } from './kit/heat-word'
import { SpendingRing } from './kit/spending-ring'
import { StackedBars } from './kit/stacked-bars'
import { DotMorph } from './kit/dot-morph'
import { SqueezeButton } from './kit/squeeze-button'
import { SplitList } from './kit/split-list'
import { TapeMeasure } from './kit/tape-measure'
import { LabelMaker } from './kit/label-maker'
import { AsciiBot, type AsciiGlyphs } from './kit/ascii-bot'
import { RadialMenu, type RadialItem, type RadialIcon } from './kit/radial-menu'
import { Generate, type GenerateImage } from './kit/generate'
import { ImageAccordion, type AccordionImage, type AccordionLayout } from './kit/image-accordion'
import { HexPerformance, demoCells, type HexRange } from './kit/hex-performance'
import { HeroCard, type HeroArt } from './kit/hero-card'
import { WorkflowCanvas, type FlowEdge, type FlowNode } from './kit/workflow-canvas'
import { JellySidebar, type SidebarItem } from './kit/jelly-sidebar'
import { WheelPicker, type WheelItem } from './kit/wheel-picker'
import { DottedGlobe, GLOBE_ARCS } from './kit/dotted-globe'
import { BotChat } from './kit/bot-chat'
import { JellyFolder } from './kit/jelly-folder'
import { AtelierDashboard } from './kit/atelier'
import { Lookbook } from './kit/lookbook'
import { SwatchFan } from './kit/swatch-fan'
import { HexDashboard } from './kit/hex-dashboard'
import { ChromeWord, type ChromeShape, type ChromeMaterial } from './kit/chrome-word'
import { BotCookies } from './kit/bot-cookies'
import { BotAvatar } from './kit/bot-avatar'
import { SnowLayer } from './kit/snow-layer'
import { Contrail } from './kit/contrail'
import { LavaLines, type LavaPaint, type LavaShape } from './kit/lava-lines'
import { BagDrop } from './kit/bag-drop'
import { DensityGrid, type DensityProduct } from './kit/density-grid'
import { ProductPage, type ProductInfo } from './kit/product-page'
import { OrderTracker, type OrderItem, type OrderStep } from './kit/order-tracker'
import { SizeGuide } from './kit/size-guide'
import { FitPreview } from './kit/fit-preview'
import { Fold } from './kit/fold'
import { WorkspaceSetup } from './kit/workspace-setup'
import { EditorialHero } from './kit/editorial-hero'
import { SnowPreview, type SnowMode } from './snow-preview'
import { SoundOrb } from './kit/sound-orb'
import { SoundPlayer } from './kit/sound-player'
import { BotBand } from './bot-band'
import { SOUND_INFO, FREE_SOUNDS, BAND, PLAYS_NOTES } from './kit/sound-card'
import { SOUND_NAMES, type SoundName } from './kit/sounds'
import { PixelPromo } from './kit/pixel-promo'
import { BotPaywall, PAYWALL_DEMO } from './kit/bot-paywall'
import { RecordFlow, type FlowPicture } from './kit/record-flow'
import { useLanguage } from './language-context'
import { StackdTop, type TopComponent } from './stackd-top'
import { SiteHeader } from './site-header'
import { EmailGate, GetFiles } from './get-files'

const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Helvetica Neue", Arial, sans-serif'

const COPY = {
  en: {
    title: 'Components',
    intro: 'Interface components with the Figma file and the React code. Try them right here.',
    categories: 'Categories',
    all: 'All',
    free: 'Free',
    soon: 'Coming soon',
    by: 'Made by Arnau López',
    open: 'Open',
    close: 'Close',
    shape: 'Shape',
    eyes: 'Eyes',
    color: 'Colour',
    botAbout: 'A bot whose eyes follow the cursor. The eyes sit on a sphere, so it looks round as it turns. Nine shapes, four kinds of eyes, any colour. Click it and it squashes and smiles.',
    furyAbout: 'The StackD Bot as a real 3D character with short fur, like a cat\'s. Every hair is drawn, combed in one direction, darker at the root and lighter at the tip. Ten bodies and any colour, with flat eyes painted into the coat. It turns to look at your cursor, leans as it turns and hops when you click it. Nothing is drawn while it is still. Comes with the 3D Bot in StackD Bot for Mac.',
    furyIncludes: ['React + three.js code, one canvas, transparent', 'Ten bodies and any colour', 'Follows the cursor on the page or in its box, or looks around by itself', 'StackD Bot for Mac: the 3D Bot on your desktop'],
    sheetAbout: 'Any 3D model on an architect\'s drawing sheet: a thin black frame, the sheet number in the corner and a title block with the name, place, date and notes, like a printed plan. The model turns slowly by itself; drag to turn it, pinch or scroll to zoom. Unlit by default, like the Unlit view of AI 3D tools (Tripo, Meshy): only the model\'s own colours, with a soft shadow under it. Made for architects, product designers and anyone with a .glb to show.',
    sheetIncludes: ['React + three.js code, loads .glb and .gltf (Draco too)', 'Paper, white or ink, with the title block at the side or at the bottom', 'Unlit or lit, contact shadow, its own turn speed', 'turn(t) to record a video that loops, frame by frame'],
    sheetTheme: 'Sheet',
    sheetLight: 'Light',
    includes: ['Figma file with every pose', 'React + Tailwind code, no other libraries', 'Respects reduced motion'],
    promptAbout: 'A chat input for AI products. It grows as you write, takes files, lets you pick a model, shows a thinking shimmer and streams the answer. The Bot can sit beside it as the assistant\'s face. Try it here.',
    promptIncludes: ['Figma file, desktop and mobile', 'React + Tailwind code, with the Bot', 'Works with any AI: Claude, GPT, your own', 'A ready /api/chat route for Next.js'],
    payAbout: 'A slide-to-confirm bar for checkouts, editorial: a thin ruled bar with a square ink handle and the amount in mono. Drag it to the end and the ink follows, turning the words white as it passes. A fine line runs while your payment works, then it reads PAID with a receipt number. Let go early and it slides back; if the payment fails it says DECLINED and shakes once.',
    payIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Works with mouse, touch and keyboard', 'Plug in any payment with one promise'],
    squeezeAbout: 'A button made of words, each in its own ink block, and one block holds the Bot. Move over one and it swells while the others get squeezed: a block squeezed too thin turns its word on its side. Click and the blocks run together like ink, the Bot pops out smiling with "Sent", and it splits back into the words.',
    squeezeIncludes: ['Figma file with every state', 'React + Tailwind code and the StackD Bot', 'Your words, the Bot in any block or none', 'One real button: keyboard and screen readers'],
    statAbout: 'A stat card for dashboards. The number counts up and the line draws itself in. Run along the line and the number follows you. In live mode a new point arrives and the old line flows into the new one.',
    statIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Works with mouse, touch and keyboard', 'Plug in your own data, or a live feed'],
    live: 'Live',
    notifyAbout: 'A stack of notifications. The newest sits in front and the older ones peek out behind. Hover and the pile opens into a list. Swipe one sideways to dismiss it, or let it close by itself.',
    notifyIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Swipe, tap, mouse and keyboard', 'White and black versions'],
    notify: 'Notify',
    saleAbout: 'A sale as a bank card: your business where the card number goes, the amount big where VISA goes, today\'s sales by hour along the bottom. It drops in on a hinge and floats, tilting toward your cursor with a sheen of light. A new amount rolls in like an odometer. The card of the StackD Sale Mac app.',
    pulseAbout: 'A heart monitor in a small black pill: a flat line with sharp beats, slow and small while all is calm, quicker the busier things get. A new error is one big beat and the pill opens with a spring and a red light on its edge, with the count big and where it threw. A spike makes the heart race; all clear slows it into a steady green line. The pill of the StackD Errors Mac app.',
    pulseIncludes: ['React code on one canvas, no other libraries', 'New, spike and all clear moments', 'Opens with a spring from its top right corner', 'Draws only on screen, 30 fps at rest'],
    pocketAbout: 'A black pocket that hangs from the top like the notch. Drag a folder close and it opens with an open zipper; drop it and the pocket grows into a card: the zipper closes across with rainbow teeth and a pull tab that swings, a bar shows what goes in, files go in as rows and what stays out as chips. A live key jams the zipper in red, with the line it is on, until you choose. The pocket of the StackD Zip Mac app.',
    pocketIncludes: ['React code on one canvas, no other libraries', 'Hover, checking, key found and done moments', 'Your files, sizes and keys as props', 'Draws only while it moves'],
    saleIncludes: ['React + Tailwind code, no other libraries', 'Drops in on a hinge, floats and tilts', 'Amount and total that roll like an odometer', 'Today\'s sales by hour, any currency'],
    statusAbout: 'One card for something that runs: a deploy, a CI run, an export. It comes down once, hinged at the top like it drops from the menu bar. After that each new step only rolls the big word, letter by letter like an odometer, and at the end the card turns green or red. The card of the StackD Ship Mac app.',
    statusIncludes: ['React + Tailwind code, no other libraries', 'Letters that roll like an odometer', 'Drops in on a hinge, folds back up', 'Running, success, failed and canceled'],
    flapAbout: 'Text on little tiles that flip like an old departure board. Each tile runs through the letters on its way to the new one, and the change rolls across the board. For prices, counters, launch dates and headlines. Type to try it.',
    flapIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Letters, numbers, €, $, £ and punctuation', 'White and black versions'],
    typeHere: 'Type something',
    loginAbout: 'A sign-in card with the Bot. It follows your cursor, reads along as you type your email, turns away while you type the password and peeks if you show it. It smiles when you are in and shakes its head when the password is wrong. Try it: the password is stackd.',
    loginIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Works with any sign-in: return true or false', 'Keyboard, screen readers and password managers'],
    timerAbout: 'A focus timer with the Bot. A small pill that opens into a panel as one smooth object: the Bot grows into the corner, the time travels beside it and the ticks arrive last. The Bot watches the time, follows your cursor and smiles when you are done. Comes as a phone island and as a laptop notch that opens on hover.',
    timerIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Island and laptop notch versions', 'Mouse, touch and keyboard'],
    tabsAbout: 'Tabs with an indicator that moves like a drop. The front edge leaves first and the back one catches up, so it stretches on the way and lands with a small wobble. Grab it and drag: it follows your finger, gives like rubber at the ends and drops on the nearest tab. The text changes colour right at its edge.',
    tabsIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Mouse, touch and keyboard, works with screen readers', 'Labels, icons or both, any colour'],
    show: 'Show',
    labels: 'Labels',
    feedbackAbout: 'A rating set like a page: the Bot as the figure, the question in big thin type and five large numerals between hairlines. Move along them and the Bot\'s face changes with you, from droopy lids on a 1 to happy on a 5, while a rule slides under your number and its word shows below. Pick one and a ruled comment line opens; send it and a RECEIVED stamp lands with the score.',
    feedbackIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Works with any backend: one onSubmit', 'Mouse, touch and keyboard, works with screen readers'],
    paletteAbout: 'The ⌘K menu. Type a few letters and it finds the command, even out of order: "nwprj" gets you New project. Commands come in groups, with your recent ones on top, and some open a page of their own. The Bot is the search icon: it watches the row you are on, looks sad when nothing matches and smiles when a command runs. Try it, and press ⌘K.',
    paletteIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Keyboard first, works with screen readers', 'As a pop-up on ⌘K or inline, any colour'],
    pressK: 'Open as a pop-up · ⌘K',
    dropAbout: 'A file dropzone with the Bot. Bring a file near and it opens its mouth; let go and the file is pulled in, the Bot chews, and the upload appears below with a rolling percentage. Images get a thumbnail. Too big? It shakes its head, and if you keep trying it starts answering back. Try the files on the tray.',
    loaderAbout: 'A loader where the Bot does the work you are waiting for: it reads, thinks, works or waits, step by step. The step\'s name is set in big thin type, letter by letter; one hairline fills along the whole task with a small square at its end, and an index lists the steps with the time each one took. Done: happy eyes and a DONE stamp with the total time. Error: it frowns, the step is struck out, and Retry. A card and an inline row.',
    loaderIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Exact progress or a moving run of ink', 'Card and inline row, works with screen readers'],
    progressLabel: 'Progress',
    known: 'Known',
    otpAbout: 'A one-time code input with the Bot. Its eyes follow the box you are typing in, and a pasted code drops in digit by digit. When the last box is filled it checks by itself while the boxes ripple. Right: the boxes turn green and the Bot is happy. Wrong: the row shakes and the Bot looks a little sadder each time. Try 482913.',
    otpIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Paste, phone autofill and screen readers', 'Any length, digits or letters, resend countdown'],
    codeLabel: 'Code',
    digits: 'Digits',
    dots: 'Dots',
    tryCode: 'Try 482913',
    glassAbout: 'Drag over a picture to cover parts of it with glass. Every tile is its own pane: frosted, a lens magnifying a nearby spot, a mirror or a smear, so it reads as glass and not as a grey box. Tiles pop in on a spring; start on glass and you clear it. Save the result as a PNG. Try it on the picture.',
    glassIncludes: ['Figma file with the tiles and examples', 'React + Tailwind code, no other libraries', 'Mouse, touch and keyboard', 'Peek, clear and save as PNG (optional toolbar with the Bot)'],
    glassLabel: 'Glass',
    swapAbout: 'A stack of pictures in depth, each card a step further back and slanted. Press the front card, or drag and fling it, and it goes to the back while the rest step forward; a short drag springs back. It can also swap by itself every few seconds, and stops while you are on it.',
    swapIncludes: ['Figma file with the stack and the cards', 'React + Tailwind code, no other libraries', 'Press, drag and fling, keyboard and screen readers', 'Your own cards, size, step and slant, auto-swap'],
    pillsLabel: 'Titles',
    compareAbout: 'Two pictures split by a line you drag. The line is jelly: the point you hold follows your hand and the ends trail behind, so a quick drag bends it and it wobbles a little as it settles. The edge of the picture bends with it. Press anywhere to jump there.',
    activityAbout: 'A grid of days, darker for busier ones. Move over it and the days near the cursor lift toward you like under a lens. Switch to 3D and the grid tilts back while every day grows into a bar of its real height, one week after another. Drag to turn it.',
    activityIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Your own data: any dates, any unit', 'Flat and 3D, mouse, touch and keyboard'],
    viewLabel: 'View',
    flat: 'Flat',
    colourLabel: 'Colour',
    pullAbout: 'Pull the list down and a strand of ink stretches under your finger, following you left and right. Past the line it snaps and the drop opens its eyes: the Bot. It turns round while your refresh runs, smiles when it is done and is sucked back up. Works with the trackpad, the mouse and touch.',
    pullIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Trackpad, mouse and touch', 'Wraps any list: you give it the refresh'],
    pullHint: 'Pull the list down',
    heatAbout: 'A word in solid ink with liquid edges. Bring the cursor and heat pools under it: the strokes swell, run into each other and glow from the rim to an ink core. Leave and it cools back. Press it for the next shape: your word, the Bot (it watches you and blinks) or a field of dots.',
    chromeAbout: 'A shape in flat, dull grey, until the cursor comes. Around it the shape is painted in hard bands from the rim of every stroke to its core: polished chrome, or a colour map like a heat camera. Right under the pointer the cores open into rings and the strokes thin, like something melting. Press it for the next shape: the Bot (it watches you and blinks), your word, an asterisk, a flower or waves.',
    cookiesAbout: 'A cookie banner where the Bot holds the cookie, and the cookie is the consent: every kind you allow adds its chocolate chips, every one you turn off takes them away. Accept all and the Bot eats it, bite by bite. Only the necessary ones and it keeps a plain biscuit and nods. Customize opens a jelly switch for each kind. It remembers the choice and tells your code.',
    avatarAbout: 'A profile picture uploader set like a portrait in a magazine. Empty, the Bot stands in for you between crop marks, watching your cursor; drag a photo over it and the marks close in. Drop it (or choose one) and the photo is uncovered from the top. Drag to move it, scroll or pinch to zoom, with thirds on the frame while you move it. Save gives your code a square image, and the caption reads its size.',
    contrailAbout: 'Your cursor leaves a trail of code behind it, like the line a plane draws across the sky. Small coloured blocks stack into a staircase along your path, and a second later they flicker and fold shut, the oldest first. Put it in one section or over the whole page, with your own lines and colours. Comes with StackD Contrail, the same trail behind your cursor across your whole Mac.',
    contrailIncludes: ['React + Tailwind code, one canvas, no other libraries', 'Your own lines of code, colours, size and timing', 'One section or the whole page, mouse and touch', 'StackD Contrail for Mac: the trail over every app'],
    contrailCursor: 'Cursor',
    contrailArrow: 'Arrow',
    contrailPlain: 'Yours',
    contrailHint: 'Move over it',
    contrailFinger: 'Draw with your finger, or flick it',
    snowAbout: 'Snow that falls over your page and settles on your interface. Mark any element with data-snow and a soft drift builds on its top edge, following its rounded corners. Drag it and the drift goes with it; shake it and the snow slides off. Comes with StackD Snow, the same snow for your Mac.',
    snowIncludes: ['React + Tailwind code, one canvas, no other libraries', 'Works with any component: add data-snow', 'Clear, stop and full-page or in one box', 'StackD Snow for Mac: snow on your windows'],
    sizeAbout: 'Which size, editorial: height and weight on two tape measures you drag, how you like it to fit, and the size appears huge and thin, rolling to the one that suits you. Under it the size chart in small type: a thin frame slides to the recommended column and a dot marks where your measurements fall.',
    sizeIncludes: ['React + Tailwind code, no other libraries', 'Tape measures you drag, scroll or move with the keys', 'Your own size chart and labels for any language', 'Rolling size, sliding frame, light and dark'],
    fitAbout: 'A garment on a hanger, drawn from its real measurements like a tailor\'s spec sheet. Pick a size and it grows or shrinks while thin lines draw the chest, length and sleeve in cm. Drag it and the fabric turns on the hanger to show the back with its size label, the hem following a moment later.',
    fitIncludes: ['React + Tailwind code, one canvas, no other libraries', 'One piece of fabric that turns on the hanger', 'Measure lines from your size chart', 'Your colour, light and dark, reduced motion'],
    foldAbout: 'A T-shirt that folds itself like a shop assistant does it: the left side with its sleeve goes behind, then the right, then the bottom half up behind, and the folded shirt is laid on a pile. The next one comes in, in the next colour. Tap the pile and the top shirt is lifted back and unfolds. Autoplay folds and unfolds on a loop, for a shop window or a video.',
    foldIncludes: ['React + Tailwind code, CSS 3D, no other libraries', 'Six pieces that fold about their hinges', 'A pile in your colours, tap it to unfold', 'Autoplay, light and dark, reduced motion'],
    swatchAbout: 'A deck of colour chips on a metal pin. Tap it and it fans open, the outer chips whipping out last; move along it and the chips lift under your finger while their neighbours lean away. Pick one and it is pulled up out of the fan and turns over to show the colour full bleed, with its name, hex and RGB. Every chip is a spring: it overshoots, settles and bends a little when it swings.',
    swatchIncludes: ['React + Tailwind code, no other libraries', 'Every chip a spring, with flex and overshoot', 'Pick, flip, copy hex; keyboard too', 'Autoplay, light and dark, reduced motion'],
    setupAbout: 'An onboarding with no form and no steps to click through: the questions sit inside the empty app, and each answer becomes the part it builds. Type the name and its letters fly into the sidebar. Pick a colour and it drips and spreads through the app like ink. Invite your team and each avatar flips into the stack like a tossed coin. Choose what it is for and its panels drop into the grid, then the app grows to fill the screen. On a phone the questions come up in a sheet at the bottom.',
    setupIncludes: ['React + Tailwind code, no other libraries', 'Name, colour, team and use, with your own colours and panels', 'A phone layout with a tab bar and a bottom sheet', 'Keyboard, autoplay for previews, light and dark'],
    lookbookAbout: 'A small printed lookbook you turn with your finger. The page curls from the corner you grab, its back comes over with its own shading, a crease catches the light and the page below darkens under it. It stays bound at the spine, so it never stretches; let go past the middle and it turns, before that it falls back. Each look is a magazine spread: the name in a huge serif, a close-up, the reference and price, and the picture full bleed.',
    lookbookIncludes: ['React + Tailwind code, no 3D library', 'A real page curl from any corner', 'Magazine spreads from your pictures', 'Autoplay, light and dark, reduced motion'],
    atelierAbout: 'A clothing store’s dashboard laid out like a fashion magazine, and alive. Today’s takings roll up digit by digit; each new order slides in with its garment, size and city; the bestsellers and the cities slide past each other when the ranking changes; the stock grid by size fades as it sells, the last units in red; and the day’s sales draw themselves against yesterday’s.',
    atelierIncludes: ['React + Tailwind code, one file, no other libraries', 'Live orders, bestsellers, cities, stock by size', 'Sales by hour against yesterday', 'Phone to desktop, light and dark'],
    bagdropAbout: 'A small shop in one piece, editorial: tall product columns, small mono type, the bag in the header. Drag a picture and the bag grows to show where it goes; let go and it slips in, the bag dips and BAG (2) rolls to 3. Tap the bag for the order, then Pay prints a paper ticket with what was paid.',
    bagdropIncludes: ['React + Tailwind code and the StackD sounds', 'Drag to the bag or Add, sizes, save', 'Bag panel with − / +, Pay with a running line', 'Paper ticket with a barcode, light and dark'],
    densityAbout: 'A product listing with one control: how many columns. 1 is a lookbook with the details beside each picture, 2 and 4 are the shop, 8 is a contact sheet of index numbers. Every picture travels to its new place, row after row like a wave, and the one you were looking at stays still. Change it with the dial, + and −, or a pinch.',
    densityIncludes: ['React + Tailwind code, no other libraries', '1 · 2 · 4 · 8 columns, the words change with the size', 'Dial, + / −, trackpad pinch, two fingers on a phone', 'Scrolls with the page or in its own box'],
    productAbout: 'One product, editorial: the pictures in a column, the details beside them. Pick a size and it stretches into the Add button while the others fold away; Add, and it shrinks to a tick as the bag count jumps. Another colour wipes down over the pictures like a curtain, and the counter rolls as you scroll.',
    productIncludes: ['React + Tailwind code, no other libraries', 'The size becomes the Add button, with a tick', 'Colour curtain, rolling picture counter, sold-out sizes', 'Sticky details on desktop, sticky Add on a phone'],
    accentLabel: 'Accent',
    orderAbout: 'Where an order is, editorial: the status in big thin type and the steps on one thin line that draws itself to where the order is. Each step takes its date as the line reaches it; when the order moves on, the line runs on and the status is set again letter by letter. Delivered, and a stamp lands on it.',
    orderIncludes: ['React + Tailwind code, no other libraries', 'Line that draws to the step, dates and a note', 'Delivered stamp, items, tracking number with Copy', 'Across on desktop, down on a phone'],
    orderStatus: 'Status',
    edheroAbout: 'A shop\'s first screen, editorial: your name as a giant pale word, small mono labels and a mosaic of pictures in black and white. The cursor\'s coordinates follow you, a picture turns to colour as its name and price are set letter by letter, scrolling slides the mosaic sideways, and [+] flies every picture into the shop\'s grid.',
    edheroIncludes: ['React + Tailwind code and the Density grid', 'Giant word, live coordinates, live caption', 'Mosaic that slides sideways as you scroll', '[+] flies the pictures into the grid and back'],
    lavaAbout: 'A word, a circle or a person drawn in rows of small rounded bars. The paint moves like lava under glass: soft blobs melt slowly into each other, every bar has a bright rim, and your cursor stirs it. Chrome, four colour maps, or flat ink.',
    lavaIncludes: ['React + Tailwind code, one canvas, no other libraries', 'Any word, a circle or a person', 'Chrome, neon, fire, sea, pop or flat ink', 'Moves only on screen, still with reduced motion'],
    lavaShape: 'Shape',
    lavaWord: 'Word',
    lavaCircle: 'Circle',
    lavaPerson: 'Person',
    lavaPaint: 'Paint',
    snowFalling: 'Snow',
    snowPreview: 'Preview',
    snowMac: 'Mac desktop',
    snowWeb: 'Components',
    snowClear: 'Clear snow',
    avatarIncludes: ['Figma file, every state, light and dark', 'React + Tailwind code, the Bot included', 'Drag and drop, crop, zoom, pinch', 'Gives you a square JPEG, WebP or PNG', 'Mouse, touch and keyboard'],
    cookiesIncludes: ['Figma file, at rest and customize, light and dark', 'React + Tailwind code, the Bot included', 'Remembers the choice (localStorage) and calls onChoice', 'Your words and your own categories', 'Real switches for screen readers, light and dark'],
    chromeIncludes: ['React + Tailwind code, one canvas, no other libraries', 'Chrome and four colour maps in hard bands', 'The Bot, any word and three more shapes', 'Respects reduced motion'],
    heatIncludes: ['Figma file with every state', 'React + Tailwind code, one canvas, no other libraries', 'Any word, the Bot or dots', 'Three palettes or your own colours'],
    splitAbout: 'A long list split down the middle: on each line one name ends at the centre and the next one starts there. Move over it and the lines part around the cursor like under a lens, and the same lens makes them bold: light far away, heavy where you are. It follows the cursor up and down.',
    splitIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Your list, your size and how far it opens', 'Mouse and touch, respects reduced motion'],
    tapeAbout: 'A slider you pull like a real tape measure. Grab the hook and pull: the tape runs out of its case with its marks sliding past, the coil gets thinner in the window, and the reading at the case\'s mouth is the value. Let go and it whips back in; with the lock on, it stays where you leave it. The Bot is the hub of the coil and watches the hook.',
    tapeIncludes: ['Figma file with every state', 'React + Tailwind code and the StackD Bot', 'Your units, min, max and step', 'Keyboard, screen readers and reduced motion'],
    labelAbout: 'A tag input that works like a label printer in a clothing shop. The Bot stands beside a thin ruled machine; type and every letter is printed onto the strip coming out of its slot. Press Enter (or Cut) and the strip drops onto the rail below as a hang tag on a thread, with its number, and swings a little before it settles. Click a tag to cut its thread and it falls away.',
    labelIncludes: ['Figma file with every state', 'React + Tailwind code and the StackD Bot', 'One real input: paste, mobile keyboards, screen readers', 'Light and dark, respects reduced motion'],
    asciiAbout: 'The Bot printed as a halftone: a ball of ink dots, shaded as if lit from the top left, with its eyes left blank. They follow your cursor around the page and blink now and then. Move over it and the dots under your hand turn into characters, densest right under it, thinning back to dots along the trail as it cools. Press and a wave of characters rolls out.',
    asciiIncludes: ['Figma file with every state', 'React + Tailwind code and the StackD Bot', 'Nine bodies, four kinds of eyes, four glyph sets', 'Light and dark, respects reduced motion'],
    glyphsLabel: 'Glyphs',
    flowpicsAbout: 'Pictures in a dark tray, in real 3D: the one in the middle faces you, big, with its title; the ones at the sides fan out, each tucked under the next, with shadows, fading into the dark. Drag and the row follows your finger; flick it and it carries a card or two, then settles. At rest they float. The one in front gives under the pointer; press it and it comes forward.',
    flowpicsIncludes: ['Figma file, horizontal and vertical', 'React + Tailwind code, no other libraries', 'Your pictures, titles and credits', 'Mouse, touch, wheel and keyboard'],
    directionLabel: 'Direction',
    horizontalL: 'Horizontal',
    verticalL: 'Vertical',
    promoAbout: 'A discount badge built from pixels, each one filled with halftone dots like old print. The coupon sweeps in, then the figure scans in row by row as its dots grow. Point at it and a halftone lens follows you: the dots swell and the black shows its grain. Click and it builds again.',
    promoIncludes: ['React + Tailwind code, no other libraries', 'Your own text: digits and - + % $ € .', 'Light and dark, any pixel size', 'Mouse and touch; respects reduced motion'],
    promoValue: 'Value',
    globeAbout: 'Where your users are, on a world made of dots. The land darkens where more people are, like a heat map you can turn, and each city raises a little pillar as tall as its crowd. Drag to spin it, pinch to zoom, point at a city to see how many are there, click it and the globe turns to it. The map is built in, so there is nothing to load.',
    globeIncludes: ['Figma file, light and dark', 'React + Tailwind code, no other libraries', 'Your cities and user counts, colour and zoom', 'Drag, pinch and touch'],
    globeAccent: 'Colour',
    globeArcs: 'Arcs',
    globeOn: 'On',
    globeOff: 'Off',
    chatAbout: 'A small chat where the Bot is the one you talk to, and you can see it listen. It watches the field while you type, looks up while it thinks, moves its mouth as the answer comes in word by word, and its face takes the answer\'s mood. Plug in your own answers: an AI model, a FAQ, anything.',
    chatIncludes: ['Figma file, light and dark', 'React + Tailwind code, with the Bot', 'Your answers, name, greeting and suggestions', 'Keyboard and touch'],
    folderAbout: 'A folder for a dashboard that feels soft. Drag files from your desktop and the flap opens to take them; each one flies in along an arc and the folder squashes like a sponge as it lands. Point at it and the papers inside peek out and fan open. Photos show as little prints, other files as sheets with their extension.',
    folderIncludes: ['Figma file, light and dark', 'React + Tailwind code, no other libraries', 'Real files and photos, or your own add button', 'Drag and drop, mouse and touch'],
    dashAbout: 'A whole dashboard that feels alive, made of StackD pieces: the Jelly sidebar, stat cards whose numbers roll, a chart that draws itself, the Dotted globe with your users, a live feed of what\'s happening and the week\'s deploys. Switch the period, and it lays itself out for its own width: sidebar open, folded into a rail, or one column on a phone.',
    paywallAbout: 'A quiet paywall that feels alive. The plans are square picture cards in a flow: the chosen one sits in the middle and tilts toward your cursor. The ASCII Bot changes shape with the plan, prices roll when you switch to yearly, and each paid plan gets a Pixel promo stamp with what it saves. Two layouts to choose from: desktop in two halves, or mobile with cards you swipe. Soft sounds when the speaker is on.',
    paywallIncludes: ['React + Tailwind, with the ASCII Bot, Pixel promo and the free sounds', 'Desktop and mobile layouts', 'Your plans, prices, pictures and button', 'Light and dark; respects reduced motion'],
    layout: 'Layout',
    desktop: 'Desktop',
    mobile: 'Mobile',
    dashIncludes: ['Figma file, light and dark, desktop and phone', 'React + Tailwind code for every piece', 'Live chart and Live feed included', 'Lays itself out from phone to desktop'],
    soundAbout: 'Made in the browser with Web Audio: no files to load, no licences. StackD sounds are the Bot saying something tiny, or playing in a band. Off until the user turns sounds on; tune the pitch and volume where you use it.',
    soundIncludes: ['The sound in code (sounds.ts, with every StackD sound)', 'A WAV file of it', 'One switch to turn sounds on and off', 'Pitch and volume per use'],
    soundIncludesFree: ['The sound in code (sounds.ts, with the 5 free sounds)', 'A WAV file of it', 'One switch to turn sounds on and off', 'Pitch and volume per use'],
    soundFree: 'Free',
    soundPack: 'Pro',
    soundInPack: 'Part of StackD Pro, with every other sound.',
    soundNotes: 'Good for melodies, games and little fanfares.',
    soundNotesInclude: 'Any note, held as long as you want',
    soundInFree: 'One of the 5 free StackD sounds: boop, blink, blob, yep and nope.',
    shapeWord: 'Word',
    sideAbout: 'An app side menu that moves like jelly. Fold it into a rail of icons or open it: the width springs a little. The black blob under the section you are on slides to the next one, stretching on the way. In the rail, pointing at an icon pops its name out; groups open with their items dropping in one by one. At the bottom, you, with the Bot as your avatar.',
    sideIncludes: ['Figma file, open and folded', 'React + Tailwind code, with the Bot', 'Your sections, groups, counts and icons', 'Mouse, touch and keyboard ( [ folds it )'],
    wheelAbout: 'A picker wheel like the one on iOS, but quiet and editorial: at rest only the choice shows, in thin type between two hairlines, with its number in mono. Spin it and the neighbours curve out on the wheel while a tick ruler down the side turns with it. Flick it, and it lands softly. Loops for hours and minutes; text or icons.',
    wheelIncludes: ['Figma file, at rest and spinning', 'React + Tailwind code, no other libraries', 'Text or icons, looping or not', 'Touch, mouse wheel and keyboard'],
    wheelTime: 'Time',
    wheelBots: 'Bots',
    wheelTalk: 'Talk every day at',
    wheelChoose: 'Choose your Bot',
    flowAbout: 'An automation canvas: node cards on a dotted board, joined by soft wires. Drag a node and its wires follow like jelly. Press Run and the Bot rides the wires from node to node, stretching as it speeds up and squashing as it lands; each node works, logs its time and gets a tick, and the condition picks the green or the red branch.',
    flowIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Your nodes, wires and conditions; onStep for real work', 'Mouse, touch and keyboard'],
    heroAbout: 'A mobile hero: a pill with your name and a menu that swells into a panel, a headline and a living picture. Three arts: a halo that breathes and leans toward your finger (press it for a ripple), a pixel gradient that sharpens where you touch, and colour clouds behind reeded glass. The text comes in word by word.',
    heroIncludes: ['Figma file with the three arts', 'React + Tailwind code, no other libraries', 'Your texts, links and colours', 'Mouse, touch and keyboard'],
    artLabel: 'Art',
    hexAbout: 'A dashboard card with a honeycomb heatmap: the hotter the data, the warmer the colour. It bounces in from the centre. Point at a hexagon and it wobbles up while its neighbours give way; point at a stat in the legend and only its hexagons stay lit. Switch the range and the honeycomb squishes and recolours. More analysis opens the rows with the detail.',
    hexdashAbout: 'A store\'s performance in ink and paper. A live funnel where shoppers flow through as little dots and the ones who leave fall away at each step; a hexagon radar of six metrics, this week over last, that you rearrange by dragging a metric onto a corner; traffic sources as lines of dots, sales by hour, and revenue by plan as pill bars. It lays itself out for its own width, from phone to desktop.',
    hexdashIncludes: ['Figma file, light and dark, desktop and phone', 'React + Tailwind code, one file plus the sidebar and the Bot', 'Live funnel, drag-to-swap radar, three charts', 'Lays itself out from phone to desktop'],
    hexIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Your data: any number of hexagons and ranges', 'Mouse, touch and keyboard'],
    genAbout: "An empty frame with one pill in it. Press Generate and, while your model works, a soft haze drifts and the count crawls, with the Bot scanning the frame from the pill. When the picture arrives it forms the way a generated image does: a few soft masses under a liquid surface, then the forms find their edges, then the fine grain lands as ink dots and melts into the photo. The count climbs unevenly, like real work, and holds 100 for a beat. If it fails, the haze dries into ink dots, the Bot looks down and the pill says so, with Try again.",
    genIncludes: ['Figma file with every state', 'React + Tailwind code and the StackD Bot', 'Plugs into any model: resolve with the picture or throw', 'Light and dark, respects reduced motion'],
    resultLabel: 'Result',
    works: 'Works',
    fails: 'Fails',
    accAbout: "Pictures sharing one fixed frame. Point at one and it opens; the others give up exactly the room it takes, and its neighbours open a little too, so the whole set leans toward you on a jelly spring. In a grid, the picture opens its column and its row at once, like a lens over a contact sheet. The pictures are cropped, never stretched, and nothing is laid over them: the title sits underneath.",
    accIncludes: ['Figma file with every state', 'React + Tailwind code', 'Grid, rows or columns; open, reach, bounce and gap', 'Mouse, touch and keyboard; respects reduced motion'],
    layoutLabel: 'Layout',
    gridL: 'Grid',
    rowsL: 'Rows',
    columnsL: 'Columns',
    radialAbout: 'A round menu cut like a citrus, always on screen: thick segments around a hollow middle where the Bot sits and looks where you point. Each segment holds a small pill of flesh; point at it or press it and the pill swells until it fills the segment, like jelly, then shrinks back when you leave. A press lands with a squash and nudges the neighbours. Segments with more inside turn the ring into that section; press the Bot to go back. Big numbers for counts, filled icons otherwise.',
    radialIncludes: ['Figma file with every state', 'React + Tailwind code and the StackD Bot', 'Nested sections, counts and filled icons', 'Mouse, touch and keyboard; respects reduced motion'],
    ringAbout: 'Where the money went, as a ring of thick ink pills sized by amount; the small ones roll into drops. Hover one and it swells while the middle counts to it. Tap it to leave it out: it pinches off and falls, the others flow together and the total counts down. Tap it under the ring to pour it back.',
    ringIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Your categories, icons, colours and currency', 'Keyboard and screen reader support'],
    barsAbout: 'A traffic card with one stacked bar per day, a capsule per source and the bounced part under the line. Run along it and the column opens: its capsules spread apart so each one reads, the big number counts to that day and the key fills in the breakdown. Day / Week regrows the bars in a wave.',
    morphAbout: 'A shape made of dots: the StackD Bot, a heart, your word, a bolt and a star. Move over it and the dots swirl round the cursor like a finger in water. Tap and they spin out in a whirlpool, then curl into the next shape, starting where you pressed. Left alone, it changes shape by itself.',
    morphIncludes: ['Figma file with every shape', 'React + Tailwind code, no other libraries', 'Your word, your shapes and order', 'Mouse and touch, respects reduced motion'],
    barsIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Your days and weeks, series, names and colours', 'Mouse and touch, screen reader list'],
    dotsLabel: 'Dots',
    paletteLabel: 'Palette',
    clockAbout: 'A clock for each city. Drag the minute hand of any clock and all of them turn together, so you can find a time that works for everyone. Let go and it glides to the nearest quarter hour. When every city is at work, a small sign says so. Now springs back to the live time.',
    clockIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Real time zones and summer time, any cities', 'White, black, or day and night per city'],
    panelsLabel: 'Panels',
    dayNight: 'Day / night',
    memoAbout: 'A voice note you trim. Drag the two handles: the part you leave out shrinks into dots, and when you let go near a pause the handle glides into it, so you never cut a word in half. Press play and the Bot says the memo. Save sends a ring of light through the card.',
    memoIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Reads any audio file: waveform and pauses', 'Mouse, touch and keyboard, works with screen readers'],
    compareIncludes: ['Figma file with the slider and its states', 'React + Tailwind code, no other libraries', 'Mouse, touch and keyboard, works with screen readers', 'Your own pictures and labels, any size, how much it bends'],
    lineLabel: 'Line',
    jellyLabel: 'Jelly',
    autoLabel: 'Auto',
    tilesLabel: 'Tiles',
    soft: 'Soft',
    thick: 'Thick',
    small: 'Small',
    large: 'Large',
    unknown: 'Unknown',
    dropIncludes: ['Figma file with every state', 'React + Tailwind code, with the Bot', 'Drop, click, paste, keyboard and screen readers', 'Plug in any upload: progress, cancel and retry'],
    icons: 'Icons',
    shapeLabel: 'Shape',
    hoverNotch: 'Hover the notch',
    notch: 'Notch',
    island: 'Island',
    dialAbout: 'A knob you turn by dragging in a circle. It follows your finger smoothly while the value and the ring of ticks move in steps, then clicks into place with a small bounce. Past either end it gives a little, like rubber. Turn it.',
    dialIncludes: ['Figma file with every state', 'React + Tailwind code, no other libraries', 'Mouse, touch and keyboard, works with screen readers', 'Any range, step, label and colour'],
    buy: 'Buy',
    autoClose: 'Auto-close',
    theme: 'Card',
    light: 'White',
    darkT: 'Black',
    bot: 'Bot',
    on: 'On',
    off: 'Off',
    soonGet: 'Coming soon',
    get: 'Get it free',
    emailNote: 'Checkout on Gumroad. The Figma file and the code arrive in your inbox.',
    install: 'Install with shadcn',
    installAfterEmail: 'Get the code with your email below to see the install command.',
    copy: 'Copy',
    copied: 'Copied',
    setup: 'Set up once after buying',
    setupJson: 'Add the StackD registry to components.json:',
    setupKey: 'Put the key from your StackD Pro receipt in .env.local.',
    cats: { seasonal: 'Seasonal', templates: 'Templates', commerce: 'E-commerce', sounds: 'Sounds', ai: 'AI', characters: 'Characters', buttons: 'Buttons', inputs: 'Inputs', loaders: 'Loaders', cards: 'Cards', notifications: 'Notifications', text: 'Text', widgets: 'Widgets', navigation: 'Navigation', media: 'Images', audio: 'Audio' },
  },
  es: {
    title: 'Componentes',
    intro: 'Componentes de interfaz con el archivo de Figma y el código en React. Pruébalos aquí mismo.',
    categories: 'Categorías',
    all: 'Todos',
    free: 'Gratis',
    soon: 'Próximamente',
    by: 'Hecho por Arnau López',
    open: 'Abrir',
    close: 'Cerrar',
    shape: 'Forma',
    eyes: 'Ojos',
    color: 'Color',
    botAbout: 'Un bot cuyos ojos siguen al cursor. Los ojos van sobre una esfera, así que se ve redondo al girar. Nueve formas, cuatro tipos de ojos y cualquier color. Haz clic y se aplasta y sonríe.',
    furyAbout: 'El Bot de StackD como un personaje 3D de verdad, con pelo corto como el de un gato. Cada pelo está dibujado, peinado en una dirección, más oscuro en la raíz y más claro en la punta. Diez cuerpos y cualquier color, con los ojos planos pintados en el pelo. Se gira para mirar tu cursor, se inclina al girar y salta si haces clic. Quieto, no dibuja nada. Incluye el Bot 3D en StackD Bot para Mac.',
    furyIncludes: ['Código en React + three.js, un canvas, transparente', 'Diez cuerpos y cualquier color', 'Sigue al cursor en la página o en su caja, o mira a su alrededor solo', 'StackD Bot para Mac: el Bot 3D en tu escritorio'],
    sheetAbout: 'Cualquier modelo 3D sobre una lámina de arquitecto: un marco negro fino, el número de hoja en la esquina y un cajetín con el nombre, el lugar, la fecha y notas, como un plano impreso. El modelo gira despacio solo; arrastra para girarlo, pellizca o usa la rueda para acercarte. Sin luces por defecto, como la vista Unlit de las herramientas 3D con IA (Tripo, Meshy): solo los colores del modelo, con una sombra suave debajo. Para arquitectos, diseñadores de producto y cualquiera con un .glb que enseñar.',
    sheetIncludes: ['Código en React + three.js, carga .glb y .gltf (también Draco)', 'Papel, blanco o tinta, con el cajetín al lado o abajo', 'Sin luces o con luz, sombra de contacto, su propia velocidad de giro', 'turn(t) para grabar un vídeo en bucle, fotograma a fotograma'],
    sheetTheme: 'Lámina',
    sheetLight: 'Luz',
    includes: ['Archivo de Figma con todas las poses', 'Código en React + Tailwind, sin otras librerías', 'Respeta el movimiento reducido'],
    promptAbout: 'Un campo de chat para productos con IA. Crece al escribir, acepta archivos, deja elegir el modelo, muestra un brillo mientras piensa y escribe la respuesta palabra a palabra. El Bot puede ir al lado como la cara del asistente. Pruébalo aquí.',
    promptIncludes: ['Archivo de Figma, escritorio y móvil', 'Código en React + Tailwind, con el Bot', 'Funciona con cualquier IA: Claude, GPT o la tuya', 'Una ruta /api/chat lista para Next.js'],
    payAbout: 'Una barra de deslizar para confirmar el pago, editorial: una barra de línea fina con un asa cuadrada de tinta y el importe en mono. Arrástrala hasta el final y la tinta la sigue, volviendo blancas las letras al pasar. Mientras se hace el pago corre una línea fina y luego pone PAGADO con un número de recibo. Si la sueltas antes, vuelve; si el pago falla, pone RECHAZADO y tiembla una vez.',
    payIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Funciona con ratón, táctil y teclado', 'Conecta cualquier pago con una promesa'],
    squeezeAbout: 'Un botón hecho de palabras, cada una en su bloque de tinta, y un bloque lleva el Bot. Pasa por encima de uno y se hincha mientras los demás se aprietan: si un bloque queda demasiado estrecho, su palabra se pone de lado. Haz clic y los bloques se juntan como tinta, el Bot sale sonriendo con "Sent" y luego vuelven a separarse en palabras.',
    squeezeIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind y el Bot de StackD', 'Tus palabras, el Bot en cualquier bloque o en ninguno', 'Un botón real: teclado y lectores de pantalla'],
    statAbout: 'Una tarjeta de estadística para dashboards. El número sube y la línea se dibuja sola. Recorre la línea y el número te sigue. En modo en directo llega un punto nuevo y la línea vieja se transforma en la nueva.',
    statIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Funciona con ratón, táctil y teclado', 'Conecta tus datos o un feed en directo'],
    live: 'En directo',
    notifyAbout: 'Una pila de notificaciones. La más nueva va delante y las anteriores asoman detrás. Pasa el ratón y la pila se abre en una lista. Desliza una hacia un lado para descartarla, o deja que se cierre sola.',
    notifyIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Deslizar, tocar, ratón y teclado', 'Versión blanca y negra'],
    notify: 'Notificar',
    saleAbout: 'Una venta como una tarjeta bancaria: tu negocio donde va el número, el importe grande donde va VISA y las ventas del día por horas abajo. Baja con bisagra y flota, inclinándose hacia tu cursor con un brillo de luz. Un importe nuevo rueda como un cuentakilómetros. La tarjeta de la app de Mac StackD Sale.',
    pulseAbout: 'Un monitor cardiaco en una píldora negra: una línea plana con latidos afilados, lentos y pequeños en calma, más rápidos cuanto más ajetreo. Un error nuevo es un latido grande y la píldora se abre con un muelle y una luz roja en el borde, con el número grande y dónde falló. Un pico lo acelera; sin errores, se calma en una línea verde fija. La píldora de la app de Mac StackD Errors.',
    pulseIncludes: ['Código en React sobre un canvas, sin otras librerías', 'Momentos de error nuevo, pico y todo en orden', 'Se abre con un muelle desde su esquina superior derecha', 'Solo dibuja en pantalla, 30 fps en reposo'],
    pocketAbout: 'Un bolsillo negro que cuelga de arriba como el notch. Acerca una carpeta y se abre con una cremallera abierta; suéltala y el bolsillo crece en una tarjeta: la cremallera se cierra con dientes arcoíris y un tirador que se balancea, una barra muestra lo que entra, los ficheros entran como filas y lo que se queda fuera como fichas. Una clave en vivo atasca la cremallera en rojo, con su línea, hasta que eliges. El bolsillo de la app de Mac StackD Zip.',
    pocketIncludes: ['Código en React sobre un canvas, sin otras librerías', 'Momentos de acercar, revisar, clave encontrada y listo', 'Tus ficheros, tamaños y claves como props', 'Solo dibuja mientras se mueve'],
    saleIncludes: ['Código en React + Tailwind, sin otras librerías', 'Baja con bisagra, flota y se inclina', 'Importe y total que ruedan como un cuentakilómetros', 'Ventas del día por horas, cualquier moneda'],
    statusAbout: 'Una tarjeta para algo que corre: un deploy, un CI, una exportación. Baja una vez, con bisagra arriba, como si cayera de la barra de menús. Después cada paso nuevo solo hace rodar la palabra grande, letra a letra como un cuentakilómetros, y al final la tarjeta se pone verde o roja. La tarjeta de la app de Mac StackD Ship.',
    statusIncludes: ['Código en React + Tailwind, sin otras librerías', 'Letras que ruedan como un cuentakilómetros', 'Baja con bisagra y se pliega al irse', 'En curso, éxito, fallo y cancelado'],
    flapAbout: 'Texto en pequeñas fichas que giran como un panel de salidas antiguo. Cada ficha pasa por las letras hasta llegar a la nueva, y el cambio recorre el panel. Para precios, contadores, fechas de lanzamiento y titulares. Escribe para probarlo.',
    flapIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Letras, números, €, $, £ y puntuación', 'Versión blanca y negra'],
    typeHere: 'Escribe algo',
    loginAbout: 'Una tarjeta de inicio de sesión con el Bot. Sigue tu cursor, lee mientras escribes el email, se gira mientras escribes la contraseña y mira si la muestras. Sonríe cuando entras y niega con la cabeza si la contraseña está mal. Pruébalo: la contraseña es stackd.',
    loginIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Funciona con cualquier login: devuelve true o false', 'Teclado, lectores de pantalla y gestores de contraseñas'],
    timerAbout: 'Un temporizador de concentración con el Bot. Una pequeña píldora que se abre en un panel como un solo objeto: el Bot crece hasta la esquina, la hora viaja a su lado y las marcas llegan al final. El Bot mira la hora, sigue tu cursor y sonríe al terminar. Viene como isla para móvil y como notch de portátil que se abre al pasar el ratón.',
    timerIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Versión isla y notch de portátil', 'Ratón, táctil y teclado'],
    tabsAbout: 'Pestañas con un indicador que se mueve como una gota. El borde de delante sale primero y el de detrás lo alcanza, así que se estira por el camino y llega con un pequeño rebote. Agárralo y arrastra: sigue tu dedo, cede como goma en los extremos y cae en la pestaña más cercana. El texto cambia de color justo en su borde.',
    tabsIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Ratón, táctil y teclado, compatible con lectores de pantalla', 'Texto, iconos o ambos, cualquier color'],
    show: 'Mostrar',
    labels: 'Texto',
    feedbackAbout: 'Una valoración compuesta como una página: el Bot como figura, la pregunta en letra grande y fina y cinco números grandes entre líneas finas. Recórrelos y la cara del Bot cambia contigo, de los párpados caídos en el 1 a feliz en el 5, mientras una regla se desliza bajo tu número y debajo sale su palabra. Elige uno y se abre una línea para comentar; al enviarlo cae un sello de RECIBIDO con la nota.',
    feedbackIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Funciona con cualquier backend: un solo onSubmit', 'Ratón, táctil y teclado, compatible con lectores de pantalla'],
    paletteAbout: 'El menú de ⌘K. Escribe unas letras y encuentra el comando, aunque no estén seguidas: con "nwprj" sale New project. Los comandos van en grupos, con los recientes arriba, y algunos abren su propia página. El Bot es el icono de búsqueda: mira la fila en la que estás, se pone triste si no hay resultados y sonríe cuando se ejecuta un comando. Pruébalo y pulsa ⌘K.',
    paletteIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Pensado para teclado, compatible con lectores de pantalla', 'Como pop-up con ⌘K o integrado, cualquier color'],
    pressK: 'Abrir como pop-up · ⌘K',
    dropAbout: 'Una zona para soltar archivos con el Bot. Acerca un archivo y abre la boca; suéltalo y se lo traga, mastica y la subida aparece debajo con un porcentaje que rueda. Las imágenes tienen miniatura. ¿Demasiado grande? Niega con la cabeza, y si insistes empieza a contestarte. Prueba con los archivos de la bandeja.',
    loaderAbout: 'Un loader en el que el Bot hace el trabajo que estás esperando: lee, piensa, trabaja o espera, paso a paso. El nombre del paso aparece en letra grande y fina, letra a letra; una línea fina se llena a lo largo de toda la tarea con un cuadrado en la punta, y un índice lista los pasos con el tiempo de cada uno. Hecho: ojos felices y un sello de HECHO con el tiempo total. Error: frunce el ceño, el paso se tacha y Reintentar. Tarjeta y fila.',
    loaderIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Progreso exacto o un trazo de tinta en movimiento', 'Tarjeta y fila, compatible con lectores de pantalla'],
    progressLabel: 'Progreso',
    known: 'Conocido',
    otpAbout: 'Un campo de código de un solo uso con el Bot. Sus ojos siguen la casilla en la que escribes, y un código pegado entra dígito a dígito. Al llenar la última casilla comprueba solo mientras las casillas hacen una ola. Bien: las casillas se ponen verdes y el Bot se alegra. Mal: la fila tiembla y el Bot se pone un poco más triste cada vez. Prueba con 482913.',
    otpIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Pegar, autocompletar del móvil y lectores de pantalla', 'Cualquier longitud, números o letras, cuenta atrás para reenviar'],
    codeLabel: 'Código',
    digits: 'Dígitos',
    dots: 'Puntos',
    tryCode: 'Prueba 482913',
    glassAbout: 'Arrastra sobre una imagen para cubrir partes con cristal. Cada baldosa es su propio cristal: esmerilado, una lupa que aumenta un punto cercano, un espejo o una mancha, así que se lee como cristal y no como una caja gris. Las baldosas entran con un rebote; si empiezas sobre cristal, lo borras. Guarda el resultado como PNG. Pruébalo en la imagen.',
    glassIncludes: ['Archivo de Figma con las baldosas y ejemplos', 'Código en React + Tailwind, sin otras librerías', 'Ratón, táctil y teclado', 'Ver debajo, borrar y guardar como PNG (barra opcional con el Bot)'],
    glassLabel: 'Cristal',
    swapAbout: 'Una pila de imágenes en profundidad, cada carta un paso más atrás e inclinada. Pulsa la de delante, o arrástrala y lánzala, y se va al fondo mientras las demás avanzan; un arrastre corto vuelve a su sitio. También puede cambiar sola cada pocos segundos, y se para mientras estás encima.',
    swapIncludes: ['Archivo de Figma con la pila y las cartas', 'Código en React + Tailwind, sin otras librerías', 'Pulsar, arrastrar y lanzar, teclado y lectores de pantalla', 'Tus propias cartas, tamaño, paso e inclinación, cambio automático'],
    pillsLabel: 'Títulos',
    compareAbout: 'Dos imágenes separadas por una línea que arrastras. La línea es de gelatina: el punto que agarras sigue tu mano y los extremos van detrás, así que un arrastre rápido la curva y tiembla un poco al quedarse quieta. El borde de la imagen se curva con ella. Pulsa en cualquier sitio para saltar ahí.',
    activityAbout: 'Una cuadrícula de días, más oscuros los más activos. Pasa por encima y los días cerca del cursor se levantan como bajo una lupa. Cambia a 3D y la cuadrícula se inclina mientras cada día crece hasta una barra de su altura real, semana a semana. Arrastra para girarla.',
    activityIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Tus propios datos: cualquier fecha y unidad', 'Plano y 3D, ratón, táctil y teclado'],
    viewLabel: 'Vista',
    flat: 'Plano',
    colourLabel: 'Color',
    pullAbout: 'Tira de la lista hacia abajo y una hebra de tinta se estira bajo tu dedo, siguiéndote a izquierda y derecha. Pasada la línea se rompe y la gota abre los ojos: el Bot. Gira sobre sí mismo mientras se actualiza, sonríe al terminar y vuelve a subir. Funciona con trackpad, ratón y táctil.',
    pullIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Trackpad, ratón y táctil', 'Envuelve cualquier lista: tú le das la actualización'],
    pullHint: 'Tira de la lista hacia abajo',
    heatAbout: 'Una palabra en tinta sólida con bordes líquidos. Acerca el cursor y el calor se acumula debajo: los trazos se hinchan, se funden y brillan del borde a un núcleo de tinta. Al salir se enfría. Púlsala para cambiar de forma: tu palabra, el Bot (te mira y parpadea) o un campo de puntos.',
    chromeAbout: 'Una forma en gris plano y apagado, hasta que llega el cursor. A su alrededor se pinta en bandas duras del borde de cada trazo a su núcleo: cromo pulido, o un mapa de color como una cámara térmica. Justo bajo el puntero los núcleos se abren en anillos y los trazos se adelgazan, como algo que se derrite. Púlsala para cambiar de forma: el Bot (te mira y parpadea), tu palabra, un asterisco, una flor u ondas.',
    cookiesAbout: 'Un banner de cookies donde el Bot sostiene la galleta, y la galleta es el consentimiento: cada tipo que permites añade sus pepitas de chocolate, cada uno que apagas se las quita. Acepta todo y el Bot se la come, mordisco a mordisco. Solo las necesarias y se queda una galleta sencilla y asiente. Personalizar abre un interruptor de gelatina para cada tipo. Recuerda la elección y se la cuenta a tu código.',
    avatarAbout: 'Para subir la foto de perfil, compuesto como un retrato de revista. Vacío, el Bot ocupa tu sitio entre marcas de corte y sigue tu cursor; arrastra una foto encima y las marcas se cierran. Suéltala (o elígela) y la foto se destapa desde arriba. Arrástrala para moverla y haz scroll o pellizca para el zoom, con los tercios en el marco mientras la mueves. Guardar le da a tu código una imagen cuadrada y el pie dice su tamaño.',
    contrailAbout: 'Tu cursor deja detrás una estela de código, como la línea que dibuja un avión en el cielo. Pequeños bloques de color se apilan en escalera siguiendo tu camino, y un segundo después parpadean y se pliegan, los más antiguos primero. Ponla en una sección o en toda la página, con tus propias líneas y colores. Incluye StackD Contrail, la misma estela detrás de tu cursor por todo tu Mac.',
    contrailIncludes: ['Código en React + Tailwind, un canvas, sin otras librerías', 'Tus líneas de código, colores, tamaño y duración', 'En una sección o en toda la página, con ratón o con el dedo', 'StackD Contrail para Mac: la estela sobre todas las apps'],
    contrailCursor: 'Cursor',
    contrailArrow: 'Flecha',
    contrailPlain: 'El tuyo',
    contrailHint: 'Pasa por encima',
    contrailFinger: 'Dibuja con el dedo, o lánzala',
    snowAbout: 'Nieve que cae sobre tu página y se posa en tu interfaz. Marca cualquier elemento con data-snow y en su borde de arriba se forma un montoncito que sigue sus esquinas redondeadas. Arrástralo y la nieve va con él; sacúdelo y se cae. Incluye StackD Snow, la misma nieve para tu Mac.',
    sizeAbout: 'Qué talla, editorial: altura y peso en dos cintas métricas que arrastras, cómo te gusta que quede, y la talla aparece enorme y fina, rodando hasta la tuya. Debajo, la tabla de tallas en tipo pequeño: un marco fino se desliza a la columna recomendada y un punto marca dónde caen tus medidas.',
    sizeIncludes: ['Código en React + Tailwind, sin otras librerías', 'Cintas métricas que se arrastran, con rueda o teclado', 'Tu propia tabla de tallas y textos en cualquier idioma', 'Talla que rueda, marco que se desliza, claro y oscuro'],
    fitAbout: 'Una prenda en una percha, dibujada con sus medidas reales como la ficha técnica de un sastre. Elige una talla y crece o encoge mientras líneas finas dibujan el pecho, el largo y la manga en cm. Arrástrala y la tela gira en la percha para enseñar la espalda con su etiqueta, el bajo siguiéndola un momento después.',
    fitIncludes: ['Código en React + Tailwind, un canvas, sin otras librerías', 'Una sola tela que gira en la percha', 'Líneas de medida desde tu tabla de tallas', 'Tu color, claro y oscuro, movimiento reducido'],
    foldAbout: 'Una camiseta que se dobla sola como lo hace un dependiente: el lado izquierdo con su manga va detrás, luego el derecho, luego la mitad de abajo sube por detrás, y la camiseta doblada se deja en una pila. Entra la siguiente, en el siguiente color. Toca la pila y la de arriba vuelve y se desdobla. Con autoplay dobla y desdobla en bucle, para un escaparate o un vídeo.',
    foldIncludes: ['Código en React + Tailwind, CSS 3D, sin otras librerías', 'Seis piezas que se doblan por sus bisagras', 'Una pila en tus colores, tócala para desdoblar', 'Autoplay, claro y oscuro, movimiento reducido'],
    swatchAbout: 'Un muestrario de colores en un pasador de metal. Tócalo y se abre en abanico, las muestras de fuera salen las últimas; recórrelo y las muestras se levantan bajo tu dedo mientras las vecinas se apartan. Elige una y sale del abanico y se da la vuelta para enseñar el color entero, con su nombre, hex y RGB. Cada muestra es un muelle: se pasa, se asienta y se dobla un poco al moverse.',
    swatchIncludes: ['Código en React + Tailwind, sin otras librerías', 'Cada muestra un muelle, con flexión y rebote', 'Elegir, girar, copiar el hex; también con teclado', 'Autoplay, claro y oscuro, movimiento reducido'],
    setupAbout: 'Un onboarding sin formulario y sin pasos que ir pulsando: las preguntas están dentro de la app vacía, y cada respuesta se convierte en la pieza que construye. Escribes el nombre y sus letras vuelan a la barra lateral. Eliges un color y gotea y se extiende por la app como tinta. Invitas a tu equipo y cada avatar salta a la pila como una moneda lanzada. Eliges para qué es y sus paneles caen en la rejilla; luego la app crece hasta llenar la pantalla. En el móvil las preguntas suben en una hoja desde abajo.',
    setupIncludes: ['Código en React + Tailwind, sin otras librerías', 'Nombre, color, equipo y uso, con tus colores y paneles', 'Versión de móvil con barra de pestañas y hoja inferior', 'Teclado, reproducción automática para previews, claro y oscuro'],
    lookbookAbout: 'Un pequeño lookbook impreso que pasas con el dedo. La página se curva desde la esquina que coges, su dorso llega con su propia sombra, el pliegue coge la luz y la página de abajo se oscurece. Sigue cosida al lomo, así que nunca se estira; suéltala pasada la mitad y se pasa, antes vuelve. Cada look es una doble página de revista: el nombre en una serif enorme, un detalle, la referencia y el precio, y la foto a sangre.',
    lookbookIncludes: ['Código en React + Tailwind, sin librería 3D', 'Una página que se curva de verdad desde cualquier esquina', 'Dobles páginas de revista con tus fotos', 'Autoplay, claro y oscuro, movimiento reducido'],
    atelierAbout: 'El dashboard de una tienda de ropa maquetado como una revista de moda, y vivo. La caja del día rueda dígito a dígito; cada pedido entra con su prenda, talla y ciudad; los más vendidos y las ciudades se adelantan cuando cambia el ranking; el stock por talla se apaga al venderse, las últimas unidades en rojo; y las ventas del día se dibujan frente a las de ayer.',
    atelierIncludes: ['Código en React + Tailwind, un archivo, sin otras librerías', 'Pedidos en vivo, más vendidos, ciudades, stock por talla', 'Ventas por hora frente a ayer', 'Del móvil al escritorio, claro y oscuro'],
    snowIncludes: ['Código en React + Tailwind, un canvas, sin otras librerías', 'Funciona con cualquier componente: añade data-snow', 'Limpiar, parar, y en toda la página o en una caja', 'StackD Snow para Mac: nieve en tus ventanas'],
    bagdropAbout: 'Una pequeña tienda en una pieza, editorial: productos en columnas altas, tipo mono pequeño y la bolsa en la cabecera. Arrastra una foto y la bolsa crece para enseñar dónde va; suéltala y entra, la bolsa baja un poco y BAG (2) rueda a 3. Toca la bolsa para ver el pedido y Pagar imprime un ticket de papel con lo pagado.',
    bagdropIncludes: ['Código en React + Tailwind y los sonidos de StackD', 'Arrastrar a la bolsa o Añadir, tallas, guardar', 'Panel de la bolsa con − / +, Pagar con línea', 'Ticket de papel con código de barras, claro y oscuro'],
    densityAbout: 'Un listado de productos con un solo control: cuántas columnas. 1 es un lookbook con los detalles junto a cada foto, 2 y 4 son la tienda, 8 es una hoja de contactos con números. Cada foto viaja a su sitio nuevo, fila a fila como una ola, y la que mirabas se queda quieta. Se cambia con el dial, + y −, o pellizcando.',
    densityIncludes: ['Código en React + Tailwind, sin otras librerías', '1 · 2 · 4 · 8 columnas, el texto cambia con el tamaño', 'Dial, + / −, pellizco en el trackpad, dos dedos en el móvil', 'Se desplaza con la página o en su propia caja'],
    productAbout: 'Un producto, editorial: las fotos en columna y los detalles al lado. Elige una talla y se estira hasta ser el botón de Añadir mientras las demás se pliegan; Añadir, y se encoge a un tick mientras salta el contador de la bolsa. Otro color baja sobre las fotos como una cortina, y el contador rueda al desplazarte.',
    productIncludes: ['Código en React + Tailwind, sin otras librerías', 'La talla se convierte en el botón de Añadir, con tick', 'Cortina de color, contador de fotos que rueda, tallas agotadas', 'Detalles fijos en escritorio, Añadir fijo en el móvil'],
    accentLabel: 'Acento',
    orderAbout: 'Dónde está un pedido, editorial: el estado en tipo grande y fino, y los pasos en una línea fina que se dibuja hasta donde está el pedido. Cada paso toma su fecha cuando la línea llega; cuando el pedido avanza, la línea sigue y el estado se escribe de nuevo letra a letra. Entregado, y cae un sello.',
    orderIncludes: ['Código en React + Tailwind, sin otras librerías', 'Línea que se dibuja hasta el paso, fechas y una nota', 'Sello de entregado, artículos, número de seguimiento con Copiar', 'En horizontal en escritorio, en vertical en el móvil'],
    orderStatus: 'Estado',
    edheroAbout: 'La primera pantalla de una tienda, editorial: tu nombre como una palabra gigante y pálida, etiquetas pequeñas en mono y un mosaico de fotos en blanco y negro. Las coordenadas siguen al cursor, una foto pasa a color mientras su nombre y precio se escriben letra a letra, al bajar el mosaico se desliza de lado, y [+] lleva cada foto a la cuadrícula de la tienda.',
    edheroIncludes: ['Código en React + Tailwind y el Density grid', 'Palabra gigante, coordenadas y pie de foto en vivo', 'Mosaico que se desliza de lado al bajar', '[+] lleva las fotos a la cuadrícula y vuelve'],
    lavaAbout: 'Una palabra, un círculo o una persona dibujados con filas de barritas redondeadas. La pintura se mueve como lava bajo cristal: manchas suaves que se funden despacio, cada barra con un borde brillante, y tu cursor la remueve. Cromo, cuatro mapas de color o tinta plana.',
    lavaIncludes: ['Código en React + Tailwind, un canvas, sin otras librerías', 'Cualquier palabra, un círculo o una persona', 'Cromo, neón, fuego, mar, pop o tinta plana', 'Solo se mueve en pantalla, quieto con movimiento reducido'],
    lavaShape: 'Forma',
    lavaWord: 'Palabra',
    lavaCircle: 'Círculo',
    lavaPerson: 'Persona',
    lavaPaint: 'Pintura',
    snowFalling: 'Nieve',
    snowPreview: 'Vista',
    snowMac: 'Escritorio Mac',
    snowWeb: 'Componentes',
    snowClear: 'Limpiar nieve',
    avatarIncludes: ['Archivo de Figma, todos los estados, claro y oscuro', 'Código en React + Tailwind, con el Bot incluido', 'Arrastrar y soltar, recortar, zoom, pellizco', 'Te da una imagen cuadrada en JPEG, WebP o PNG', 'Ratón, táctil y teclado'],
    cookiesIncludes: ['Archivo de Figma, en reposo y personalizar, claro y oscuro', 'Código en React + Tailwind, con el Bot incluido', 'Recuerda la elección (localStorage) y llama a onChoice', 'Tus textos y tus propias categorías', 'Interruptores reales para lectores de pantalla, claro y oscuro'],
    chromeIncludes: ['Código en React + Tailwind, un canvas, sin otras librerías', 'Cromo y cuatro mapas de color en bandas duras', 'El Bot, cualquier palabra y tres formas más', 'Respeta el movimiento reducido'],
    heatIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, un canvas, sin otras librerías', 'Cualquier palabra, el Bot o puntos', 'Tres paletas o tus propios colores'],
    splitAbout: 'Una lista larga partida por el centro: en cada línea un nombre termina en el centro y el siguiente empieza ahí. Pasa por encima y las líneas se separan alrededor del cursor como bajo una lupa, y la misma lupa las vuelve negritas: finas lejos, gruesas donde estás. Sigue al cursor arriba y abajo.',
    splitIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Tu lista, tu tamaño y lo que se abre', 'Ratón y táctil, respeta el movimiento reducido'],
    tapeAbout: 'Un slider que se tira como una cinta métrica de verdad. Agarra el gancho y tira: la cinta sale de su caja con las marcas pasando, la bobina se ve adelgazar por la ventana y la lectura en la boca de la caja es el valor. Suéltala y vuelve de golpe; con el bloqueo puesto, se queda donde la dejas. El Bot es el eje de la bobina y mira el gancho.',
    tapeIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind y el Bot de StackD', 'Tus unidades, mínimo, máximo y paso', 'Teclado, lectores de pantalla y movimiento reducido'],
    labelAbout: 'Un campo de etiquetas que funciona como la etiquetadora de una tienda de ropa. El Bot está al lado de una máquina de línea fina; escribe y cada letra se imprime en la tira que sale por la ranura. Pulsa Enter (o Cortar) y la tira cae al riel de abajo como una etiqueta colgante con su hilo y su número, y se balancea un poco antes de quedarse quieta. Toca una etiqueta para cortar el hilo y se cae.',
    labelIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind y el Bot de StackD', 'Un input real: pegar, teclado móvil, lectores de pantalla', 'Claro y oscuro, respeta el movimiento reducido'],
    asciiAbout: 'El Bot impreso en trama: una bola de puntos de tinta, sombreada como si le diera la luz desde arriba a la izquierda, con los ojos en blanco. Siguen tu cursor por la página y parpadean de vez en cuando. Pasa por encima y los puntos bajo tu mano se vuelven caracteres, más densos justo debajo, y vuelven a ser puntos a lo largo del rastro mientras se enfría. Pulsa y sale una onda de caracteres.',
    asciiIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind y el Bot de StackD', 'Nueve cuerpos, cuatro tipos de ojos, cuatro juegos de glifos', 'Claro y oscuro, respeta el movimiento reducido'],
    glyphsLabel: 'Glifos',
    flowpicsAbout: 'Fotos en una bandeja oscura, en 3D de verdad: la del centro de frente y grande, con su título; las de los lados abiertas en abanico, cada una bajo la siguiente, con sombra y fundiéndose en negro. Arrastra y la fila sigue tu dedo; lánzala y avanza una o dos y se asienta. En reposo flotan. La del frente cede bajo el puntero; púlsala y se adelanta.',
    flowpicsIncludes: ['Archivo de Figma horizontal y vertical', 'Código React + Tailwind, sin otras librerías', 'Tus fotos, títulos y créditos', 'Ratón, táctil, rueda y teclado'],
    directionLabel: 'Dirección',
    horizontalL: 'Horizontal',
    verticalL: 'Vertical',
    promoAbout: 'Una etiqueta de descuento hecha de píxeles, cada uno relleno de puntos de semitono como la imprenta antigua. El cupón entra de un barrido y la cifra aparece fila a fila mientras crecen sus puntos. Señálala y te sigue una lupa de semitono: los puntos se hinchan y el negro enseña su grano. Haz clic y se vuelve a construir.',
    promoIncludes: ['Código React + Tailwind, sin otras librerías', 'Tu propio texto: dígitos y - + % $ € .', 'Clara y oscura, cualquier tamaño de píxel', 'Ratón y táctil; respeta reduced motion'],
    promoValue: 'Valor',
    globeAbout: 'Dónde están tus usuarios, en un mundo hecho de puntos. La tierra se oscurece donde hay más gente, como un mapa de calor que puedes girar, y cada ciudad levanta una columna tan alta como su público. Arrastra para girarlo, pellizca para hacer zoom, señala una ciudad para ver cuántos hay y haz clic para que el globo gire hacia ella. El mapa va dentro, no hay nada que cargar.',
    globeIncludes: ['Archivo de Figma, claro y oscuro', 'Código React + Tailwind, sin otras librerías', 'Tus ciudades y usuarios, color y zoom', 'Arrastrar, pellizcar y táctil'],
    globeAccent: 'Color',
    globeArcs: 'Arcos',
    globeOn: 'Sí',
    globeOff: 'No',
    chatAbout: 'Un chat pequeño donde hablas con el Bot y se nota que escucha. Mira el campo mientras escribes, mira arriba mientras piensa, mueve la boca mientras la respuesta entra palabra a palabra y su cara toma el tono de la respuesta. Conecta tus propias respuestas: un modelo de IA, unas preguntas frecuentes, lo que quieras.',
    chatIncludes: ['Archivo de Figma, claro y oscuro', 'Código React + Tailwind, con el Bot', 'Tus respuestas, nombre, saludo y sugerencias', 'Teclado y táctil'],
    folderAbout: 'Una carpeta para un panel que se siente blanda. Arrastra archivos desde el escritorio y la solapa se abre para recibirlos; cada uno entra volando en arco y la carpeta se aplasta como una esponja al recibirlo. Pasa el ratón y los papeles asoman y se abren en abanico. Las fotos se ven como copias, el resto como hojas con su extensión.',
    folderIncludes: ['Archivo de Figma, claro y oscuro', 'Código React + Tailwind, sin otras librerías', 'Archivos y fotos reales, o tu propio botón', 'Arrastrar y soltar, ratón y táctil'],
    dashAbout: 'Un panel entero que se siente vivo, hecho con piezas de StackD: el Jelly sidebar, tarjetas cuyos números ruedan, una gráfica que se dibuja sola, el Dotted globe con tus usuarios, un feed en directo de lo que pasa y los despliegues de la semana. Cambia el periodo, y se ordena según su propio ancho: barra abierta, plegada en iconos o en una columna en el móvil.',
    paywallAbout: 'Un paywall tranquilo que se siente vivo. Los planes son tarjetas cuadradas con imagen en un flujo: el elegido queda en el centro y se inclina hacia tu cursor. El ASCII Bot cambia de forma con el plan, los precios ruedan al pasar a anual y cada plan de pago recibe un sello de Pixel promo con lo que ahorra. Dos diseños a elegir: escritorio en dos mitades, o móvil con tarjetas que deslizas. Sonidos suaves con el altavoz encendido.',
    paywallIncludes: ['React + Tailwind, con el ASCII Bot, Pixel promo y los sonidos gratis', 'Diseño de escritorio y de móvil', 'Tus planes, precios, imágenes y botón', 'Claro y oscuro; respeta reduced motion'],
    layout: 'Diseño',
    desktop: 'Escritorio',
    mobile: 'Móvil',
    dashIncludes: ['Archivo de Figma, claro y oscuro, escritorio y móvil', 'Código React + Tailwind de cada pieza', 'Live chart y Live feed incluidos', 'Se ordena solo del móvil al escritorio'],
    soundAbout: 'Hecho en el navegador con Web Audio: sin archivos que cargar ni licencias. Los sonidos de StackD son el Bot diciendo algo pequeñito, o tocando en una banda. Apagado hasta que el usuario activa el sonido; ajusta el tono y el volumen donde lo uses.',
    soundIncludes: ['El sonido en código (sounds.ts, con todos los sonidos de StackD)', 'Un archivo WAV', 'Un interruptor para activar y apagar el sonido', 'Tono y volumen en cada uso'],
    soundIncludesFree: ['El sonido en código (sounds.ts, con los 5 sonidos gratis)', 'Un archivo WAV', 'Un interruptor para activar y apagar el sonido', 'Tono y volumen en cada uso'],
    soundFree: 'Gratis',
    soundPack: 'Pro',
    soundInPack: 'Parte de StackD Pro, con todos los demás sonidos.',
    soundNotes: 'Para melodías, juegos y pequeñas fanfarrias.',
    soundNotesInclude: 'Cualquier nota, sostenida lo que quieras',
    soundInFree: 'Uno de los 5 sonidos gratis de StackD: boop, blink, blob, yep y nope.',
    shapeWord: 'Palabra',
    sideAbout: 'El menú lateral de una app, en gelatina. Pliégalo en una barra de iconos o ábrelo: el ancho rebota un poco. El blob negro bajo la sección activa se desliza a la siguiente estirándose. En la barra, al señalar un icono sale su nombre al lado; los grupos se abren y sus elementos caen uno a uno. Abajo, tú, con el Bot de avatar.',
    sideIncludes: ['Archivo de Figma abierto y plegado', 'Código React + Tailwind, con el Bot', 'Tus secciones, grupos, contadores e iconos', 'Ratón, táctil y teclado ( [ pliega )'],
    wheelAbout: 'Una rueda para elegir, como la de iOS pero tranquila y editorial: en reposo solo se ve lo elegido, en letra fina entre dos líneas finas y con su número en mono. Gírala y las vecinas se curvan en la rueda mientras una regla de marcas gira con ella en el lateral. Lánzala y aterriza con suavidad. Da vueltas para horas y minutos; texto o iconos.',
    wheelIncludes: ['Archivo de Figma en reposo y girando', 'Código React + Tailwind, sin otras librerías', 'Texto o iconos, con o sin vueltas', 'Táctil, rueda del ratón y teclado'],
    wheelTime: 'Hora',
    wheelBots: 'Bots',
    wheelTalk: 'Charlar cada día a las',
    wheelChoose: 'Elige tu Bot',
    flowAbout: 'Un lienzo de automatización: nodos sobre un tablero de puntos, unidos por cables suaves. Arrastra un nodo y sus cables le siguen como gelatina. Pulsa Run y el Bot recorre los cables de nodo en nodo, estirándose al acelerar y aplastándose al llegar; cada nodo trabaja, marca su tiempo y su tick, y la condición elige rama verde o roja.',
    flowIncludes: ['Archivo de Figma con cada estado', 'Código React + Tailwind, con el Bot', 'Tus nodos, cables y condiciones; onStep para trabajo real', 'Ratón, táctil y teclado'],
    heroAbout: 'Un hero para móvil: una píldora con tu nombre y un menú que se hincha en panel, un titular y una imagen viva. Tres artes: un halo que respira y se inclina hacia tu dedo (al pulsar sale una onda), un degradado pixelado que se enfoca donde tocas, y nubes de color tras cristal acanalado. El texto entra palabra a palabra.',
    heroIncludes: ['Archivo de Figma con las tres artes', 'Código React + Tailwind, sin otras librerías', 'Tus textos, enlaces y colores', 'Ratón, táctil y teclado'],
    artLabel: 'Arte',
    hexAbout: 'Una tarjeta de panel con un panal de hexágonos: cuanto más caliente el dato, más cálido el color. Aparece con rebote desde el centro. Señala un hexágono y sube con un bamboleo mientras los vecinos ceden; señala un dato de la leyenda y solo sus hexágonos quedan encendidos. Cambia el rango y el panal se aplasta y cambia de color. More analysis abre las filas con el detalle.',
    hexdashAbout: 'El rendimiento de una tienda en tinta y papel. Un embudo en directo por el que los clientes pasan como puntitos y los que se van caen en cada paso; un radar hexagonal de seis métricas, esta semana sobre la anterior, que reordenas arrastrando una métrica a una esquina; fuentes de tráfico como líneas de puntos, ventas por hora e ingresos por plan en barras píldora. Se ordena según su propio ancho, del móvil al escritorio.',
    hexdashIncludes: ['Archivo de Figma, claro y oscuro, escritorio y móvil', 'Código React + Tailwind, un archivo más el sidebar y el Bot', 'Embudo en directo, radar que se reordena, tres gráficas', 'Se ordena solo del móvil al escritorio'],
    hexIncludes: ['Archivo de Figma con cada estado', 'Código React + Tailwind, sin otras librerías', 'Tus datos: cualquier número de hexágonos y rangos', 'Ratón, táctil y teclado'],
    genAbout: 'Un marco vacío con una píldora. Pulsa Generate y, mientras tu modelo trabaja, una neblina se mueve y el contador avanza, con el Bot escaneando el marco desde la píldora. Cuando llega la imagen se forma como una imagen generada: primero unas masas suaves bajo una superficie líquida, luego las formas encuentran sus bordes y al final el grano cae en puntos de tinta y se funde en la foto. El contador sube a trompicones, como un trabajo de verdad, y se queda un momento en 100. Si falla, la neblina se seca en puntos de tinta, el Bot mira abajo y la píldora lo dice, con Reintentar.',
    genIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind y el Bot de StackD', 'Se conecta a cualquier modelo: resuelve con la imagen o lanza un error', 'Claro y oscuro, respeta el movimiento reducido'],
    resultLabel: 'Resultado',
    works: 'Funciona',
    fails: 'Falla',
    accAbout: 'Fotos que comparten un marco fijo. Apunta a una y se abre; las demás ceden justo el espacio que gana, y sus vecinas se abren un poco también, así que todo el conjunto se inclina hacia ti con un muelle de gelatina. En la cuadrícula, la foto abre su columna y su fila a la vez, como una lupa sobre una hoja de contactos. Las fotos se recortan, nunca se estiran, y no hay nada encima: el título va debajo.',
    accIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind', 'Cuadrícula, filas o columnas; apertura, alcance, rebote y separación', 'Ratón, táctil y teclado; respeta el movimiento reducido'],
    layoutLabel: 'Diseño',
    gridL: 'Cuadrícula',
    rowsL: 'Filas',
    columnsL: 'Columnas',
    radialAbout: 'Un menú redondo cortado como un cítrico, siempre en pantalla: gajos gruesos alrededor de un centro hueco donde está el Bot, que mira adonde apuntas. Cada gajo tiene una pequeña pastilla de pulpa; apunta o pulsa y la pastilla se hincha hasta llenar el gajo, como gelatina, y vuelve a encogerse al salir. Al pulsar se aplasta y empuja a los vecinos. Los gajos con más dentro convierten el anillo en esa sección; pulsa el Bot para volver. Números grandes para contadores e iconos rellenos para el resto.',
    radialIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind y el Bot de StackD', 'Secciones anidadas, contadores e iconos rellenos', 'Ratón, táctil y teclado; respeta el movimiento reducido'],
    ringAbout: 'En qué se fue el dinero: un anillo de píldoras de tinta, cada una del tamaño de su gasto; las pequeñas se enrollan en gotas. Pasa por encima y se hincha mientras el centro cuenta hasta su cifra. Tócala para dejarla fuera: se desprende y cae, las demás fluyen hasta cerrar el hueco y el total baja. Tócala bajo el anillo para devolverla.',
    ringIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Tus categorías, iconos, colores y moneda', 'Teclado y lectores de pantalla'],
    barsAbout: 'Una tarjeta de tráfico con una barra apilada por día, una cápsula por fuente y la parte que rebotó bajo la línea. Recórrela y la columna se abre: sus cápsulas se separan para leer cada una, el número grande cuenta hasta ese día y la leyenda muestra el desglose. Día / Semana hace crecer las barras otra vez en ola.',
    morphAbout: 'Una forma hecha de puntos: el Bot de StackD, un corazón, tu palabra, un rayo y una estrella. Pasa por encima y los puntos giran alrededor del cursor como un dedo en el agua. Toca y salen en remolino, y luego se enroscan en la siguiente forma, empezando donde pulsaste. Si lo dejas solo, cambia de forma por sí mismo.',
    morphIncludes: ['Archivo de Figma con todas las formas', 'Código en React + Tailwind, sin otras librerías', 'Tu palabra, tus formas y su orden', 'Ratón y táctil, respeta el movimiento reducido'],
    barsIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Tus días y semanas, series, nombres y colores', 'Ratón y táctil, lista para lectores de pantalla'],
    dotsLabel: 'Puntos',
    paletteLabel: 'Paleta',
    clockAbout: 'Un reloj por ciudad. Arrastra el minutero de cualquiera y todos giran a la vez, así encuentras una hora que va bien a todos. Al soltar se desliza al cuarto de hora más cercano. Cuando todas las ciudades están en horario de trabajo, un pequeño aviso lo dice. Ahora vuelve a la hora real.',
    clockIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Zonas horarias reales y horario de verano, cualquier ciudad', 'Blanco, negro, o día y noche por ciudad'],
    panelsLabel: 'Paneles',
    dayNight: 'Día / noche',
    memoAbout: 'Una nota de voz que recortas. Arrastra las dos asas: lo que dejas fuera se encoge en puntos, y si sueltas cerca de una pausa el asa se desliza hasta ella, así nunca cortas una palabra a medias. Dale a play y el Bot dice la nota. Guardar lanza un anillo de luz por la tarjeta.',
    memoIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Lee cualquier archivo de audio: forma de onda y pausas', 'Ratón, táctil y teclado, funciona con lectores de pantalla'],
    compareIncludes: ['Archivo de Figma con el slider y sus estados', 'Código en React + Tailwind, sin otras librerías', 'Ratón, táctil y teclado, funciona con lectores de pantalla', 'Tus propias imágenes y etiquetas, cualquier tamaño, cuánto se curva'],
    lineLabel: 'Línea',
    jellyLabel: 'Gelatina',
    autoLabel: 'Auto',
    tilesLabel: 'Baldosas',
    soft: 'Suave',
    thick: 'Grueso',
    small: 'Pequeñas',
    large: 'Grandes',
    unknown: 'Desconocido',
    dropIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, con el Bot', 'Soltar, clic, pegar, teclado y lectores de pantalla', 'Conecta cualquier subida: progreso, cancelar y reintentar'],
    icons: 'Iconos',
    shapeLabel: 'Forma',
    hoverNotch: 'Pasa el ratón por el notch',
    notch: 'Notch',
    island: 'Isla',
    dialAbout: 'Un mando que se gira arrastrando en círculo. Sigue tu dedo con suavidad mientras el valor y el anillo de marcas avanzan a pasos, y al soltar encaja con un pequeño rebote. En los extremos cede un poco, como goma. Gíralo.',
    dialIncludes: ['Archivo de Figma con todos los estados', 'Código en React + Tailwind, sin otras librerías', 'Ratón, táctil y teclado, compatible con lectores de pantalla', 'Cualquier rango, paso, etiqueta y color'],
    buy: 'Comprar',
    autoClose: 'Cierre automático',
    theme: 'Tarjeta',
    light: 'Blanca',
    darkT: 'Negra',
    bot: 'Bot',
    on: 'Sí',
    off: 'No',
    soonGet: 'Próximamente',
    get: 'Consíguelo gratis',
    emailNote: 'Se consigue a través de Gumroad. El archivo de Figma y el código llegan a tu correo.',
    install: 'Instalar con shadcn',
    installAfterEmail: 'Consigue el código con tu email abajo para ver el comando.',
    copy: 'Copiar',
    copied: 'Copiado',
    setup: 'Configúralo una vez tras comprar',
    setupJson: 'Añade el registro de StackD a components.json:',
    setupKey: 'Pon la clave del recibo de StackD Pro en .env.local.',
    cats: { seasonal: 'Temporada', templates: 'Plantillas', commerce: 'E-commerce', sounds: 'Sonidos', ai: 'IA', characters: 'Personajes', buttons: 'Botones', inputs: 'Campos', loaders: 'Cargas', cards: 'Tarjetas', notifications: 'Notificaciones', text: 'Texto', widgets: 'Widgets', navigation: 'Navegación', media: 'Imágenes', audio: 'Audio' },
  },
}

type Cat = keyof (typeof COPY)['en']['cats']
const CATS = Object.keys(COPY.en.cats) as Cat[]

// The live components, with their category
type SndId = `snd-${SoundName}`
type Id = SndId | 'fury' | 'sheet' | 'pulse' | 'pocket' | 'contrail' | 'setup' | 'bagdrop' | 'size' | 'fit' | 'fold' | 'density' | 'product' | 'order' | 'edhero' | 'lava' | 'snow' | 'avatar' | 'cookies' | 'chrome' | 'hexdash' | 'paywall' | 'promo' | 'atelier' | 'swatch' | 'lookbook' | 'chat' | 'folder' | 'globe' | 'wheel' | 'records' | 'side' | 'flow' | 'hero' | 'hex' | 'bot' | 'prompt' | 'pay' | 'stat' | 'notify' | 'flap' | 'dial' | 'timer' | 'login' | 'tabs' | 'feedback' | 'palette' | 'drop' | 'loader' | 'otp' | 'glass' | 'swap' | 'compare' | 'memo' | 'clock' | 'pull' | 'activity' | 'heat' | 'ring' | 'bars' | 'morph' | 'squeeze' | 'split' | 'tape' | 'label' | 'ascii' | 'radial' | 'gen' | 'acc' | 'status' | 'sale'
// Shop order (not the kit numbers): the Bot first (most visits are on mobile, where this is the first thing seen), then the liveliest, the three picture ones kept apart
// Most striking first; the Bot stays first (half of all downloads)
const ITEMS: { id: Id; cat: Cat }[] = [
  // the most visual first (9 dec 2026): the newest editorial pieces and Radial menu, the most downloaded
  { id: 'sheet', cat: 'media' },
  { id: 'fury', cat: 'characters' },
  { id: 'lookbook', cat: 'commerce' },
  { id: 'contrail', cat: 'text' },
  { id: 'setup', cat: 'templates' },
  { id: 'fold', cat: 'commerce' },
  { id: 'swatch', cat: 'inputs' },
  { id: 'atelier', cat: 'templates' },
  { id: 'radial', cat: 'navigation' },
  { id: 'lava', cat: 'text' },
  { id: 'edhero', cat: 'commerce' },
  { id: 'bagdrop', cat: 'commerce' },
  { id: 'density', cat: 'commerce' },
  { id: 'product', cat: 'commerce' },
  { id: 'chrome', cat: 'text' },
  { id: 'globe', cat: 'widgets' },
  { id: 'records', cat: 'media' },
  { id: 'fit', cat: 'commerce' },
  { id: 'size', cat: 'commerce' },
  { id: 'order', cat: 'commerce' },
  { id: 'bot', cat: 'characters' },
  { id: 'paywall', cat: 'templates' },
  { id: 'promo', cat: 'text' },
  { id: 'cookies', cat: 'notifications' },
  { id: 'avatar', cat: 'inputs' },
  { id: 'hexdash', cat: 'templates' },
  { id: 'folder', cat: 'widgets' },
  { id: 'gen', cat: 'ai' },
  { id: 'chat', cat: 'ai' },
  { id: 'hex', cat: 'cards' },
  { id: 'hero', cat: 'cards' },
  { id: 'flow', cat: 'widgets' },
  { id: 'side', cat: 'navigation' },
  { id: 'wheel', cat: 'inputs' },
  { id: 'pull', cat: 'loaders' },
  { id: 'palette', cat: 'navigation' },
  { id: 'prompt', cat: 'ai' },
  { id: 'label', cat: 'inputs' },
  { id: 'tape', cat: 'inputs' },
  { id: 'split', cat: 'text' },
  { id: 'activity', cat: 'cards' },
  { id: 'clock', cat: 'widgets' },
  { id: 'flap', cat: 'text' },
  { id: 'dial', cat: 'inputs' },
  { id: 'glass', cat: 'media' },
  { id: 'drop', cat: 'inputs' },
  { id: 'tabs', cat: 'navigation' },
  { id: 'pay', cat: 'buttons' },
  { id: 'squeeze', cat: 'buttons' },
  { id: 'login', cat: 'inputs' },
  { id: 'notify', cat: 'notifications' },
  { id: 'status', cat: 'notifications' },
  { id: 'pulse', cat: 'notifications' },
  { id: 'pocket', cat: 'inputs' },
  { id: 'sale', cat: 'cards' },
  { id: 'stat', cat: 'cards' },
  { id: 'timer', cat: 'widgets' },
  { id: 'loader', cat: 'loaders' },
  { id: 'otp', cat: 'inputs' },
  { id: 'feedback', cat: 'inputs' },
  { id: 'snow', cat: 'seasonal' },
  // Off the store (4 dec 2026), too close to Bencho's blocks; to be redesigned in our own style: Card swap, Image
  // accordion, Dot morph, Heat word, ASCII Bot, Voice memo, Before/after, Spending ring, Stacked bars.
  // the sounds, last: in their own category
  // Rainbow first: the newest, and the one for the best moment (paid, all done)
  ...[...SOUND_NAMES].sort((a, b) => +(b === 'rainbow') - +(a === 'rainbow')).map((n) => ({ id: `snd-${n}` as SndId, cat: 'sounds' as Cat })),
]

// The paid ones; everything else is free
// Squeeze button and Split list are free, like the next new ones for now
// 24 dec 2026: eight everyday pieces made free (OTP input, Pull to refresh, Elastic tabs, File drop, Focus timer, World clock, Bot loader, Glass tiles)
const PRICE: Partial<Record<Id, string>> = {
  // a Pro sound (the free five have no price)
  ...Object.fromEntries(SOUND_NAMES.filter((n) => !FREE_SOUNDS.includes(n)).map((n) => [`snd-${n}`, '€7'])), bagdrop: '€7', flap: '€7', dial: '€7', login: '€7', feedback: '€7', palette: '€7', swap: '€7', compare: '€7', memo: '€7', activity: '€7', heat: '€7', ring: '€7', bars: '€7', morph: '€7', fury: 'Pro', sheet: 'Pro', snow: 'Pro', contrail: 'Pro', radial: 'Pro', lookbook: 'Pro', lava: 'Pro', swatch: 'Pro', chrome: 'Pro', globe: 'Pro', records: 'Pro', fit: 'Pro', promo: 'Pro', paywall: 'Pro', folder: 'Pro', gen: 'Pro', flow: 'Pro' }


// Body colour, and the eye colour that reads on it
const COLORS = [
  { name: 'White', body: '#FFFFFF', eyes: '#141310' },
  { name: 'Ink', body: '#141310', eyes: '#FFFFFF' },
  { name: 'Wine', body: '#901919', eyes: '#FFFFFF' },
  { name: 'Olive', body: '#6C8544', eyes: '#FFFFFF' },
  { name: 'Ochre', body: '#BE9344', eyes: '#FFFFFF' },
  { name: 'Lilac', body: '#C9B8FF', eyes: '#141310' },
]

// Where each component is delivered
const GUMROAD: Record<Id, string> = {
  // the five free sounds are one free product, the other nine come in the €7 pack
  // sounds aren't on Gumroad: each one's page has its download (the link is only its key here)
  ...(Object.fromEntries(SOUND_NAMES.map((n) => [`snd-${n}`, `https://www.stackd.codes/components/sound-${n}`])) as Record<SndId, string>),
  bot: 'https://arnolop.gumroad.com/l/stackd?wanted=true',
  prompt: 'https://arnolop.gumroad.com/l/prompt_bar?wanted=true',
  pay: 'https://arnolop.gumroad.com/l/slide_to_pay?wanted=true',
  stat: 'https://arnolop.gumroad.com/l/stat_card?wanted=true',
  notify: 'https://arnolop.gumroad.com/l/notification_stack?wanted=true',
  status: '/components/rolling-status', // free, downloaded from the site
  sale: '/components/sale-card', // free, downloaded from the site
  pulse: '/components/pulse-pill', // free, downloaded from the site
  pocket: '/components/notch-pocket', // free, downloaded from the site
  flap: 'https://arnolop.gumroad.com/l/split_flap?wanted=true',
  dial: 'https://arnolop.gumroad.com/l/rotary_dial?wanted=true',
  timer: 'https://arnolop.gumroad.com/l/focus_timer?wanted=true',
  login: 'https://arnolop.gumroad.com/l/bot_login?wanted=true',
  tabs: 'https://arnolop.gumroad.com/l/Elastictabs?wanted=true',
  feedback: 'https://arnolop.gumroad.com/l/feedback?wanted=true',
  palette: 'https://arnolop.gumroad.com/l/command_palette?wanted=true',
  drop: 'https://arnolop.gumroad.com/l/file_drop?wanted=true',
  loader: 'https://arnolop.gumroad.com/l/bot_loader?wanted=true',
  otp: 'https://arnolop.gumroad.com/l/otp_input?wanted=true',
  glass: 'https://arnolop.gumroad.com/l/glass_tiles?wanted=true',
  swap: 'https://arnolop.gumroad.com/l/card_swap?wanted=true',
  compare: 'https://arnolop.gumroad.com/l/before_after?wanted=true',
  memo: 'https://arnolop.gumroad.com/l/voice_memo?wanted=true',
  clock: 'https://arnolop.gumroad.com/l/world_clock?wanted=true',
  pull: 'https://arnolop.gumroad.com/l/pull_to_refresh?wanted=true',
  activity: 'https://arnolop.gumroad.com/l/activity?wanted=true',
  heat: 'https://arnolop.gumroad.com/l/heat_word?wanted=true',
  ring: 'https://arnolop.gumroad.com/l/spending_ring?wanted=true',
  bars: 'https://arnolop.gumroad.com/l/ptmot',
  morph: 'https://arnolop.gumroad.com/l/dot_morph',
  squeeze: 'https://arnolop.gumroad.com/l/squeeze_button?wanted=true',
  split: 'https://arnolop.gumroad.com/l/split_list?wanted=true',
  tape: 'https://arnolop.gumroad.com/l/tape_measure?wanted=true',
  ascii: 'https://arnolop.gumroad.com/l/ascii_bot?wanted=true',
  radial: 'https://arnolop.gumroad.com/l/radial_menu?wanted=true',
  chrome: 'https://arnolop.gumroad.com/l/chrome_word?wanted=true',
  cookies: 'https://arnolop.gumroad.com/l/bot_cookies?wanted=true',
  avatar: 'https://arnolop.gumroad.com/l/bot_avatar?wanted=true',
  snow: '/components/snow-layer', // StackD Pro only: no Gumroad product
  lava: '/components/lava-lines', // free, downloaded from the site
  bagdrop: '/components/bag-drop', // StackD Pro only: no Gumroad product
  density: '/components/density-grid', // free, downloaded from the site
  product: '/components/product-page', // free, downloaded from the site
  order: '/components/order-tracker', // free, downloaded from the site
  contrail: '/components/contrail', // StackD Pro only (code and Mac app): no Gumroad product
  fury: '/components/bot-fury', // StackD Pro only (code and the 3D Bot in the Mac app)
  sheet: '/components/model-sheet', // StackD Pro only
  setup: '/components/workspace-setup', // free, downloaded from the site
  size: '/components/size-guide', // free, downloaded from the site
  fit: '/components/fit-preview', // free, downloaded from the site
  fold: '/components/fold', // free, downloaded from the site
  lookbook: '/components/lookbook', // free, downloaded from the site
  swatch: '/components/swatch-fan', // free, downloaded from the site
  edhero: '/components/editorial-hero', // free, downloaded from the site
  // Not on Gumroad yet: the button says Coming soon
  label: 'https://arnolop.gumroad.com/l/label_maker?wanted=true',
  gen: 'https://arnolop.gumroad.com/l/generate?wanted=true',
  hex: 'https://arnolop.gumroad.com/l/hex_performance?wanted=true',
  hero: 'https://arnolop.gumroad.com/l/hero_card?wanted=true',
  flow: 'https://arnolop.gumroad.com/l/workflow_canvas?wanted=true',
  side: 'https://arnolop.gumroad.com/l/jelly_sidebar?wanted=true',
  wheel: 'https://arnolop.gumroad.com/l/wheel_picker?wanted=true',
  globe: 'https://arnolop.gumroad.com/l/dotted_globe?wanted=true',
  chat: 'https://arnolop.gumroad.com/l/bot_chat?wanted=true',
  atelier: '/components/atelier', // free, downloaded from the site
  hexdash: 'https://arnolop.gumroad.com/l/hex_dashboard?wanted=true',
  promo: 'https://arnolop.gumroad.com/l/pixel_promo?wanted=true',
  paywall: 'https://arnolop.gumroad.com/l/bot_paywall?wanted=true',
  folder: 'https://arnolop.gumroad.com/l/jelly_folder?wanted=true',
  records: 'https://arnolop.gumroad.com/l/record_flow?wanted=true',
  acc: 'https://arnolop.gumroad.com/l/image_accordion?wanted=true',
}

const tile = 'relative h-full min-h-[inherit] overflow-hidden'


/**
 * A tile only exists while it's on screen or about to be. Further away it's an empty square of the same size, so its
 * animations, timers and canvases stop: with dozens of live components, keeping them all running made laptops hot.
 * It mounts just over half a screen ahead (so it's ready when you get there) and lets go a screen behind; while it's
 * mounted but not on screen, the browser skips drawing it (content-visibility), so only what you see costs anything.
 * A tile with its pop-up open stays, whatever the scroll.
 */
function Near({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const d = el.current
    if (!d) return
    const open = () => !!d.querySelector('dialog[open]')
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setOn(true) }, { rootMargin: '60% 0px' })
    const far = new IntersectionObserver(([e]) => { if (!e.isIntersecting && !open()) setOn(false) }, { rootMargin: '120% 0px' })
    const here = new IntersectionObserver(([e]) => setSeen(e.isIntersecting || open()), { rootMargin: '40px 0px' })
    near.observe(d); far.observe(d); here.observe(d)
    return () => { near.disconnect(); far.disconnect(); here.disconnect() }
  }, [])
  return (
    <div ref={el} className="h-full" style={{ contentVisibility: on && !seen ? 'hidden' : undefined }}>
      {on ? children : <div className={`${tile} bg-paper`} aria-hidden />}
    </div>
  )
}

// Each component's name in the shadcn registry (www.stackd.codes/r/{name}.json)
const REGISTRY_NAME: Record<Id, string> = {
  paywall: 'bot-paywall',
  promo: 'pixel-promo',
  chrome: 'chrome-word',
  cookies: 'bot-cookies',
  avatar: 'bot-avatar',
  snow: 'snow-layer',
  lava: 'lava-lines',
  bagdrop: 'bag-drop',
  density: 'density-grid',
  product: 'product-page',
  order: 'order-tracker',
  status: 'rolling-status',
  sale: 'sale-card',
  pulse: 'pulse-pill',
  pocket: 'notch-pocket',
  contrail: 'contrail',
  fury: 'bot-fury',
  sheet: 'model-sheet',
  setup: 'workspace-setup',
  size: 'size-guide',
  fit: 'fit-preview',
  fold: 'fold',
  lookbook: 'lookbook',
  swatch: 'swatch-fan',
  edhero: 'editorial-hero',
  ...(Object.fromEntries(SOUND_NAMES.map((n) => [`snd-${n}`, `sound-${n}`])) as Record<SndId, string>),
  squeeze: 'squeeze-button',
  split: 'split-list',
  tape: 'tape-measure',
  label: 'label-maker',
  ascii: 'ascii-bot',
  radial: 'radial-menu',
  gen: 'generate',
  hex: 'hex-performance',
  hero: 'hero-card',
  flow: 'workflow-canvas',
  side: 'jelly-sidebar',
  wheel: 'wheel-picker',
  globe: 'dotted-globe',
  chat: 'bot-chat',
  atelier: 'atelier',
  hexdash: 'hex-dashboard',
  folder: 'jelly-folder',
  records: 'record-flow',
  acc: 'image-accordion',
  bot: 'bot', prompt: 'prompt-bar', pay: 'slide-to-pay', stat: 'stat-card', notify: 'notification-stack',
  flap: 'split-flap', dial: 'rotary-dial', timer: 'focus-timer', login: 'bot-login', tabs: 'elastic-tabs',
  feedback: 'bot-feedback', palette: 'command-palette', drop: 'file-drop', loader: 'bot-loader', otp: 'otp-input',
  glass: 'glass-tiles', swap: 'card-swap', compare: 'before-after', memo: 'voice-memo', clock: 'world-clock', pull: 'pull-to-refresh', activity: 'activity-grid', heat: 'heat-word', ring: 'spending-ring', bars: 'stacked-bars', morph: 'dot-morph',
}
// What the hero's Prompt bar searches: each component's name and the words it answers to (English and Spanish)
const FIND: Record<Id, [string, string]> = {
  size: ['Size guide', 'size guide sizing chart size chart fit finder recommend height weight measurements tape measure shop store ecommerce e-commerce fashion editorial guia de tallas tabla talla medidas altura peso tienda moda'],
  fold: ['Fold', 'fold folding t-shirt tee shirt clothes laundry pile stack shelf shop store ecommerce fashion add to bag 3d animation doblar camiseta ropa pila montón estante tienda'],
  fit: ['Fit preview', 'fit preview garment t-shirt tee clothes hanger 3d fabric cloth measurements size chart spec sheet tailor shop store ecommerce fashion prenda camiseta ropa percha tela medidas talla ficha tienda moda'],
  ...(Object.fromEntries(SOUND_NAMES.map((n) => [`snd-${n}`, [`${SOUND_INFO[n].label} sound`, `sound sounds audio sfx ui sound effect web audio ${n} ${SOUND_INFO[n].about.toLowerCase()} sonido sonidos efecto`]])) as Record<SndId, [string, string]>),
  bot: ['Bot', 'bot mascot character avatar eyes follow cursor face robot personaje mascota ojos cara'],
  paywall: ['Bot paywall', 'paywall pricing plans subscription checkout upgrade pro monthly yearly billing cards saas precios planes suscripcion pago mensual anual'],
  promo: ['Pixel promo', 'pixel promo discount badge sale coupon black friday offer percent halftone dots retro 8bit price tag descuento oferta cupon rebajas porcentaje semitono puntos etiqueta precio'],
  edhero: ['Editorial hero', 'editorial hero header landing first screen homepage home page shop store ecommerce e-commerce fashion brand big type giant word mosaic gallery photos black and white coordinates scroll horizontal lookbook portada cabecera inicio tienda moda marca mosaico fotos'],
  order: ['Order tracker', 'order tracker tracking delivery shipping status shipment parcel package progress steps timeline delivered shipped carrier tracking number ecommerce e-commerce shop store editorial pedido seguimiento envio entrega estado paquete transportista entregado enviado tienda'],
  fury: ['Bot Fury', 'bot fury 3d fur furry hairy plush mascot character cat avatar three.js webgl cursor follow eyes cute mac app pelo peludo peluche mascota personaje gato 3d ojos'],
  sheet: ['Model sheet', 'model sheet 3d viewer glb gltf three.js webgl architecture architect house building plan drawing blueprint product turntable tripo meshy ai 3d unlit spin orbit modelo lámina plano arquitectura casa visor 3d maqueta'],
  contrail: ['Contrail', 'contrail cursor trail mouse follow code text blocks plane line pointer arrow effect background hero developer terminal matrix mac app estela cursor rastro ratón código avión efecto fondo flecha'],
  setup: ['Workspace setup', 'workspace setup onboarding sign up signup welcome first run setup wizard get started new account team invite invitations colour color theme brand name saas app dashboard template steps flow configurar bienvenida registro primeros pasos asistente equipo invitar color nombre plantilla'],
  product: ['Product page', 'product page detail pdp item single product shop store ecommerce e-commerce fashion editorial gallery size picker sizes add to bag cart button colour color swatch variant sold out pagina de producto ficha detalle talla tallas color añadir bolsa carrito tienda moda'],
  density: ['Density grid', 'density grid product listing list catalog catalogue products shop store ecommerce e-commerce fashion editorial lookbook columns zoom pinch grid view contact sheet category page plp listado productos catalogo tienda moda columnas cuadricula'],
  bagdrop: ['Bag drop', 'bag drop shop store ecommerce e-commerce cart basket shopping bag checkout product card drag drop add to cart receipt pay order tienda carrito cesta bolsa compra pagar pedido recibo producto'],
  lava: ['Lava lines', 'lava lines liquid chrome glass metal neon heat word text hero headline bars signal stripes circle person flowing melt lava liquido cromo cristal palabra titular barras lineas'],
  snow: ['Snow', 'snow christmas winter xmas holiday seasonal falling flakes settle drift canvas effect background nieve navidad invierno copos efecto fondo'],
  avatar: ['Bot avatar', 'avatar profile picture photo upload crop cropper zoom drag drop image user account bot foto de perfil subir recortar imagen usuario'],
  cookies: ['Bot cookies', 'cookie banner consent gdpr privacy cookies popup bot accept reject preferences toggles banner galletas consentimiento privacidad aviso de cookies rgpd'],
  chrome: ['Chrome word', 'chrome metal liquid melt text word bot hexagon cursor hover hero headline heat map neon cromo metal liquido derretir texto palabra titular'],
  heat: ['Heat word', 'heat text word glow hover cursor hero headline title thermal texto palabra calor titular'],
  records: ['Record flow', 'record flow cover carousel gallery pictures photos 3d albums slider coverflow discos carrusel galeria fotos portadas'],
  atelier: ['Atelier', 'atelier dashboard template admin store shop ecommerce fashion clothing clothes orders sales stock inventory sizes bestsellers revenue live editorial magazine plantilla panel tienda moda ropa pedidos ventas stock inventario tallas mas vendidos ingresos'],
  lookbook: ['Lookbook', 'lookbook flipbook book magazine catalogue catalog page turn curl flip fashion clothing editorial lookbook revista catalogo libro pasar pagina moda ropa'],
  swatch: ['Swatch fan', 'swatch fan colour color picker palette chips pantone deck paint fabric product variant selector muestrario abanico colores selector paleta pintura tela'],
  chat: ['Bot chat', 'bot chat assistant ai chatbot messages conversation support widget llm agent face eyes mood typing chat asistente ia mensajes conversacion soporte'],
  folder: ['Jelly folder', 'jelly folder files photos upload drag drop dashboard documents squash spring carpeta archivos fotos subir arrastrar soltar panel documentos'],
  globe: ['Dotted globe', 'dotted globe world map earth dots spin users live pings arcs dashboard hero saas visual canvas globo mundo mapa tierra puntos usuarios arcos panel'],
  wheel: ['Wheel picker', 'wheel picker time hour minute date select spinner ios scroll dial rueda selector hora minutos fecha elegir'],
  side: ['Jelly sidebar', 'sidebar side menu navigation nav drawer rail collapse app dashboard saas menu lateral navegacion barra panel'],
  flow: ['Workflow canvas', 'workflow automation canvas nodes flow pipeline graph editor zap n8n run wires automatizacion lienzo nodos flujo cables editor'],
  hero: ['Hero card', 'hero mobile landing header section halo ring gradient pixel glass reeded menu nav card portada movil cabecera seccion anillo degradado pixel cristal menu tarjeta'],
  hexdash: ['Hex dashboard', 'hex dashboard template admin saas store ecommerce analytics funnel radar hexagon spider chart conversion traffic sources sales by hour revenue plans plantilla panel tienda embudo radar hexagono conversion trafico ventas ingresos'],
  hex: ['Hex performance', 'hex hexagon honeycomb heatmap performance dashboard analytics chart email stats metrics card hexagono panal mapa calor rendimiento panel analitica grafico metricas tarjeta'],
  gen: ['Generate', 'generate ai image picture generation loading halftone model genera imagen ia foto carga'],
  radial: ['Radial menu', 'radial menu round circle navigation actions wheel pie nav menu redondo circular navegacion acciones'],
  swap: ['Card swap', 'card swap stack cards pictures gallery carousel deck tarjetas cartas fotos galeria carrusel'],
  ascii: ['ASCII Bot', 'ascii bot characters terminal halftone hero 404 empty state retro caracteres'],
  acc: ['Image accordion', 'image accordion gallery grid pictures photos portfolio expand galeria fotos imagenes acordeon'],
  memo: ['Voice memo', 'voice memo audio record recording waveform trim sound voz audio grabar grabacion onda'],
  morph: ['Dot morph', 'dot morph dots particles shape image animation puntos particulas forma'],
  pull: ['Pull to refresh', 'pull refresh list feed mobile reload loading loader tirar refrescar lista recargar carga'],
  palette: ['Command palette', 'command palette search menu cmdk keyboard shortcut spotlight launcher buscar comandos busqueda teclado'],
  prompt: ['AI prompt bar', 'ai prompt chat input assistant llm message gpt claude send ia chat entrada asistente mensaje'],
  compare: ['Before / after', 'before after compare slider image comparison pictures antes despues comparar imagen'],
  label: ['Label maker', 'label maker tags tag input chips keywords etiquetas etiqueta entrada'],
  tape: ['Tape measure', 'tape measure slider range height value ruler cinta metrica deslizador altura regla'],
  split: ['Split list', 'split list names hover text menu links lista nombres texto enlaces'],
  ring: ['Spending ring', 'spending ring chart donut budget finance money expenses gastos grafico anillo presupuesto dinero finanzas'],
  bars: ['Stacked bars', 'stacked bars chart graph data analytics dashboard barras grafico datos analitica'],
  activity: ['Activity', 'activity grid heatmap calendar contributions chart 3d days actividad calendario grafico dias'],
  clock: ['World clock', 'world clock time zones timezone meeting widget reloj horas zonas horarias reunion'],
  flap: ['Split flap', 'split flap departure board text counter price airport letters tablero contador precio letras'],
  dial: ['Rotary dial', 'rotary dial knob volume input range thermostat control pomo volumen termostato'],
  glass: ['Glass tiles', 'glass tiles image blur privacy censor redact cristal imagen difuminar privacidad'],
  drop: ['File drop', 'file drop upload dropzone attach files images bot subir archivos arrastrar ficheros'],
  tabs: ['Elastic tabs', 'elastic tabs tab bar navigation segmented control pestanas navegacion'],
  pay: ['Slide to pay', 'slide pay checkout payment button confirm swipe pagar pago boton confirmar deslizar'],
  squeeze: ['Squeeze button', 'squeeze button contact send cta words boton enviar contacto'],
  login: ['Bot login', 'login sign in auth password email form bot iniciar sesion contrasena formulario'],
  pocket: ['Notch pocket', 'notch pocket zip zipper folder compress archive gitignore node_modules env secret key leak stripe drag drop upload file menu bar cremallera carpeta comprimir clave secreta'],
  pulse: ['Pulse pill', 'pulse pill heartbeat heart monitor ecg error errors sentry monitoring uptime status spike alert incident all clear menu bar indicator latido errores monitor pico alerta'],
  sale: ['Sale card', 'sale card payment bank card credit card revenue stripe polar sold order income today total checkout success 3d tilt venta tarjeta pago ingresos'],
  status: ['Rolling status card', 'rolling status card deploy deployment build ci pipeline github actions vercel progress odometer menu bar mac running success failed estado despliegue compilacion tarjeta'],
  notify: ['Notification stack', 'notification stack notifications inbox alerts swipe notificaciones avisos alertas'],
  stat: ['Live stat card', 'stat card dashboard kpi metric number chart line live analytics tarjeta metrica numero grafico panel'],
  timer: ['Focus timer', 'focus timer pomodoro countdown island notch bot temporizador cuenta atras'],
  loader: ['Bot loader', 'loader loading progress steps spinner bot wait carga cargando progreso pasos'],
  otp: ['OTP input', 'otp code verification 2fa pin input bot codigo verificacion'],
  feedback: ['Bot feedback', 'feedback rating review stars survey bot opinion valoracion encuesta'],
}

// Search only finds what's in the store
const FIND_SHOWN = Object.fromEntries(Object.entries(FIND).filter(([id]) => ITEMS.some((it) => it.id === id))) as typeof FIND
/** For a tile whose component covers it: a click on the component opens the details, except on its own controls */
const openFrom = (setOpen: (v: boolean) => void) => (e: React.MouseEvent) => {
  if (!(e.target as HTMLElement).closest('button, a, input, textarea, [role="slider"], [role="tab"], [role="spinbutton"]')) setOpen(true)
}

// true in the store's grid: opening a component goes to its page; false on that page, where Open shows the pop-up
const OpenAsPage = createContext(false)

// true on a component's own page: its details (the live preview and every option) show in the page, open from the
// start, instead of a tile you open into a pop-up
const InlineDetail = createContext(false)
function useOpen() {
  const inline = useContext(InlineDetail)
  const state = useState(false)
  return inline ? ([true, (() => {}) as typeof state[1]] as const) : state
}

const REGISTRY_BY_HREF: Record<string, string> = Object.fromEntries(
  (Object.keys(GUMROAD) as Id[]).map((id) => [GUMROAD[id], REGISTRY_NAME[id]]),
)
const REGISTRY_SETUP = `"registries": {
  "@stackd": {
    "url": "https://www.stackd.codes/r/{name}.json",
    "headers": { "X-License-Key": "\${STACKD_LICENSE_KEY}" }
  }
}`

/** A command or snippet with a copy button */
function Copyable({ t, text, small }: { t: T; text: string; small?: boolean }) {
  const [done, setDone] = useState(false)
  return (
    <div className="relative">
      <pre className={`overflow-x-auto rounded-[12px] bg-card py-2.5 pl-3 pr-16 leading-[1.6] text-fg-muted ${small ? 'text-[10.5px]' : 'text-[11px]'}`}>
        <code>{text}</code>
      </pre>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(text).then(() => {
            setDone(true)
            window.setTimeout(() => setDone(false), 1400)
          })
        }}
        className="absolute right-1.5 top-1.5 rounded-full bg-paper px-2.5 py-1 text-[11px] text-fg-dim transition-colors hover:text-ink"
      >
        {done ? t.copied : t.copy}
      </button>
    </div>
  )
}

/** Install with shadcn: free ones by URL; paid ones through the @stackd registry with the licence key */
function Install({ t, name, paid }: { t: T; name: string; paid: boolean }) {
  return (
    <div className="mt-5">
      <p className="mb-1.5 text-fg-faint">{t.install}</p>
      {paid ? <Copyable t={t} text={`npx shadcn@latest add @stackd/${name}`} /> : (
        <EmailGate note={t.installAfterEmail}><Copyable t={t} text={`npx shadcn@latest add https://www.stackd.codes/r/${name}.json`} /></EmailGate>
      )}
      {paid ? (
        <details className="group mt-2">
          <summary className="cursor-pointer list-none text-[12px] text-fg-dim transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="inline-block transition-transform group-open:rotate-90">›</span> {t.setup}
          </summary>
          <div className="mt-2 space-y-2 text-[12px] text-fg-muted">
            <p>{t.setupJson}</p>
            <Copyable t={t} text={REGISTRY_SETUP} small />
            <p>{t.setupKey}</p>
            <Copyable t={t} text="STACKD_LICENSE_KEY=your-key" small />
          </div>
        </details>
      ) : null}
    </div>
  )
}

export function Shop() {
  const { lang, setLang } = useLanguage()
  const t = COPY[lang]
  const [cat, setCat] = useState<Cat | 'all'>('all')
  // What the hero's Prompt bar found: those components first, in its order
  const [found, setFound] = useState<Id[] | null>(null)

  // Components and sounds are two shelves: a switch picks one, tags narrow the components down
  const [shelf, setShelf] = useState<'components' | 'sounds'>('components')
  const isSound = (i: (typeof ITEMS)[number]) => i.cat === 'sounds'
  const onShelf = ITEMS.filter((i) => (shelf === 'sounds' ? isSound(i) : !isSound(i)))
  const inCat = onShelf.filter((i) => shelf === 'sounds' || cat === 'all' || i.cat === cat)
  const shown = found ? [...found.map((id) => ITEMS.find((i) => i.id === id)!), ...inCat.filter((i) => !found.includes(i.id))] : inCat

  const compCount = ITEMS.filter((i) => !isSound(i)).length
  const soundCount = ITEMS.length - compCount
  const tags: [Cat | 'all', string, number][] = [
    ['all', t.all, compCount],
    // a category with nothing in it (for now) isn't shown
    ...CATS.filter((c) => c !== 'sounds').map((c) => [c, t.cats[c], ITEMS.filter((i) => i.cat === c).length] as [Cat, string, number]).filter(([, , n]) => n > 0),
  ]
  const isNew = lang === 'es' ? 'Nuevo' : 'New'
  const free = lang === 'es' ? 'Gratis' : 'Free'
  const cap = 'text-[11px] uppercase tracking-[0.08em]'

  return (
    <div className="min-h-screen bg-card text-[13px] leading-[1.45] tracking-[-0.005em] text-ink">
      {/* the top bar, with the language switch */}
      <SiteHeader
        here="components"
        extra={
          <span className="flex gap-2 font-mono text-[10px]">
            {(['en', 'es'] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`uppercase underline-offset-4 transition-colors hover:text-ink ${lang === l ? 'text-ink underline' : 'text-fg-ghost'}`}>{l}</button>
            ))}
          </span>
        }
      />

      <OpenAsPage.Provider value>
      <main id="contenido">
        <StackdTop lang={lang} items={TOP_ITEMS} count={compCount} index={FIND_SHOWN} onFind={(ids) => { setFound(ids as Id[] | null); if (ids) setShelf('components') }} />

        {/* the shelves, and the categories for the components: words, the one you're on underlined */}
        <div id="grid" className={`flex scroll-mt-12 flex-col gap-3 px-3 pb-4 pt-6 sm:px-4 lg:flex-row lg:items-baseline lg:gap-8 ${cap}`}>
          <div role="tablist" aria-label={t.categories} className="flex shrink-0 gap-5">
            {(['components', 'sounds'] as const).map((sh) => (
              <button key={sh} role="tab" aria-selected={shelf === sh} onClick={() => { setShelf(sh); setCat('all'); setFound(null) }}
                className={`flex items-baseline gap-1.5 text-[13px] font-medium underline-offset-[6px] transition-colors ${shelf === sh ? 'text-ink underline' : 'text-fg-faint hover:text-ink'}`}>
                {sh === 'components' ? (lang === 'es' ? 'Componentes' : 'Components') : t.cats.sounds}
                <span className="font-mono text-[10px] text-fg-faint">{sh === 'components' ? compCount : soundCount}</span>
                {sh === 'sounds' ? <span className="font-mono text-[9px] text-accent">{isNew}</span> : null}
              </button>
            ))}
          </div>
          {shelf === 'components' ? (
            <nav aria-label={t.categories} className="-mx-3 flex gap-4 overflow-x-auto px-3 pb-1 sm:-mx-4 sm:px-4 lg:mx-0 lg:flex-wrap lg:gap-y-1 lg:overflow-visible lg:px-0 lg:pb-0">
              {tags.map(([id, label, count]) => (
                <button key={id} onClick={() => { setCat(id); setFound(null) }} aria-pressed={cat === id}
                  className={`flex shrink-0 items-baseline gap-1 underline-offset-4 transition-colors ${cat === id ? 'text-ink underline' : 'text-fg-dim hover:text-ink'}`}>
                  {label}
                  <span className="font-mono text-[10px] text-fg-faint">{count}</span>
                </button>
              ))}
            </nav>
          ) : null}
        </div>

        {found ? (
          <p className={`flex items-center gap-3 px-3 pb-4 text-fg-dim sm:px-4 ${cap}`}>
            {lang === 'es' ? `${found.length} encontrados, primero` : `${found.length} found, shown first`}
            <button onClick={() => setFound(null)} className="text-ink underline underline-offset-4">
              {lang === 'es' ? 'Orden normal' : 'Usual order'}
            </button>
          </p>
        ) : null}

        {/* The grid, in square units: 2 across on a phone, 4 on a tablet, 6 on a laptop, 8 on a big screen. A small
            component takes one unit, the rest two by two, a wide one two by two with its text beside it. Every cell
            has its caption under it, inside the cell, so nothing can push the grid out of line. */}
        {shelf === 'sounds' ? <SoundGallery t={t} lang={lang} /> : (
        <div className="px-3 pb-10 [container-type:inline-size] sm:px-4">
        <ul
          className="grid grid-cols-2 gap-x-3 gap-y-5 [--cols:2] sm:grid-cols-4 sm:[--cols:4] lg:grid-cols-6 lg:[--cols:6] 2xl:grid-cols-8 2xl:[--cols:8]"
          style={{ gridAutoFlow: 'dense', gridAutoRows: 'calc((100cqw - (var(--cols) - 1) * 12px) / var(--cols) + 30px)' }}
        >
          {(() => {
            // The wide ones (with their text) are spread evenly down the grid, as before
            const pairItems = shown.filter((it) => PAIR_TEXT[it.id])
            const singles = shown.filter((it) => !PAIR_TEXT[it.id])
            // the first few come at the top, a couple of singles between them (the most visual go first in ITEMS);
            // the rest are spread evenly down the grid, as before
            const TOP = cat === 'all' && !found ? Math.min(4, pairItems.length) : 0
            const start = Math.min(TOP * 2, singles.length)
            const rest = pairItems.length - TOP
            const at = pairItems.map((_, j) => (j < TOP ? j * 2 : Math.round(Math.min(Math.max(2, start), singles.length) + ((j - TOP) * Math.max(0, singles.length - start)) / Math.max(1, rest))))
            const arranged: typeof shown = []
            singles.forEach((it, i) => {
              pairItems.forEach((p, j) => { if (at[j] === i) arranged.push(p) })
              arranged.push(it)
            })
            pairItems.forEach((p, j) => { if (at[j] >= singles.length) arranged.push(p) })
            let pairs = 0
            return arranged.map((item) => {
              const caption = <Caption id={item.id} cat={t.cats[item.cat]} price={PRICE[item.id] ? 'Pro' : free} small={SMALL.has(item.id)} />
              if (PAIR_TEXT[item.id]) {
                const textFirst = pairs++ % 2 === 1
                return (
                  <li key={item.id} id={item.id} data-id={item.id} className="col-span-2 row-span-3 grid grid-rows-[minmax(0,1fr)_auto] gap-x-3 sm:col-span-4 sm:row-span-2 sm:grid-cols-2 sm:grid-rows-1">
                    <div className={`flex min-h-0 flex-col ${textFirst ? 'sm:order-2' : ''}`}>
                      <div className="relative min-h-0 flex-1"><Near>{renderTile(item.id, t)}</Near></div>
                      {caption}
                    </div>
                    <PairText id={item.id} cat={item.cat} t={t} lang={lang} />
                  </li>
                )
              }
              const small = SMALL.has(item.id) || isSound(item)
              return (
                <li key={item.id} id={item.id} data-id={item.id} className={`flex min-h-0 flex-col ${small ? '' : 'col-span-2 row-span-2'}`}>
                  <div className="relative min-h-0 flex-1">
                    <Near>{small ? <ScaleBox>{renderTile(item.id, t)}</ScaleBox> : renderTile(item.id, t)}</Near>
                  </div>
                  {caption}
                </li>
              )
            })
          })()}
        </ul>
        </div>
        )}
      </main>
      </OpenAsPage.Provider>
    </div>
  )
}

// The small components: one unit of the grid (a quarter of the others), drawn at a normal tile's size and scaled down
const SMALL = new Set<Id>(['sale', 'pulse', 'pocket', 'status', 'avatar', 'wheel', 'pay', 'otp', 'squeeze', 'tape', 'dial', 'flap', 'clock', 'timer', 'loader', 'feedback', 'login', 'tabs', 'split', 'pull', 'notify', 'stat', 'radial', 'label', 'prompt', 'palette', 'drop', 'activity', 'glass', 'folder', 'gen'])

// The pictures in the hero: the most visual components, captured from their own tiles on this page
// (public/hero/live, 8 dec 2026), each shown whole on its edge colour. Big squares for the richest ones.
const HERO_BIG: [Id, string, string][] = (
  [['lava', '#141310'], ['product', '#FFFFFF'], ['globe', '#FFFFFF'], ['chrome', '#141310'], ['bagdrop', '#EDEDEB'], ['records', '#070706'], ['density', '#FFFFFF'], ['hexdash', '#E9E8E5']] as [Id, string][]
).map(([id, tint]) => [id, `/hero/live/${id}.webp`, tint])
const HERO_SMALL: [Id, string, string][] = [
  ...([['fit', '#F6F6F5'], ['snow', '#141310'], ['paywall', '#E9E8E5'], ['bot', '#141310'], ['order', '#FFFFFF'], ['promo', '#E6E5E2'],
    ['cookies', '#E9E8E5'], ['size', '#FFFFFF'], ['flow', '#FFFFFF']] as [Id, string][]).map(([id, tint]) => [id, `/hero/live/${id}.webp`, tint] as [Id, string, string]),
  ['radial', '/hero/radial-menu.webp', '#141211'], ['dial', '/hero/rotary-dial.webp', '#FFFFFF'], ['folder', '/hero/jelly-folder.webp', '#FFFFFF'],
]
// A big one, two small, a big one, two small… (the hero packs them to the screen's width and leaves out the rest)
const TOP_ITEMS: TopComponent[] = (() => {
  const big = HERO_BIG.filter(([id]) => ITEMS.some((i) => i.id === id))
  const small = HERO_SMALL.filter(([id]) => ITEMS.some((i) => i.id === id))
  const out: TopComponent[] = []
  const item = (id: Id, image: string, tint: string, isBig: boolean): TopComponent => ({ id, name: FIND[id][0], slug: REGISTRY_NAME[id], image, tint, big: isBig, pro: !!PRICE[id] })
  for (let i = 0; big.length || small.length; i++) {
    const wantBig = i % 3 === 0
    const b = wantBig && big.length ? big.shift() : null
    if (b) out.push(item(b[0], b[1], b[2], true))
    else if (small.length) { const [id, src, tint] = small.shift()!; out.push(item(id, src, tint, false)) }
    else { const [id, src, tint] = big.shift()!; out.push(item(id, src, tint, true)) }
  }
  return out
})()

/** Under each cell: the name, and what it is and its price in mono. A small cell keeps only the name and the price. */
function Caption({ id, cat, price, small }: { id: Id; cat: string; price: string; small: boolean }) {
  return (
    <div className="flex h-[30px] shrink-0 items-end justify-between gap-3 text-[11px] uppercase tracking-[0.08em]">
      <a href={`/components/${REGISTRY_NAME[id]}`} className="truncate underline-offset-4 hover:underline">{FIND[id][0]}</a>
      <span className="shrink-0 font-mono text-[10px] tracking-[0.02em] text-fg-dim">{small ? price : `${cat} · ${price}`}</span>
    </div>
  )
}

/** A small cell: the tile is drawn at a normal tile's width and scaled down to the cell, so it never overflows it */
const SCALE_W = 300
function ScaleBox({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const d = el.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(d)
    return () => ro.disconnect()
  }, [])
  const k = box.w ? Math.min(1, box.w / SCALE_W) : 1
  return (
    <div ref={el} className="relative h-full overflow-hidden">
      {box.w ? (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: box.w / k, height: box.h / k, transform: `scale(${k})` }}>{children}</div>
      ) : null}
    </div>
  )
}

// The text beside each wide component in the grid: one or two lines, English and Spanish
const PAIR_TEXT: Partial<Record<Id, { en: string; es: string }>> = {
  size: { en: 'Drag your height and weight: the size rolls to yours and the chart frames it.', es: 'Arrastra tu altura y tu peso: la talla rueda a la tuya y la tabla la enmarca.' },
  fold: { en: 'A T-shirt that folds itself like in a shop, and lands on the pile.', es: 'Una camiseta que se dobla sola como en una tienda y cae en la pila.' },
  fit: { en: 'A shirt of real fabric on a hanger: turn it, change the size, read its measurements.', es: 'Una camiseta de tela en una percha: gírala, cambia la talla, lee sus medidas.' },
  edhero: { en: 'A shop\'s first screen: a giant word, a live caption, and pictures that fly into the shop.', es: 'La primera pantalla de una tienda: una palabra gigante, un pie de foto vivo y fotos que vuelan a la tienda.' },
  bagdrop: { en: 'Drag the picture into the bag. The receipt rises out of it.', es: 'Arrastra la foto a la bolsa. El recibo sale de ella.' },
  density: { en: 'One control for a product listing: 1, 2, 4 or 8 columns, and you never lose your place.', es: 'Un control para un listado: 1, 2, 4 u 8 columnas, sin perder nunca tu sitio.' },
  product: { en: 'The size you pick becomes the Add button, then a tick.', es: 'La talla que eliges se convierte en el botón de Añadir, y luego en un tick.' },
  fury: { en: 'The Bot in 3D, with short fur. It turns to look at you.', es: 'El Bot en 3D, con pelo corto. Se gira para mirarte.' },
  sheet: { en: 'Any 3D model on an architect\'s drawing sheet. It turns by itself.', es: 'Cualquier modelo 3D sobre una lámina de arquitecto. Gira solo.' },
  contrail: { en: 'Your cursor leaves a trail of code, like a plane in the sky.', es: 'Tu cursor deja una estela de código, como un avión en el cielo.' },
  setup: { en: 'An onboarding with no form: each answer becomes the part of the app it builds.', es: 'Un onboarding sin formulario: cada respuesta se convierte en la pieza de la app que construye.' },
  pocket: { en: 'Drop a folder on the notch: a clean zip, and a stop for live keys.', es: 'Suelta una carpeta en el notch: un zip limpio, y un alto si hay claves.' },
  pulse: { en: 'Your errors as a heartbeat. A spike makes it race; all clear, it goes green.', es: 'Tus errores como un latido. Un pico lo acelera; sin errores, se pone verde.' },
  sale: { en: 'A sale as a bank card that floats and tilts toward you.', es: 'Una venta como una tarjeta bancaria que flota y se inclina hacia ti.' },
  status: { en: 'Each new step rolls the word like an odometer. Green when it ships.', es: 'Cada paso nuevo hace rodar la palabra como un cuentakilómetros. Verde al salir.' },
  order: { en: 'A thin line draws itself to where the order is. Delivered gets a stamp.', es: 'Una línea fina se dibuja hasta donde está el pedido. Entregado lleva un sello.' },
  atelier: { en: 'A clothing store’s dashboard like a magazine, alive.', es: 'El dashboard de una tienda de ropa como una revista, vivo.' },
  lookbook: { en: 'A lookbook whose pages curl under your finger.', es: 'Un lookbook cuyas páginas se curvan bajo tu dedo.' },
  swatch: { en: 'A fan of colour chips: spread it, pull one out.', es: 'Un abanico de muestras de color: ábrelo, saca una.' },
  hexdash: { en: 'A store dashboard in ink: a live funnel and a hexagon radar.', es: 'Un dashboard de tienda en tinta: un embudo en vivo y un radar hexagonal.' },
  paywall: { en: 'Plans as picture cards that tilt toward the cursor.', es: 'Planes como tarjetas con foto que se inclinan hacia el cursor.' },
  flow: { en: 'An automation editor: drag nodes, wire them, run it.', es: 'Un editor de automatizaciones: arrastra nodos, conéctalos, ejecútalo.' },
  records: { en: 'Albums or covers in a row you flick through.', es: 'Álbumes o portadas en una fila que pasas con el dedo.' },
}
function PairText({ id, cat, t, lang }: { id: Id; cat: Cat; t: T; lang: 'en' | 'es' }) {
  const words = PAIR_TEXT[id]!
  return (
    <div className="flex flex-col gap-3 pt-3 sm:pt-0">
      <p className="max-w-[34ch] text-[22px] font-light leading-[1.15] tracking-[-0.01em] sm:text-[26px]">{words[lang]}</p>
      <span className="font-mono text-[10px] uppercase tracking-[0.02em] text-fg-dim">{t.cats[cat]} · {PRICE[id] ? 'Pro' : lang === 'es' ? 'Gratis' : 'Free'}</span>
    </div>
  )
}

type Config = { shape: BotShape; eyes: BotEyes; color: (typeof COLORS)[number] }
type T = (typeof COPY)['en'] | (typeof COPY)['es']

// Each component's tile, live: the store's grid and the product pages (StoreTile) both draw it from here
function renderTile(id: Id, t: T) {
  return id === 'bagdrop' ? <BagDropTile t={t} /> : id === 'density' ? <DensityTile t={t} /> : id === 'product' ? <ProductTile t={t} /> : id === 'order' ? <OrderTile t={t} /> : id === 'contrail' ? <ContrailTile t={t} /> : id === 'fury' ? <FuryTile t={t} /> : id === 'sheet' ? <SheetTile t={t} /> : id === 'setup' ? <SetupTile t={t} /> : id === 'size' ? <SizeTile t={t} /> : id === 'fit' ? <FitTile t={t} /> : id === 'fold' ? <FoldTile t={t} /> : id === 'edhero' ? <HeroEdTile t={t} /> : id === 'records' ? <RecordsTile t={t} /> : id === 'promo' ? <PromoTile t={t} /> : id === 'paywall' ? <PaywallTile t={t} /> : id === 'side' ? <SideTile t={t} /> : id === 'wheel' ? <WheelTile t={t} /> : id === 'globe' ? <GlobeTile t={t} /> : id.startsWith('snd-') ? <SoundTile t={t} sound={id.slice(4) as SoundName} /> : id === 'atelier' ? <AtelierTile t={t} /> : id === 'lookbook' ? <LookbookTile t={t} /> : id === 'swatch' ? <SwatchTile t={t} /> : id === 'hexdash' ? <DashTile t={t} kind="hexdash" /> : id === 'chat' ? <ChatTile t={t} /> : id === 'folder' ? <FolderTile t={t} /> : id === 'flow' ? <FlowTile t={t} /> : id === 'hero' ? <HeroTile t={t} /> : id === 'hex' ? <HexTile t={t} /> : id === 'bot' ? <BotTile t={t} /> : id === 'prompt' ? <PromptTile t={t} /> : id === 'pay' ? <PayTile t={t} /> : id === 'stat' ? <StatTile t={t} /> : id === 'notify' ? <NotifyTile t={t} /> : id === 'flap' ? <FlapTile t={t} /> : id === 'dial' ? <DialTile t={t} /> : id === 'timer' ? <TimerTile t={t} /> : id === 'login' ? <LoginTile t={t} /> : id === 'tabs' ? <TabsTile t={t} /> : id === 'feedback' ? <FeedbackTile t={t} /> : id === 'palette' ? <PaletteTile t={t} /> : id === 'drop' ? <DropTile t={t} /> : id === 'loader' ? <LoaderTile t={t} /> : id === 'otp' ? <OtpTile t={t} /> : id === 'glass' ? <GlassTile t={t} /> : id === 'swap' ? <SwapTile t={t} /> : id === 'memo' ? <MemoTile t={t} /> : id === 'clock' ? <ClockTile t={t} /> : id === 'pull' ? <PullTile t={t} /> : id === 'activity' ? <ActivityTile t={t} /> : id === 'heat' ? <HeatTile t={t} /> : id === 'chrome' ? <ChromeTile t={t} /> : id === 'cookies' ? <CookiesTile t={t} /> : id === 'lava' ? <LavaTile t={t} /> : id === 'snow' ? <SnowTile t={t} /> : id === 'avatar' ? <AvatarTile t={t} /> : id === 'ring' ? <RingTile t={t} /> : id === 'bars' ? <BarsTile t={t} /> : id === 'morph' ? <MorphTile t={t} /> : id === 'squeeze' ? <SqueezeTile t={t} /> : id === 'split' ? <SplitTile t={t} /> : id === 'tape' ? <TapeTile t={t} /> : id === 'label' ? <LabelTile t={t} /> : id === 'ascii' ? <AsciiTile t={t} /> : id === 'radial' ? <RadialTile t={t} /> : id === 'gen' ? <GenTile t={t} /> : id === 'acc' ? <AccTile t={t} /> : id === 'status' ? <StatusTile t={t} /> : id === 'pulse' ? <PulseTile t={t} /> : id === 'pocket' ? <PocketTile t={t} /> : id === 'sale' ? <SaleTile t={t} /> : <CompareTile t={t} />
}

/**
 * One store tile on its own, live and interactive, with its Open pop-up: for the product pages (/components/<name>).
 * Same code as the grid, in English, at the tile's own shape (a square, or wide or short where the grid makes it so).
 */
// Snow's page shows the full preview right away (Mac desktop or components), not the small tile
function SnowStage() {
  const t = COPY.en
  const [mode, setMode] = useState<SnowMode>('mac')
  const [falling, setFalling] = useState(true)
  const [clear, setClear] = useState(0)
  const pill = (on: boolean) => `rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${on ? 'bg-ink text-paper' : 'bg-paper text-fg-muted hover:text-ink'}`
  return (
    <div className="w-full">
      <div className="aspect-[4/5] w-full sm:aspect-[16/10]"><SnowPreview mode={mode} falling={falling} clear={clear} /></div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button type="button" className={pill(mode === 'mac')} onClick={() => setMode('mac')}>{t.snowMac}</button>
        <button type="button" className={pill(mode === 'web')} onClick={() => setMode('web')}>{t.snowWeb}</button>
        <span className="mx-1 h-4 w-px bg-line" />
        <button type="button" className={pill(false)} onClick={() => setFalling(!falling)}>{falling ? 'Stop snowing' : 'Let it snow'}</button>
        <button type="button" className={pill(false)} onClick={() => setClear((c) => c + 1)}>{t.snowClear}</button>
      </div>
    </div>
  )
}

// Lava lines' page: the component with its shape, word and paint right under it, no pop-up needed
function LavaStage() {
  const t = COPY.en
  const [shape, setShape] = useState<LavaShape>('circle')
  const [paint, setPaint] = useState<LavaPaint>('neon')
  const [text, setText] = useState('LAVA')
  const [box, w] = useWidth<HTMLDivElement>()
  const word = shape === 'word'
  const pill = (on: boolean) => `rounded-full px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition-colors ${on ? 'bg-ink text-paper' : 'bg-paper text-fg-muted hover:text-ink'}`
  const lw = Math.round(Math.min(w * 0.8, word ? 640 : 420))
  return (
    <div className="w-full">
      <div ref={box} className={`flex aspect-square w-full items-center justify-center rounded-[18px] ${paint === 'ink' ? 'bg-paper' : 'bg-ink'}`}>
        {w ? <LavaLines key={`${shape}-${text}-${lw}`} shape={shape} paint={paint} text={text || 'LAVA'} theme={paint === 'ink' ? 'light' : 'dark'} width={lw} height={Math.round(word ? lw * 0.45 : lw)} /> : null}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {(['circle', 'word', 'person'] as LavaShape[]).map((s) => (
          <button key={s} type="button" className={pill(shape === s)} onClick={() => setShape(s)}>{s === 'word' ? t.lavaWord : s === 'circle' ? t.lavaCircle : t.lavaPerson}</button>
        ))}
        {word ? <input value={text} onChange={(e) => setText(e.target.value.toUpperCase().slice(0, 8))} aria-label={t.lavaWord} className="h-[31px] w-28 rounded-full bg-paper px-3.5 text-[12.5px] font-medium tracking-wide outline-none" /> : null}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        {LAVA_PAINTS.map((p) => (
          <button key={p} type="button" className={pill(paint === p)} onClick={() => setPaint(p)}>{p === 'metal' ? 'Chrome' : p}</button>
        ))}
      </div>
    </div>
  )
}

export function StoreTile({ id }: { id: string }) {
  if (id === 'snow') return <SnowStage />
  if (id === 'lava') return <LavaStage />
  // every other component: its details, open in the page (the tile itself is hidden)
  return (
    <InlineDetail.Provider value>
      <div className="w-full [&>*:not([data-inline-detail])]:hidden">{renderTile(id as Id, COPY.en)}</div>
    </InlineDetail.Provider>
  )
}


const shapes = Object.keys(SHAPES) as BotShape[]
const eyeKinds = Object.keys(EYES) as BotEyes[]

/** The Bot, live. The tile opens the details, where its shape, eyes and colour can be changed. */
function BotTile({ t }: { t: T }) {
  const [cfg, setCfg] = useState<Config>({ shape: 'hexagon', eyes: 'tall', color: COLORS[0] })
  const [open, setOpen] = useOpen()
  const { shape, eyes, color } = cfg
  // A white bot sits on a dark tile
  const dark = color.name === 'White'

  return (
    <>
      <article className={`kit-tile group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        {/* The whole tile opens the details */}
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Bot`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Bot size={112} shape={shape} eyes={eyes} color={color.body} eyeColor={color.eyes} within=".kit-tile" />
        </div>

      </article>

      {open ? <BotDetail t={t} cfg={cfg} setCfg={setCfg} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

/** The big pop-up: the live component on the left; details, options, code and the download on the right. */
function Detail({
  t,
  cat,
  name,
  about,
  includes,
  usage,
  href,
  price,
  stage,
  dark,
  options,
  onClose,
  wide,
}: {
  /** A big stage and a narrow column of details: for the dashboard. */
  wide?: boolean
  t: T
  cat: string
  name: string
  about: string
  includes: string[]
  usage: string
  href: string
  price?: string
  stage: React.ReactNode
  dark?: boolean
  options: React.ReactNode
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  // In the store's grid, opening a component goes to its own page (/components/<name>) instead of the pop-up
  const page = useContext(OpenAsPage) && href ? REGISTRY_BY_HREF[href] : undefined
  const router = useRouter()
  useEffect(() => {
    if (!page) return
    onClose()
    router.push(`/components/${page}`)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const inline = useContext(InlineDetail)
  // A native dialog: it traps focus, closes on Escape, and the page behind stops scrolling
  useEffect(() => {
    if (page || inline) return
    ref.current?.showModal()
    // showModal focuses the first focusable thing (a dropzone, an input), which then shows its focus ring.
    // Focus the dialog itself instead; Tab still moves into it.
    ref.current?.focus({ preventScroll: true })
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  if (inline) {
    // on the component's page: the live preview, then its options; the page has the name, text and downloads
    return (
      <div data-inline-detail className="w-full" style={{ fontFamily: SANS }}>
        <div className={`kit-stage relative flex items-center justify-center overflow-x-clip transition-colors duration-300 ${wide ? 'aspect-[4/5] p-3 sm:aspect-[16/9]' : 'min-h-[420px] p-5 sm:min-h-[500px]'} ${dark ? 'bg-ink' : 'bg-card'}`}>
          {stage}
        </div>
        <div className="mt-3 space-y-3 border-t border-line pt-3 text-[13px] leading-[1.45] text-ink">{options}</div>
      </div>
    )
  }

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className={`m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 outline-none backdrop:bg-card sm:m-auto sm:backdrop:bg-ink/40 sm:backdrop:backdrop-blur-[2px] ${wide ? 'sm:h-[min(780px,calc(100svh-48px))] sm:w-[min(1320px,calc(100vw-48px))]' : 'sm:h-[min(640px,calc(100svh-48px))] sm:w-[min(1040px,calc(100vw-48px))]'}`}
      style={{ fontFamily: SANS }}
    >
      <div className={`grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[max-content_1fr] overflow-y-auto bg-card p-3 text-[13px] leading-[1.45] text-ink ${wide ? 'sm:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]' : 'sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]'} sm:grid-rows-1 sm:gap-3 sm:overflow-hidden sm:rounded-[24px]`}>
        {/* The stage */}
        <div
          className={`kit-stage relative flex min-h-[360px] items-center justify-center ${wide ? 'p-3' : 'p-5'} transition-colors duration-300 sm:min-h-0 ${dark ? 'bg-ink' : 'bg-paper'}`}
        >
          {stage}
          {/* On a phone the details scroll away, so the close button also sits on the stage */}
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t.close}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-ink sm:hidden"
          >
            ✕
          </button>
        </div>

        {/* The details */}
        <div className="mt-3 flex flex-col bg-paper p-5 sm:mt-0 sm:overflow-y-auto [&>*]:shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.08em] text-fg-dim">{cat}</p>
              <h2 className="mt-2 text-[28px] font-light leading-[1] tracking-[-0.02em]">{name}</h2>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label={t.close}
              className="hidden h-8 w-8 items-center justify-center rounded-full bg-card text-fg-dim transition-colors hover:text-ink sm:flex"
            >
              ✕
            </button>
          </div>
          <p className="mt-3 max-w-[44ch] text-fg-muted">{about}</p>

          <div className="mt-5 space-y-3">{options}</div>

          <pre className="mt-5 overflow-x-auto border border-line px-3 py-2.5 text-[11px] leading-[1.6] text-fg-muted">
            <code>{usage}</code>
          </pre>

          {/* Only once it's in the registry */}
          {href && REGISTRY_BY_HREF[href] ? <Install t={t} name={REGISTRY_BY_HREF[href]} paid={!!price} /> : null}

          <ul className="mt-5 space-y-1 text-fg-muted">
            {includes.map((i) => (
              <li key={i} className="flex gap-2">
                <span className="text-fg-ghost">✓</span>
                {i}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-6">
            {/* Email for free ones; StackD Pro (or a Pro key) for paid ones. The files come straight from the site */}
            {href && REGISTRY_BY_HREF[href] ? (
              <GetFiles name={REGISTRY_BY_HREF[href]} free={!price} />
            ) : (
              <span className="flex h-10 w-full items-center justify-center border border-line px-4 text-[11px] uppercase tracking-[0.08em] text-fg-dim">{t.soonGet}</span>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}

function BotDetail({ t, cfg, setCfg, onClose }: { t: T; cfg: Config; setCfg: (c: Config) => void; onClose: () => void }) {
  const { shape, eyes, color } = cfg
  return (
    <Detail
      t={t}
      cat={t.cats.characters}
      name="Bot"
      about={t.botAbout}
      includes={t.includes}
      usage={`<Bot shape="${shape}" eyes="${eyes}" color="${color.body}" eyeColor="${color.eyes}" />`}
      href={GUMROAD.bot}
      dark={color.name === 'White'}
      onClose={onClose}
      stage={<Bot size={200} shape={shape} eyes={eyes} color={color.body} eyeColor={color.eyes} within=".kit-stage" />}
      options={<BotOptions t={t} cfg={cfg} setCfg={setCfg} />}
    />
  )
}

/** Shape, eyes and colour: in the Bot's pop-up, and for the bot in the prompt bar's */
function BotOptions({ t, cfg, setCfg, eyesToo = true }: { t: T; cfg: Config; setCfg: (c: Config) => void; eyesToo?: boolean }) {
  const { shape, eyes, color } = cfg
  return (
    <>
      <Choice label={t.shape}>
        {shapes.map((s) => (
          <Pick key={s} on={shape === s} label={s} onClick={() => setCfg({ ...cfg, shape: s })}>
            <ShapeIcon shape={s} />
          </Pick>
        ))}
      </Choice>
      {eyesToo ? (
        <Choice label={t.eyes}>
          {eyeKinds.map((e) => (
            <Pick key={e} on={eyes === e} label={e} onClick={() => setCfg({ ...cfg, eyes: e })}>
              <EyesIcon eyes={e} />
            </Pick>
          ))}
        </Choice>
      ) : null}
      <Choice label={t.color}>
        {COLORS.map((c) => (
          <Pick key={c.name} on={color.name === c.name} label={c.name} onClick={() => setCfg({ ...cfg, color: c })}>
            <Swatch color={c.body} />
          </Pick>
        ))}
      </Choice>
    </>
  )
}

/** 02 · AI prompt bar, live and small in the tile; the empty part of the tile opens the details */
function PromptTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [withBot, setWithBot] = useState(true)
  const [cfg, setCfg] = useState<Config>({ shape: 'pill', eyes: 'tall', color: COLORS[1] })
  // The bar rests in the middle of the tile and slides down once you start using it
  const [focused, setFocused] = useState(false)
  const [used, setUsed] = useState(false)
  const down = focused || used
  const botProps = { shape: cfg.shape, eyes: cfg.eyes, color: cfg.color.body, eyeColor: cfg.color.eyes }

  return (
    <>
      <article className={`group ${tile} bg-paper [container-type:size]`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} AI prompt bar`} className="absolute inset-0 cursor-pointer" />
        <div
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={() => setFocused(false)}
          onKeyDownCapture={(e) => e.key === 'Enter' && !e.shiftKey && setUsed(true)}
          onClickCapture={(e) => (e.target as HTMLElement).closest('button[aria-label="Send"]') && setUsed(true)}
          // From the bottom of the tile up to its middle: half the tile, minus the 12px gap, plus half the bar
          style={{ transform: down ? 'translateY(0)' : 'translateY(calc(-50cqh + 12px + 50%))' }}
          className="absolute inset-x-3 bottom-3 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
        >
          <PromptBar compact bot={withBot ? botProps : false} placeholder="Ask anything" />
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.ai}
          name="AI prompt bar"
          about={t.promptAbout}
          includes={t.promptIncludes}
          usage={withBot ? `<PromptBar bot={{ shape: "${cfg.shape}", color: "${cfg.color.body}" }} onSend={yourAI} />` : '<PromptBar onSend={yourAI} />'}
          href={GUMROAD.prompt}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex h-full w-full items-end justify-center">
              <PromptBar bot={withBot ? botProps : false} />
            </div>
          }
          options={
            <>
              <Choice label={t.bot}>
                <Pick on={withBot} label={t.on} onClick={() => setWithBot(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!withBot} label={t.off} onClick={() => setWithBot(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
              {withBot ? <BotOptions t={t} cfg={cfg} setCfg={setCfg} eyesToo={false} /> : null}
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 03 · Slide to pay, live in the tile. It resets a moment after paying so it can be tried again. */
function PayTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [color, setColor] = useState(COLORS[1])
  const [round, setRound] = useState(0)
  const pay = () =>
    new Promise<void>((ok) => setTimeout(ok, 1600)).then(() => {
      setTimeout(() => setRound((n) => n + 1), 2200)
    })
  const dark = color.name === 'White'
  const slider = <SlideToPay key={`${round}-${color.name}`} color={color.body} fg={color.eyes} onConfirm={pay} />

  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Slide to pay`} className="absolute inset-0 cursor-pointer" />
        <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-center">{slider}</div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.buttons}
          name="Slide to pay"
          about={t.payAbout}
          includes={t.payIncludes}
          usage={`<SlideToPay amount="€24.00" color="${color.body}" fg="${color.eyes}" onConfirm={yourPayment} />`}
          href={GUMROAD.pay}
          dark={dark}
          onClose={() => setOpen(false)}
          stage={<div className="flex w-full justify-center">{slider}</div>}
          options={
            <Choice label={t.color}>
              {COLORS.map((c) => (
                <Pick key={c.name} on={color.name === c.name} label={c.name} onClick={() => setColor(c)}>
                  <Swatch color={c.body} />
                </Pick>
              ))}
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// The line can't be the card's own colour: no white line on the white card, no ink on the black one
const lineColors = (dark: boolean) => COLORS.filter((c) => c.name !== (dark ? 'Ink' : 'White'))

/** 04 · Live stat card, on a dark tile so the white card stands out */
function StatTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [color, setColor] = useState(COLORS[1])
  const [live, setLive] = useState(true)
  const colors = lineColors(dark)
  // Switching the card keeps the colour if it still reads, otherwise the card's default (ink or white)
  const setTheme = (d: boolean) => {
    setDark(d)
    if (!lineColors(d).includes(color)) setColor(d ? COLORS[0] : COLORS[1])
  }
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-paper' : 'bg-ink'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Live stat card`} className="absolute inset-0 cursor-pointer" />
        <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-center">
          <StatCard live theme={theme} color={color.body} />
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.cards}
          name="Live stat card"
          about={t.statAbout}
          includes={t.statIncludes}
          usage={`<StatCard label="Revenue" data={points}${dark ? ' theme="dark"' : ''} color="${color.body}"${live ? ' live' : ''} />`}
          href={GUMROAD.stat}
          dark={!dark}
          onClose={() => setOpen(false)}
          stage={<StatCard key={String(live)} live={live} theme={theme} color={color.body} />}
          options={
            <>
              <Choice label={t.live}>
                <Pick on={live} label={t.on} onClick={() => setLive(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!live} label={t.off} onClick={() => setLive(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setTheme(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setTheme(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.color}>
                {colors.map((c) => (
                  <Pick key={c.name} on={color.name === c.name} label={c.name} onClick={() => setColor(c)}>
                    <Swatch color={c.body} />
                  </Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 05 · Notification stack: sample notes, cycled by the Notify button */
const NOTES: Omit<Note, 'id'>[] = [
  { title: 'Payment received', body: 'Lena paid €240.00 for order #1042.', time: 'now', icon: <Dot c="#6C8544" /> },
  { title: 'New comment', body: 'Marc: "Can we move the call to 4?"', time: 'now', icon: <Dot c="#C9B8FF" /> },
  { title: 'Deploy finished', body: 'stackd.codes is live. Built in 42 s.', time: 'now', icon: <Dot c="currentColor" /> },
  { title: 'Invoice overdue', body: 'Invoice #318 is 3 days late.', time: 'now', icon: <Dot c="#901919" />, action: { label: 'Send reminder', onClick: () => {} } },
  { title: 'Low stock', body: 'Only 4 left of Oak desk, large.', time: 'now', icon: <Dot c="#BE9344" /> },
]

function Dot({ c }: { c: string }) {
  return <span className="mt-1 block h-2.5 w-2.5 rounded-full" style={{ background: c }} />
}

/** The stack with its own list and a Notify button. `max` keeps the tile from overflowing. */
function NotifyPlay({ t, dark, auto, max }: { t: T; dark: boolean; auto: boolean; max: number }) {
  const [n, setN] = useState(3)
  const [notes, setNotes] = useState<Note[]>(() => NOTES.slice(0, 3).map((x, i) => ({ ...x, id: i })))
  const notify = () => {
    setNotes((l) => [...l, { ...NOTES[n % NOTES.length], id: n }].slice(-max))
    setN(n + 1)
  }
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <NotificationStack
        notes={notes}
        onDismiss={(id) => setNotes((l) => l.filter((x) => x.id !== id))}
        theme={dark ? 'dark' : 'light'}
        duration={auto ? 5000 : 0}
      />
      <button
        type="button"
        onClick={notify}
        className={`relative rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-85 ${dark ? 'bg-ink text-paper' : 'bg-paper text-ink'}`}
      >
        {t.notify}
      </button>
    </div>
  )
}

/** 05 · Notification stack. White notes on a dark tile; black notes on a white one. */
function NotifyTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [auto, setAuto] = useState(false)

  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-paper' : 'bg-ink'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Notification stack`} className="absolute inset-0 cursor-pointer" />
        <div className="absolute inset-x-3 bottom-12">
          <NotifyPlay t={t} dark={dark} auto={false} max={3} />
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.notifications}
          name="Notification stack"
          about={t.notifyAbout}
          includes={t.notifyIncludes}
          usage={`<NotificationStack notes={notes} onDismiss={remove}${dark ? ' theme="dark"' : ''}${auto ? '' : ' duration={0}'} />`}
          href={GUMROAD.notify}
          dark={!dark}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex h-full w-full items-end justify-center pb-4">
              <NotifyPlay key={String(auto)} t={t} dark={dark} auto={auto} max={6} />
            </div>
          }
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.autoClose}>
                <Pick on={auto} label={t.on} onClick={() => setAuto(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!auto} label={t.off} onClick={() => setAuto(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

const FLAP_WORDS = ['STACKD', 'HELLO', '€24.00', 'GATE B', 'ON TIME']

/** The board with its words cycling, until someone types their own */
function FlapPlay({ t, dark, size, length, input }: { t: T; dark: boolean; size: number; length: number; input?: boolean }) {
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState('')
  useEffect(() => {
    if (typed) return
    const id = setInterval(() => setI((n) => n + 1), 3500)
    return () => clearInterval(id)
  }, [typed])
  return (
    <div className="flex flex-col items-center gap-6">
      <SplitFlap value={typed || FLAP_WORDS[i % FLAP_WORDS.length]} length={length} align="center" theme={dark ? 'dark' : 'light'} size={size} />
      {input ? (
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value.slice(0, length))}
          placeholder={t.typeHere}
          className="w-56 rounded-full bg-card px-4 py-2 text-center text-[16px] uppercase text-ink outline-none placeholder:normal-case placeholder:text-fg-faint sm:text-[14px]"
        />
      ) : null}
    </div>
  )
}

/** 06 · Split-flap display, the first paid one. Black tiles on white; white tiles on black. */
function FlapTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(true)

  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-paper' : 'bg-ink'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Split-flap display`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <FlapPlay t={t} dark={dark} size={48} length={6} />
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.text}
          name="Split-flap display"
          about={t.flapAbout}
          includes={t.flapIncludes}
          usage={`<SplitFlap value="€24.00" length={8}${dark ? '' : ' theme="light"'} />`}
          href={GUMROAD.flap}
          price={PRICE.flap}
          dark={!dark}
          onClose={() => setOpen(false)}
          stage={<FlapPlay t={t} dark={dark} size={52} length={8} input />}
          options={
            <Choice label={t.theme}>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** 07 · Rotary dial. A white knob on a white tile; a black knob on a black one. */
function DialTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [color, setColor] = useState(COLORS[1])
  const colors = lineColors(dark)
  const setTheme = (d: boolean) => {
    setDark(d)
    if (!lineColors(d).includes(color)) setColor(d ? COLORS[0] : COLORS[1])
  }
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Rotary dial`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto">
            <RotaryDial theme={theme} color={color.body} size={170} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.inputs}
          name="Rotary dial"
          about={t.dialAbout}
          includes={t.dialIncludes}
          usage={`<RotaryDial label="Volume"${dark ? ' theme="dark"' : ''} color="${color.body}" onChange={setVolume} />`}
          href={GUMROAD.dial}
          price={PRICE.dial}
          dark={dark}
          onClose={() => setOpen(false)}
          stage={<RotaryDial theme={theme} color={color.body} size={260} />}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setTheme(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setTheme(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.color}>
                {colors.map((c) => (
                  <Pick key={c.name} on={color.name === c.name} label={c.name} onClick={() => setColor(c)}>
                    <Swatch color={c.body} />
                  </Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** A soft screen for the timer to sit on, like a laptop's display */
const SCREEN = 'linear-gradient(180deg,#E9E7F5 0%,#F6F1E8 100%)'

/** 08 · Focus timer. The island by default; the laptop notch (with its bezel) when picked. */
function TimerTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(true)
  const [notch, setNotch] = useState(true)
  // Big while it's a pill, scaled down as it opens so the panel always fits the tile, at any width
  const [live, setLive] = useState(false)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const room = w - 28 // a little margin on each side
  const fit = live ? Math.min(1, room / 300) : Math.min(notch ? 1.2 : 1.35, room / 148)
  const grow = { transform: `scale(${fit})`, transition: 'transform .46s cubic-bezier(.25,1,.5,1)' }
  const theme = dark ? 'dark' : 'light'
  const bezel = dark ? '#141310' : '#FFFFFF'

  const stage = (scale: number) =>
    notch ? (
      // A laptop screen whose bezel is the notch's own colour: a real notch is part of the bezel
      <div className="absolute inset-0 rounded-[18px] p-[9px]" style={{ background: bezel, boxShadow: dark ? undefined : 'inset 0 0 0 1px rgba(20,19,16,0.08)' }}>
        <div className="flex h-full justify-center overflow-hidden rounded-[11px]" style={{ background: SCREEN }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: '50% 0' }}>
          <FocusTimer variant="notch" theme={theme} remaining={18 * 60 + 5} label="Deep work" />
        </div>
        </div>
      </div>
    ) : (
      <div className="absolute inset-0 flex items-center justify-center rounded-[18px]" style={{ background: SCREEN }}>
        <div style={{ transform: `scale(${scale})` }}>
          <FocusTimer theme={theme} remaining={9 * 60 + 41} defaultOpen />
        </div>
      </div>
    )

  return (
    <>
      <article
        ref={box}
        className={`group ${tile} transition-colors duration-300`}
        style={notch ? { background: bezel, boxShadow: dark ? undefined : 'inset 0 0 0 1px rgba(20,19,16,0.08)' } : { background: SCREEN }}
      >
        {/* The notch sits in a laptop screen: a black bezel, the notch part of it */}
        {notch ? <div className="absolute inset-[7px] overflow-hidden rounded-[12px]" style={{ background: SCREEN }} /> : null}
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Focus timer`} className="absolute inset-0 cursor-pointer" />
        {notch ? (
          <>
            <span className="pointer-events-none absolute bottom-[18px] left-1/2 -translate-x-1/2 text-[11px] text-ink/40 [@media(hover:none)]:hidden">{t.hoverNotch}</span>
            <div className="pointer-events-none absolute inset-x-0 top-[7px] flex justify-center">
              <div className="pointer-events-auto motion-reduce:!transition-none" style={{ ...grow, transformOrigin: '50% 0' }}>
                <FocusTimer variant="notch" theme={theme} remaining={18 * 60 + 5} label="Deep work" open={live} onOpenChange={setLive} />
              </div>
            </div>
          </>
        ) : (
          // The island: big as a pill, eased down as it opens (same timing as the morph) so the panel fits
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div
              className="pointer-events-auto motion-reduce:!transition-none"
              style={grow}
            >
              <FocusTimer theme={theme} remaining={9 * 60 + 41} open={live} onOpenChange={setLive} />
            </div>
          </div>
        )}
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.widgets}
          name="Focus timer"
          about={t.timerAbout}
          includes={t.timerIncludes}
          usage={`<FocusTimer minutes={25}${notch ? ' variant="notch"' : ''}${dark ? '' : ' theme="light"'} onDone={takeABreak} />`}
          href={GUMROAD.timer}
          price={PRICE.timer}
          onClose={() => setOpen(false)}
          stage={stage(1)}
          options={
            <>
              <Choice label={t.shapeLabel}>
                <Pick on={notch} label={t.notch} onClick={() => setNotch(true)}>
                  <span className="px-1">{t.notch}</span>
                </Pick>
                <Pick on={!notch} label={t.island} onClick={() => setNotch(false)}>
                  <span className="px-1">{t.island}</span>
                </Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 09 · Bot login. The compact card, scaled to the tile's real width. */
function LoginTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // Fit the card's width and height, leaving room for the badge and the option button
  const fit = Math.min(1, (w - 48) / 360, (w - 72) / 330)
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-paper' : 'bg-ink'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Bot login`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto w-[360px] shrink-0" style={{ transform: `scale(${fit})` }}>
            <BotLogin compact theme={theme} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="Bot login"
          about={t.loginAbout}
          includes={t.loginIncludes}
          usage={`<BotLogin${dark ? ' theme="dark"' : ''} onSubmit={(email, password) => signIn(email, password)} />`}
          href={GUMROAD.login}
          price={PRICE.login}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full max-w-[360px]">
              <BotLogin theme={theme} />
            </div>
          }
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

function Choice({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 w-[72px] shrink-0 items-center text-fg-faint">{label}</span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function Pick({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={on}
      className={`flex h-8 min-w-9 shrink-0 items-center justify-center whitespace-nowrap px-2.5 transition-colors ${on ? 'text-ink underline underline-offset-4' : 'text-fg-ghost hover:text-ink'}`}
    >
      {children}
    </button>
  )
}

function ShapeIcon({ shape }: { shape: BotShape }) {
  return (
    <svg viewBox="0 0 100 100" className="h-3.5 w-3.5">
      <path d={SHAPES[shape].d} fill="currentColor" />
    </svg>
  )
}

function EyesIcon({ eyes }: { eyes: BotEyes }) {
  const { w, h, r } = EYES[eyes]
  return (
    <svg viewBox="0 0 60 30" className="h-3.5 w-5">
      {[17, 43].map((x) => (
        <rect key={x} x={x - w / 2} y={15 - h / 2} width={w} height={h} rx={r} fill="currentColor" />
      ))}
    </svg>
  )
}

// The tabs' colours: every Bot colour but white, which wouldn't show on the white bar
const TAB_COLORS = COLORS.filter((c) => c.name !== 'White')

const tabIcon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)
const RANGE = [
  { id: 'd', label: 'Day' },
  { id: 'w', label: 'Week' },
  { id: 'm', label: 'Month' },
  { id: 'y', label: 'Year' },
]
const NAV = [
  { id: 'home', label: 'Home', icon: tabIcon('M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z') },
  { id: 'search', label: 'Search', icon: tabIcon('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4') },
  { id: 'inbox', label: 'Inbox', icon: tabIcon('M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5') },
  { id: 'me', label: 'Profile', icon: tabIcon('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0') },
]

/** 10 · Elastic tabs. Two bars on an ink tile, scaled to the tile's real width. */
function TabsTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [color, setColor] = useState(TAB_COLORS[0])
  const [dark, setDark] = useState(false)
  const [icons, setIcons] = useState(true)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = Math.min(1, (w - 40) / 270)
  // On a black bar a black indicator wouldn't show, so it turns white
  const ind = dark && color.name === 'Ink' ? '#FFFFFF' : color.body
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article ref={box} className={`group ${tile} bg-ink`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Elastic tabs`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex shrink-0 flex-col items-center gap-4" style={{ transform: `scale(${fit})` }}>
            <div className="pointer-events-auto">
              <ElasticTabs tabs={RANGE} color={color.body} aria-label="Range" />
            </div>
            <div className="pointer-events-auto">
              <ElasticTabs tabs={NAV} iconOnly color={color.body} aria-label="Navigation" />
            </div>
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.navigation}
          name="Elastic tabs"
          about={t.tabsAbout}
          includes={t.tabsIncludes}
          usage={`<ElasticTabs tabs={tabs}${dark ? ' theme="dark"' : ''}${icons ? '' : ' iconOnly'} color="${ind}" onChange={setTab} />`}
          href={GUMROAD.tabs}
          price={PRICE.tabs}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex flex-col items-center gap-6">
              <ElasticTabs tabs={RANGE} theme={theme} color={ind} aria-label="Range" />
              <ElasticTabs tabs={NAV} theme={theme} iconOnly={!icons} color={ind} aria-label="Navigation" />
            </div>
          }
          options={
            <>
              <Choice label={t.color}>
                {TAB_COLORS.map((c) => (
                  <Pick key={c.name} on={color.name === c.name} label={c.name} onClick={() => setColor(c)}>
                    <Swatch color={c.body} />
                  </Pick>
                ))}
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.show}>
                <Pick on={icons} label={t.labels} onClick={() => setIcons(true)}>
                  <span className="px-1">{t.labels}</span>
                </Pick>
                <Pick on={!icons} label={t.icons} onClick={() => setIcons(false)}>
                  <span className="px-1">{t.icons}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 11 · Bot feedback. The compact card on a white tile; after a rating it starts over. */
function FeedbackTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [round, setRound] = useState(0) // a new key = a fresh card
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = Math.min(1, (w - 36) / 300, (w - 64) / 290)
  const theme = dark ? 'dark' : 'light'
  const again = () => new Promise<void>((r) => setTimeout(r, 500)).then(() => void setTimeout(() => setRound((n) => n + 1), 2400))

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Bot feedback`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto w-[300px] shrink-0" style={{ transform: `scale(${fit})` }}>
            <BotFeedback key={round} compact theme={theme} onSubmit={again} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="Bot feedback"
          about={t.feedbackAbout}
          includes={t.feedbackIncludes}
          usage={`<BotFeedback${dark ? ' theme="dark"' : ''} onSubmit={(rating, comment) => save(rating, comment)} />`}
          href={GUMROAD.feedback}
          price={PRICE.feedback}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full max-w-[360px]">
              <BotFeedback key={round} theme={theme} onSubmit={again} />
            </div>
          }
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// The palette's commands. The tile gets a short list; the pop-up gets them all
const cmdIcon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)
const CMD = {
  project: { id: 'new-project', label: 'New project', group: 'Create', icon: cmdIcon('M12 5v14M5 12h14'), shortcut: ['⌘', 'N'] },
  doc: { id: 'new-doc', label: 'New document', group: 'Create', icon: cmdIcon('M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5'), keywords: ['page', 'file'] },
  invite: { id: 'invite', label: 'Invite teammates', group: 'Create', icon: cmdIcon('M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M19 8v6M16 11h6'), keywords: ['team', 'member'] },
  dashboard: { id: 'dashboard', label: 'Go to dashboard', group: 'Navigate', icon: cmdIcon('M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z'), shortcut: ['G', 'D'] },
  inbox: { id: 'inbox', label: 'Go to inbox', group: 'Navigate', icon: cmdIcon('M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5'), shortcut: ['G', 'I'], hint: '3 new' },
  billing: { id: 'billing', label: 'Billing', group: 'Navigate', icon: cmdIcon('M3 6h18v12H3zM3 10h18M7 15h3'), keywords: ['invoice', 'plan'] },
  theme: {
    id: 'theme', label: 'Change theme', group: 'Settings', icon: cmdIcon('M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z'), keywords: ['dark', 'light', 'appearance'],
    children: [
      { id: 'theme-light', label: 'Light', icon: cmdIcon('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4') },
      { id: 'theme-dark', label: 'Dark', icon: cmdIcon('M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z') },
      { id: 'theme-system', label: 'System', icon: cmdIcon('M3 5h18v11H3zM8 20h8M12 16v4') },
    ],
  },
  language: {
    id: 'language', label: 'Language', group: 'Settings', icon: cmdIcon('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18'),
    children: ['English', 'Español', 'Nederlands', 'Deutsch', 'Français'].map((l) => ({ id: `lang-${l}`, label: l })),
  },
  logout: { id: 'logout', label: 'Log out', group: 'Settings', icon: cmdIcon('M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l4-4-4-4M14 12H4') },
} satisfies Record<string, CommandItem>
const CMD_SHORT: CommandItem[] = [CMD.project, CMD.invite, CMD.theme]
const CMD_ALL: CommandItem[] = [CMD.project, CMD.doc, CMD.invite, CMD.dashboard, CMD.inbox, CMD.billing, CMD.theme, CMD.language, CMD.logout]

/** 12 · Command palette. An inline palette with a short list on the tile; ⌘K opens the real pop-up from the details. */
function PaletteTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [modal, setModal] = useState(false)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  // The palette's height at rest, measured once: it starts centred, then grows downwards from there
  const inner = useRef<HTMLDivElement>(null)
  const [restH, setRestH] = useState(0)
  useEffect(() => {
    if (inner.current) setRestH(inner.current.offsetHeight)
  }, [])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = Math.min(1, (w - 32) / 380)
  const top = restH ? Math.max(12, (w - restH * fit) / 2) : 56
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      {/* Always a white tile; the button switches the palette between white and black */}
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Command palette`} className="absolute inset-0 cursor-pointer" />
        {/* Pinned to the top so it grows downwards as the results change, instead of jumping */}
        <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ top }}>
          <div ref={inner} className="pointer-events-auto w-[380px] shrink-0 origin-top" style={{ transform: `scale(${fit})` }}>
            <CommandPalette modal={false} hotkey={false} recents={0} items={CMD_SHORT} theme={theme} placeholder="Type a command…" />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.navigation}
          name="Command palette"
          about={t.paletteAbout}
          includes={t.paletteIncludes}
          usage={`<CommandPalette items={commands}${dark ? ' theme="dark"' : ''} onSelect={(item) => run(item)} />`}
          href={GUMROAD.palette}
          price={PRICE.palette}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
              <CommandPalette modal={false} hotkey={false} items={CMD_ALL} theme={theme} />
              <button
                type="button"
                onClick={() => setModal(true)}
                className={`flex h-8 items-center gap-2 rounded-full px-3 text-[12px] transition-colors ${dark ? 'bg-paper/10 text-paper/70 hover:text-paper' : 'bg-card text-fg-dim hover:text-ink'}`}
              >
                {t.pressK}
              </button>
              {/* The pop-up version, on ⌘K while the details are open */}
              <CommandPalette items={CMD_ALL} theme={theme} open={modal} onOpenChange={setModal} />
            </div>
          }
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// Pretend files for the dropzone; the video is over the 5 MB limit on purpose
const DROP_SAMPLES: SampleFile[] = [
  { name: 'moodboard.png', type: 'image/png', size: 2.4 * 1024 * 1024, color: '#C9B8FF' },
  { name: 'brief.pdf', type: 'application/pdf', size: 860 * 1024 },
  { name: 'launch-film.mp4', type: 'video/mp4', size: 12.6 * 1024 * 1024 },
]
const DROP_MAX = 5 * 1024 * 1024

/** 13 · File drop. The compact dropzone with its sample tray on a white tile; it starts over after each round. */
function DropTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [shape, setShape] = useState<BotShape>('pill')
  const [eyes, setEyes] = useState<BotEyes>('tall')
  const [round, setRound] = useState(0) // a new key = a fresh, empty dropzone
  const box = useRef<HTMLElement>(null)
  const reset = useRef(0)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => {
      ro.disconnect()
      clearTimeout(reset.current)
    }
  }, [])
  const fit = Math.min(1, (w - 32) / 380, (w - 46) / 350)
  const theme = dark ? 'dark' : 'light'
  // Once nothing is uploading any more, clear the tile a little later so it can be tried again
  const settle = (files: { status: string }[]) => {
    clearTimeout(reset.current)
    if (files.length && files.every((f) => f.status !== 'uploading')) reset.current = window.setTimeout(() => setRound((n) => n + 1), 3200)
  }

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} File drop`} className="absolute inset-0 cursor-pointer" />
        {/* Pinned to the top so new rows grow downwards */}
        <div className="pointer-events-none absolute inset-x-0 top-9 flex justify-center">
          <div className="pointer-events-auto w-[380px] shrink-0 origin-top" style={{ transform: `scale(${fit})` }}>
            <FileDrop key={round} compact theme={theme} bot={{ shape, eyes }} maxSize={DROP_MAX} samples={DROP_SAMPLES} onChange={settle} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="File drop"
          about={t.dropAbout}
          includes={t.dropIncludes}
          usage={`<FileDrop${dark ? ' theme="dark"' : ''}${shape !== 'pill' || eyes !== 'tall' ? ` bot={{ shape: '${shape}', eyes: '${eyes}' }}` : ''} maxSize={5 * 1024 * 1024} upload={(file, { onProgress, signal }) => send(file, onProgress, signal)} />`}
          href={GUMROAD.drop}
          price={PRICE.drop}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full max-w-[420px] self-start pt-4 sm:self-center sm:pt-0">
              <FileDrop theme={theme} bot={{ shape, eyes }} maxSize={DROP_MAX} samples={DROP_SAMPLES} />
            </div>
          }
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              {/* The Bot's body and eyes, like in the Bot's own pop-up (its colour follows the card) */}
              <Choice label={t.shape}>
                {shapes.map((sh) => (
                  <Pick key={sh} on={shape === sh} label={sh} onClick={() => setShape(sh)}>
                    <ShapeIcon shape={sh} />
                  </Pick>
                ))}
              </Choice>
              <Choice label={t.eyes}>
                {eyeKinds.map((e) => (
                  <Pick key={e} on={eyes === e} label={e} onClick={() => setEyes(e)}>
                    <EyesIcon eyes={e} />
                  </Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// The loader's pretend task: four steps, each a different kind of work
const LOADER_STEPS: LoaderStep[] = [
  { label: 'Reading your file', activity: 'read' },
  { label: 'Thinking it through', activity: 'think' },
  { label: 'Writing the summary', activity: 'work' },
  { label: 'Checking the answer', activity: 'read' },
]

/** Runs the pretend task on a loop. Every third run fails on step 3; Retry starts again, and so does waiting. */
function useLoaderRun(exact: boolean) {
  const [current, setCurrent] = useState(0)
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading')
  const [progress, setProgress] = useState(0)
  const runs = useRef(0)
  const timers = useRef<number[]>([])
  const start = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    runs.current++
    const fail = runs.current % 3 === 0
    setStatus('loading')
    setCurrent(0)
    setProgress(0)
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    let t = 0
    for (let i = 0; i < LOADER_STEPS.length; i++) {
      const len = 1800 + i * 300
      at(t, () => {
        setCurrent(i)
        setProgress(0)
      })
      for (let k = 1; k <= 10; k++) at(t + (len * k) / 10, () => setProgress(k / 10))
      if (fail && i === 2) {
        at(t + len * 0.6, () => setStatus('error'))
        at(t + len * 0.6 + 4500, start) // nobody pressed Retry: try again
        return
      }
      t += len
    }
    at(t, () => setStatus('done'))
    at(t + 2600, start)
  }
  useEffect(() => {
    start()
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { current, status, progress: exact ? progress : undefined, retry: start }
}

/** 14 · Bot loader. The card (without its list) running a pretend task on a white tile. */
function LoaderTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [exact, setExact] = useState(false)
  const [shape, setShape] = useState<BotShape>('pill')
  const [eyes, setEyes] = useState<BotEyes>('tall')
  const run = useLoaderRun(exact)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = Math.min(1, (w - 40) / 300)
  const theme = dark ? 'dark' : 'light'
  const common = { steps: LOADER_STEPS, current: run.current, status: run.status, progress: run.progress, onRetry: run.retry, error: "Couldn't write the summary", theme, bot: { shape, eyes } } as const

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Bot loader`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto w-[300px] shrink-0" style={{ transform: `scale(${fit})` }}>
            <BotLoader {...common} showSteps={false} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.loaders}
          name="Bot loader"
          about={t.loaderAbout}
          includes={t.loaderIncludes}
          usage={`<BotLoader steps={steps} current={step} status={status}${exact ? ' progress={p}' : ''}${dark ? ' theme="dark"' : ''}${shape !== 'pill' || eyes !== 'tall' ? ` bot={{ shape: '${shape}', eyes: '${eyes}' }}` : ''} onRetry={retry} />`}
          href={GUMROAD.loader}
          price={PRICE.loader}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex w-full max-w-[360px] flex-col items-center gap-5 self-start pt-4 sm:self-center sm:pt-0">
              <BotLoader {...common} />
              <BotLoader {...common} variant="inline" error="Couldn't write it" />
            </div>
          }
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.progressLabel}>
                <Pick on={!exact} label={t.unknown} onClick={() => setExact(false)}>
                  <span className="px-1">{t.unknown}</span>
                </Pick>
                <Pick on={exact} label={t.known} onClick={() => setExact(true)}>
                  <span className="px-1">{t.known}</span>
                </Pick>
              </Choice>
              <Choice label={t.shape}>
                {shapes.map((sh) => (
                  <Pick key={sh} on={shape === sh} label={sh} onClick={() => setShape(sh)}>
                    <ShapeIcon shape={sh} />
                  </Pick>
                ))}
              </Choice>
              <Choice label={t.eyes}>
                {eyeKinds.map((e) => (
                  <Pick key={e} on={eyes === e} label={e} onClick={() => setEyes(e)}>
                    <EyesIcon eyes={e} />
                  </Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 15 · OTP input. The compact card on a white tile, with the code to try under it. */
function OtpTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [mask, setMask] = useState(false)
  const [shape, setShape] = useState<BotShape>('pill')
  const [eyes, setEyes] = useState<BotEyes>('tall')
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = Math.min(1, (w - 40) / 360)
  const theme = dark ? 'dark' : 'light'
  // After the right code the tile starts over a little later, empty, so it can be tried again
  const [round, setRound] = useState(0)
  const reset = useRef(0)
  useEffect(() => () => clearTimeout(reset.current), [])
  const verify = async (code: string) => {
    await new Promise((r) => setTimeout(r, 1100))
    const ok = code === '482913'
    if (ok) reset.current = window.setTimeout(() => setRound((n) => n + 1), 3200)
    return ok
  }

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} OTP input`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto w-[360px] shrink-0" style={{ transform: `scale(${fit})` }}>
            <OtpInput key={round} compact theme={theme} mask={mask} bot={{ shape, eyes }} onComplete={verify} />
          </div>
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[12px] text-fg-faint">{t.tryCode}</p>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="OTP input"
          about={t.otpAbout}
          includes={t.otpIncludes}
          usage={`<OtpInput${dark ? ' theme="dark"' : ''}${mask ? ' mask' : ''}${shape !== 'pill' || eyes !== 'tall' ? ` bot={{ shape: '${shape}', eyes: '${eyes}' }}` : ''} sentTo={email} onComplete={(code) => verify(code)} onResend={sendAgain} />`}
          href={GUMROAD.otp}
          price={PRICE.otp}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex w-full max-w-[360px] flex-col items-center gap-4 self-start pt-4 sm:self-center sm:pt-0">
              <OtpInput theme={theme} mask={mask} bot={{ shape, eyes }} sentTo="you@stackd.codes" />
              <p className={dark ? 'text-fg-ghost' : 'text-fg-faint'}>{t.tryCode}</p>
            </div>
          }
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.codeLabel}>
                <Pick on={!mask} label={t.digits} onClick={() => setMask(false)}>
                  <span className="px-1">{t.digits}</span>
                </Pick>
                <Pick on={mask} label={t.dots} onClick={() => setMask(true)}>
                  <span className="px-1">{t.dots}</span>
                </Pick>
              </Choice>
              <Choice label={t.shape}>
                {shapes.map((sh) => (
                  <Pick key={sh} on={shape === sh} label={sh} onClick={() => setShape(sh)}>
                    <ShapeIcon shape={sh} />
                  </Pick>
                ))}
              </Choice>
              <Choice label={t.eyes}>
                {eyeKinds.map((e) => (
                  <Pick key={e} on={eyes === e} label={e} onClick={() => setEyes(e)}>
                    <EyesIcon eyes={e} />
                  </Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// The picture and a ragged block of glass to start with (8 columns)
const GLASS_SRC = '/glass/street.jpg'
const GLASS_ALT = 'An impressionist street painting'
const GLASS_START = [10, 11, 12, 17, 18, 19, 20, 21, 25, 26, 27, 28, 33, 34, 35, 36, 37, 42, 43]
const GLASS_START_LARGE = [7, 8, 13, 14, 15, 20, 21]

/** 16 · Glass tiles. Just the picture with its glass, cropped square, on a white tile. The pop-up keeps the picture's own shape. */
function GlassTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [thick, setThick] = useState(false)
  const [large, setLarge] = useState(false)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const cardW = Math.round(w - 56)
  const columns = large ? 5 : 8
  const common = { src: GLASS_SRC, alt: GLASS_ALT, columns, strength: thick ? 1 : 0.6, toolbar: false } as const

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Glass tiles`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto" style={{ width: cardW }}>
            <GlassTiles key={columns} {...common} aspect={1} defaultValue={large ? GLASS_START_LARGE : GLASS_START} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.media}
          name="Glass tiles"
          about={t.glassAbout}
          includes={t.glassIncludes}
          usage={`<GlassTiles src="/photo.jpg"${large ? ' columns={5}' : ''}${thick ? ' strength={1}' : ''} toolbar={false} onChange={setTiles} />`}
          href={GUMROAD.glass}
          price={PRICE.glass}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full max-w-[320px] self-start pt-4 sm:self-center sm:pt-0">
              <GlassTiles key={columns} {...common} defaultValue={large ? GLASS_START_LARGE : GLASS_START} />
            </div>
          }
          options={
            <>
              <Choice label={t.glassLabel}>
                <Pick on={!thick} label={t.soft} onClick={() => setThick(false)}>
                  <span className="px-1">{t.soft}</span>
                </Pick>
                <Pick on={thick} label={t.thick} onClick={() => setThick(true)}>
                  <span className="px-1">{t.thick}</span>
                </Pick>
              </Choice>
              <Choice label={t.tilesLabel}>
                <Pick on={!large} label={t.small} onClick={() => setLarge(false)}>
                  <span className="px-1">{t.small}</span>
                </Pick>
                <Pick on={large} label={t.large} onClick={() => setLarge(true)}>
                  <span className="px-1">{t.large}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

const SWAP_CARDS: SwapCard[] = [
  { id: 'street', title: 'Street', src: '/glass/street.jpg', alt: 'An impressionist street painting' },
  { id: 'autumn', title: 'Autumn', src: '/glass/autumn.jpg', alt: 'An abstract painting in orange and blue' },
  { id: 'strokes', title: 'Strokes', src: '/glass/abstract.jpg', alt: 'An abstract painting with bold strokes' },
]

/** 17 · Card swap. The stack on a white tile, swapping by itself (it stops while the pointer is on it). */
function SwapTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [auto, setAuto] = useState(true)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The stack's box is exactly what the cards fill: 248 × 300 at the default size
  const fit = Math.min(1, (w - 48) / 248, (w - 48) / 300)
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Card swap`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto shrink-0" style={{ transform: `scale(${fit})` }}>
            <CardSwap cards={SWAP_CARDS} theme={theme} auto={auto} every={3.5} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.media}
          name="Card swap"
          about={t.swapAbout}
          includes={t.swapIncludes}
          usage={`<CardSwap cards={cards}${auto ? ' auto every={3.5}' : ''}${dark ? ' theme="dark"' : ''} onChange={(card) => setFront(card)} />`}
          href={GUMROAD.swap}
          price={PRICE.swap}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex w-full items-center justify-center self-start pt-6 sm:self-center sm:pt-0">
              <CardSwap cards={SWAP_CARDS} theme={theme} auto={auto} every={3.5} />
            </div>
          }
          options={
            <>
              <Choice label={t.pillsLabel}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.autoLabel}>
                <Pick on={auto} label={t.on} onClick={() => setAuto(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!auto} label={t.off} onClick={() => setAuto(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

const COMPARE = {
  before: { src: '/glass/street-raw.jpg', alt: 'The street painting, flat and washed out', label: 'Before' },
  after: { src: '/glass/street.jpg', alt: 'The street painting, in full colour', label: 'After' },
}

/** 18 · Before / after. The slider fills a white tile; drag the jelly line. */
function CompareTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [jelly, setJelly] = useState(true)
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Before / after`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-6">
          <div className="pointer-events-auto h-full w-full">
            <BeforeAfter {...COMPARE} theme={theme} jelly={jelly ? 1 : 0} width="100%" height="100%" />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.media}
          name="Before / after"
          about={t.compareAbout}
          includes={t.compareIncludes}
          usage={`<BeforeAfter before={{ src: '/before.jpg' }} after={{ src: '/after.jpg' }}${dark ? ' theme="dark"' : ''}${jelly ? '' : ' jelly={0}'} onChange={setValue} />`}
          href={GUMROAD.compare}
          price={PRICE.compare}
          onClose={() => setOpen(false)}
          stage={
            <div className="aspect-[7/5] w-full max-w-[420px] self-start pt-4 sm:self-center sm:pt-0">
              <BeforeAfter {...COMPARE} theme={theme} jelly={jelly ? 1 : 0} width="100%" height="100%" />
            </div>
          }
          options={
            <>
              <Choice label={t.lineLabel}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.jellyLabel}>
                <Pick on={jelly} label={t.on} onClick={() => setJelly(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!jelly} label={t.off} onClick={() => setJelly(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 19 · Voice memo. The white card on a white tile; trim, play, save. */
function MemoTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [bot, setBot] = useState(true)
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The card at its real width, scaled to the tile
  const fit = Math.min(1, (w - 40) / 380)
  const theme = dark ? 'dark' : 'light'
  const memo = (w: string) => <VoiceMemo src="/memo/memo.m4a" defaultStart={1.6} defaultEnd={9.4} theme={theme} bot={bot} width={w} onSave={() => {}} />

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Voice memo`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto w-[380px] shrink-0" style={{ transform: `scale(${fit})` }}>{memo('380px')}</div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.audio}
          name="Voice memo"
          about={t.memoAbout}
          includes={t.memoIncludes}
          usage={`<VoiceMemo src="/memo.m4a"${dark ? ' theme="dark"' : ''}${bot ? '' : ' bot={false}'} onSave={({ start, end }) => trim(start, end)} />`}
          href={GUMROAD.memo}
          price={PRICE.memo}
          onClose={() => setOpen(false)}
          stage={<div className="w-full max-w-[400px] self-start pt-4 sm:self-center sm:pt-0">{memo('100%')}</div>}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.bot}>
                <Pick on={bot} label={t.on} onClick={() => setBot(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!bot} label={t.off} onClick={() => setBot(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 20 · World clock. White panels on a white tile; drag a minute hand. */
function ClockTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [theme, setTheme] = useState<'light' | 'auto' | 'dark'>('light')
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The widget at its real size (340 × ~330), scaled to the tile
  const fit = Math.min(1, (w - 40) / 340)

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} World clock`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto w-[340px] shrink-0" style={{ transform: `scale(${fit})` }}>
            <WorldClock theme={theme} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={theme === 'dark'}
          cat={t.cats.widgets}
          name="World clock"
          about={t.clockAbout}
          includes={t.clockIncludes}
          usage={`<WorldClock cities={[{ code: 'AMS', timeZone: 'Europe/Amsterdam' }, { code: 'NYC', timeZone: 'America/New_York' }]}${theme === 'light' ? '' : ` theme="${theme}"`} onChange={setMinutes} />`}
          href={GUMROAD.clock}
          price={PRICE.clock}
          onClose={() => setOpen(false)}
          stage={
            <div className="self-start pt-4 sm:self-center sm:pt-0">
              <WorldClock theme={theme} />
            </div>
          }
          options={
            <Choice label={t.panelsLabel}>
              <Pick on={theme === 'light'} label={t.light} onClick={() => setTheme('light')}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={theme === 'auto'} label={t.dayNight} onClick={() => setTheme('auto')}>
                <span className="px-1">{t.dayNight}</span>
              </Pick>
              <Pick on={theme === 'dark'} label={t.darkT} onClick={() => setTheme('dark')}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** 21 · Pull to refresh. The sales feed on a white tile; pull it down. */
function PullTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const box = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(280)
  const [h, setH] = useState(440)
  useEffect(() => {
    const el = box.current, c = card.current
    if (!el || !c) return
    const ro = new ResizeObserver(() => { setW(el.clientWidth); setH(c.offsetHeight) })
    ro.observe(el)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])
  // The phone card at its real size, scaled to fit the tile both ways
  const fit = Math.min(1, (w - 40) / 360, (w - 40) / h)

  return (
    <>
      <article ref={box} className={`group ${tile} bg-paper`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Pull to refresh`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div ref={card} className="pointer-events-auto w-[360px] shrink-0" style={{ transform: `scale(${fit})` }}>
            <PullFeed dark={dark} height={300} />
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          cat={t.cats.loaders}
          name="Pull to refresh"
          about={t.pullAbout}
          includes={t.pullIncludes}
          usage={`<PullToRefresh onRefresh={load}${dark ? ' theme="dark"' : ''} className="h-[480px]">\n  {list}\n</PullToRefresh>`}
          href={GUMROAD.pull}
          price={PRICE.pull}
          onClose={() => setOpen(false)}
          stage={
            <div className="flex flex-col items-center gap-3 self-start pt-4 sm:self-center sm:pt-0">
              <div className="origin-top scale-[.85]"><PullFeed dark={dark} height={420} /></div>
              <p className="-mt-16 text-[12px] text-ink/40">{t.pullHint}</p>
            </div>
          }
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** 22 · Activity. The grid on a white tile: a lens in flat, bars in 3D. */
function ActivityTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [three, setThree] = useState(false)
  const [olive, setOlive] = useState(false)
  const [dark, setDark] = useState(false)
  const box = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(280)
  const [h, setH] = useState(340)
  useEffect(() => {
    const el = box.current, c = card.current
    if (!el || !c) return
    const ro = new ResizeObserver(() => { setW(el.clientWidth); setH(c.offsetHeight) })
    ro.observe(el)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])
  // The card at its real size (542 wide), scaled to fit the tile both ways
  const fit = Math.min(1, (w - 32) / 542, (w - 32) / h)
  const color = olive ? '#6C8544' : undefined
  // A new key when the view changes in the pop-up, so the grid starts in that view
  const grid = (k: string) => <ActivityGrid key={k + (three ? '3d' : 'flat')} color={color} theme={dark ? 'dark' : 'light'} defaultView={three ? '3d' : 'flat'} />

  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Activity`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div ref={card} className="pointer-events-auto shrink-0" style={{ transform: `scale(${fit})` }}>
            {grid('tile')}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.cards}
          name="Activity"
          about={t.activityAbout}
          includes={t.activityIncludes}
          usage={`<ActivityGrid data={days} unit="commits"${dark ? ' theme="dark"' : ''}${three ? ' defaultView="3d"' : ''}${olive ? ' color="#6C8544"' : ''} />`}
          href={GUMROAD.activity}
          price={PRICE.activity}
          onClose={() => setOpen(false)}
          stage={<div className="origin-center scale-[.72] sm:scale-[.8]">{grid('stage')}</div>}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.viewLabel}>
                <Pick on={!three} label={t.flat} onClick={() => setThree(false)}>
                  <span className="px-1">{t.flat}</span>
                </Pick>
                <Pick on={three} label="3D" onClick={() => setThree(true)}>
                  <span className="px-1">3D</span>
                </Pick>
              </Choice>
              <Choice label={t.colourLabel}>
                <Pick on={!olive} label="Ink" onClick={() => setOlive(false)}>
                  <Swatch color={dark ? '#FFFFFF' : '#141310'} />
                </Pick>
                <Pick on={olive} label="Olive" onClick={() => setOlive(true)}>
                  <Swatch color="#6C8544" />
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

function Swatch({ color }: { color: string }) {
  return <span className="block h-3.5 w-3.5 rounded-full shadow-[inset_0_0_0_1px_rgba(20,19,16,0.15)]" style={{ background: color }} />
}

// Lava lines: the word in chrome on ink, live; the pop-up changes the shape, the word and the paint
const LAVA_PAINTS: LavaPaint[] = ['metal', 'neon', 'fire', 'sea', 'pop', 'ink']
function LavaTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [shape, setShape] = useState<LavaShape>('circle')
  const [paint, setPaint] = useState<LavaPaint>('neon')
  const [text, setText] = useState('LAVA')
  const [card, w] = useWidth<HTMLElement>()
  const word = shape === 'word'
  const props = { shape, paint, text: text || 'LAVA', theme: paint === 'ink' ? ('light' as const) : ('dark' as const) }
  return (
    <>
      <article ref={card} className={`group ${tile} ${paint === 'ink' ? 'bg-paper' : 'bg-ink'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Lava lines`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {open || !w ? null : <LavaLines key={`tile-${shape}`} {...props} width={Math.round(w * 0.86)} height={Math.round(w * (word ? 0.5 : 0.7))} />}
        </div>
        <TileOpen t={t} dark={paint !== 'ink'} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={paint !== 'ink'}
          cat={t.cats.text}
          name="Lava lines"
          about={t.lavaAbout}
          includes={t.lavaIncludes}
          usage={`<LavaLines${word ? ` text="${props.text}"` : ` shape="${shape}"`}${paint !== 'metal' ? ` paint="${paint}"` : ''} />`}
          href={GUMROAD.lava}
          price={PRICE.lava}
          onClose={() => setOpen(false)}
          stage={<LavaLines key={`pop-${shape}-${props.text}`} {...props} width={word ? 560 : 400} height={word ? 260 : 400} />}
          options={
            <>
              <Choice label={t.lavaShape}>
                {(['word', 'circle', 'person'] as LavaShape[]).map((s) => (
                  <Pick key={s} on={shape === s} label={s} onClick={() => setShape(s)}><span className="px-1">{s === 'word' ? t.lavaWord : s === 'circle' ? t.lavaCircle : t.lavaPerson}</span></Pick>
                ))}
              </Choice>
              {word ? (
                <input value={text} onChange={(e) => setText(e.target.value.toUpperCase().slice(0, 8))} aria-label={t.lavaWord} className="h-9 w-full rounded-full bg-card px-4 text-[13px] font-medium tracking-wide text-ink outline-none" />
              ) : null}
              <Choice label={t.lavaPaint}>
                {LAVA_PAINTS.map((p) => (
                  <Pick key={p} on={paint === p} label={p} onClick={() => setPaint(p)}><span className="px-1 capitalize">{p === 'metal' ? 'Chrome' : p}</span></Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Snow: it falls in the tile and settles on a small card and a button (both data-snow)
function SnowScene({ big = false, falling = true, clear = 0 }: { big?: boolean; falling?: boolean; clear?: number }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[inherit] bg-ink">
      <SnowLayer contained amount={big ? 110 : 60} depth={big ? 12 : 9} build={3} falling={falling} clear={clear} />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <div data-snow className={`flex items-center gap-3 rounded-[16px] bg-paper ${big ? 'px-5 py-4' : 'px-4 py-3'}`}>
          <Bot size={big ? 44 : 34} shape="hexagon" eyes="tall" color="#141310" eyeColor="#FFFFFF" />
          <div className="text-left">
            <p className={`font-semibold text-ink ${big ? 'text-[15px]' : 'text-[13px]'}`}>Let it snow</p>
            <p className={`text-fg-muted ${big ? 'text-[12.5px]' : 'text-[11px]'}`}>It settles on your interface</p>
          </div>
        </div>
        <span data-snow className={`rounded-full bg-paper font-medium text-ink ${big ? 'px-5 py-2 text-[13px]' : 'px-4 py-1.5 text-[12px]'}`}>Merry everything</span>
      </div>
    </div>
  )
}

function SnowTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [falling, setFalling] = useState(true)
  const [clear, setClear] = useState(0)
  const [mode, setMode] = useState<SnowMode>('mac')
  return (
    <>
      <article className={`group ${tile} bg-ink`}>
        {open ? null : <SnowScene />}
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Snow`} className="absolute inset-0 z-[70] cursor-pointer" />
        <TileOpen t={t} dark onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark
          cat={t.cats.seasonal}
          name="Snow"
          about={t.snowAbout}
          includes={t.snowIncludes}
          usage={`<SnowLayer />\n<div data-snow>…</div>`}
          href={GUMROAD.snow}
          price={PRICE.snow}
          onClose={() => setOpen(false)}
          stage={<SnowPreview mode={mode} falling={falling} clear={clear} />}
          options={
            <>
            <Choice label={t.snowPreview}>
              <Pick on={mode === 'mac'} label={t.snowMac} onClick={() => setMode('mac')}><span className="px-1">{t.snowMac}</span></Pick>
              <Pick on={mode === 'web'} label={t.snowWeb} onClick={() => setMode('web')}><span className="px-1">{t.snowWeb}</span></Pick>
            </Choice>
            <Choice label={t.snowFalling}>
              <Pick on={falling} label={t.on} onClick={() => setFalling(true)}><span className="px-1">{t.on}</span></Pick>
              <Pick on={!falling} label={t.off} onClick={() => setFalling(false)}><span className="px-1">{t.off}</span></Pick>
              <Pick on={false} label={t.snowClear} onClick={() => setClear((c) => c + 1)}><span className="px-1">{t.snowClear}</span></Pick>
            </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Bot Fury: the 3D fur Bot looks at your cursor wherever it is on the page (it only draws while it moves)
const FURY_SHAPES = ['sphere', 'dodeca', 'icosa', 'squircle', 'pill', 'arch', 'drop', 'triangle', 'cloud', 'clover'] as const
type FuryShapeId = (typeof FURY_SHAPES)[number]
const FURY_COLORS = [['Grey', '#A9AEB6'], ['Green', '#04CA73'], ['Blue', '#1183FF'], ['Orange', '#FE9903'], ['Teal', '#01BCA7'], ['Pink', '#FF329E']] as const
function FuryTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [shape, setShape] = useState<FuryShapeId>('drop')
  const [color, setColor] = useState(4) // Teal
  const [dark, setDark] = useState(false)
  const ground = { background: dark ? '#111113' : '#F5F5F7' }
  return (
    <>
      <article className={`group ${tile}`} style={ground}>
        {open ? null : <div className="pointer-events-none absolute inset-[6%]"><BotFury shape={shape} color={FURY_COLORS[color][1]} hopOnClick={false} /></div>}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.characters}
          name="Bot Fury"
          about={t.furyAbout}
          includes={t.furyIncludes}
          usage={`<div className="size-80">\n  <BotFury shape="${shape}" color="${FURY_COLORS[color][1]}" />\n</div>`}
          href={GUMROAD.fury}
          price={PRICE.fury}
          onClose={() => setOpen(false)}
          stage={<div className="relative aspect-square w-full" style={ground}><BotFury shape={shape} color={FURY_COLORS[color][1]} /></div>}
          options={
            <>
              <Choice label={t.shape}>
                {FURY_SHAPES.map((s) => (
                  <Pick key={s} on={shape === s} label={s} onClick={() => setShape(s)}><span className="px-1 capitalize">{s}</span></Pick>
                ))}
              </Choice>
              <Choice label={t.color}>
                {FURY_COLORS.map(([name, hex], i) => (
                  <Pick key={name} on={color === i} label={name} onClick={() => setColor(i)}><Swatch color={hex} /></Pick>
                ))}
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Model sheet: Arnau's wooden house on its drawing sheet, turning by itself (three.js is loaded only here)
const SHEET_NOTES = [
  'Neo-Futurism style house. Designed in Cocentaina, for Ontario, Canada.',
  'Timber structure with four main columns, one at each corner of the roof.',
  "The house sits among the rocks of New England and Ontario. It doesn't remove them: it becomes part of the land.",
]
function SheetTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [theme, setTheme] = useState<'paper' | 'white' | 'ink'>('paper')
  const [unlit, setUnlit] = useState(true)
  const inline = useContext(InlineDetail) // on its product page the stage is a narrow column: make it tall
  const dark = theme === 'ink'
  const ground = { background: theme === 'paper' ? '#F6F3EE' : theme === 'white' ? '#FFFFFF' : '#151513' }
  const sheet = (card: 'auto' | 'none', hint?: string) => (
    <ModelSheet src="/models/house.glb" theme={theme} unlit={unlit} card={card} hint={hint} number="001" owner="Arnau's House" date="28 / 07 / 2026" title="Wooden house" subtitle="Canada" notes={SHEET_NOTES} />
  )
  return (
    <>
      <article className={`group ${tile}`} style={ground}>
        {open ? null : <div className="pointer-events-none absolute inset-0">{sheet('none', '')}</div>}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          wide
          cat={t.cats.media}
          name="Model sheet"
          about={t.sheetAbout}
          includes={t.sheetIncludes}
          usage={`<div className="h-screen">\n  <ModelSheet\n    src="/house.glb"${theme !== 'paper' ? `\n    theme="${theme}"` : ''}${unlit ? '' : '\n    unlit={false}'}\n    title="Wooden house"\n    subtitle="Canada"\n    notes={['…']}\n  />\n</div>`}
          href={GUMROAD.sheet}
          price={PRICE.sheet}
          onClose={() => setOpen(false)}
          stage={<div className={`relative w-full overflow-hidden ${inline ? 'aspect-[4/5]' : 'aspect-[4/5] sm:aspect-[16/10]'}`} style={ground}>{sheet('auto')}</div>}
          options={
            <>
              <Choice label={t.sheetTheme}>
                {(['paper', 'white', 'ink'] as const).map((th) => (
                  <Pick key={th} on={theme === th} label={th} onClick={() => setTheme(th)}><span className="px-1 capitalize">{th}</span></Pick>
                ))}
              </Choice>
              <Choice label={t.sheetLight}>
                <Pick on={unlit} label="Unlit" onClick={() => setUnlit(true)}><span className="px-1">Unlit</span></Pick>
                <Pick on={!unlit} label="Lit" onClick={() => setUnlit(false)}><span className="px-1">Lit</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Contrail: it draws by itself until you move over it, in the tile and in the pop-up
function ContrailTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [arrow, setArrow] = useState(true)
  const [touch, setTouch] = useState(false) // a touch screen: no cursor, so no arrow to choose
  useEffect(() => setTouch(matchMedia('(hover: none)').matches), [])
  const theme = dark ? 'dark' : 'light'
  const ground = { background: dark ? '#0B0A09' : '#FFFFFF' }
  return (
    <>
      <article className={`group ${tile}`} style={ground}>
        {open ? null : <div className="absolute inset-0 isolate"><Contrail theme={theme} arrow={arrow} autoplay /></div>}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          wide
          cat={t.cats.text}
          name="Contrail"
          about={t.contrailAbout}
          includes={t.contrailIncludes}
          usage={`<section className="relative">\n  …\n  <Contrail${arrow ? ' arrow' : ''}${dark ? ' theme="dark"' : ''} />\n</section>`}
          href={GUMROAD.contrail}
          price={PRICE.contrail}
          onClose={() => setOpen(false)}
          stage={
            <div className="relative isolate aspect-[4/5] w-full overflow-hidden sm:aspect-[16/10]" style={ground}>
              <span className={`absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.08em] ${dark ? 'text-paper/50' : 'text-ink/50'}`}>{touch ? t.contrailFinger : t.contrailHint}</span>
              <Contrail theme={theme} arrow={arrow} draw autoplay />
            </div>
          }
          options={
            <>
              {touch ? null : (
                <Choice label={t.contrailCursor}>
                  <Pick on={arrow} label={t.contrailArrow} onClick={() => setArrow(true)}><span className="px-1">{t.contrailArrow}</span></Pick>
                  <Pick on={!arrow} label={t.contrailPlain} onClick={() => setArrow(false)}><span className="px-1">{t.contrailPlain}</span></Pick>
                </Choice>
              )}
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Bot avatar: the uploader in the tile, live (drop a photo on it)
function AvatarTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const uploader = (key: string, size: number) => <BotAvatar key={key} size={size} theme={dark ? 'dark' : 'light'} />
  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Bot avatar`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto">{open ? null : uploader(`tile-${dark}`, 150)}</div>
        </div>
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="Bot avatar"
          about={t.avatarAbout}
          includes={t.avatarIncludes}
          usage={`<BotAvatar${dark ? ' theme="dark"' : ''} onChange={(img) => upload(img?.blob)} />`}
          href={GUMROAD.avatar}
          price={PRICE.avatar}
          onClose={() => setOpen(false)}
          stage={<div className={`flex w-full items-center justify-center p-6 ${dark ? 'bg-ink' : 'bg-paper'}`}>{uploader(`pop-${dark}`, 180)}</div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// Bot cookies: the banner in place, scaled to fit the tile; it comes back after each choice
function CookiesTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [round, setRound] = useState(0) // a new banner each time the theme changes
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const k = Math.min(1, (w - 28) / 380)
  const banner = (key: string) => <BotCookies key={key} floating={false} alwaysShow storageKey={null} theme={dark ? 'dark' : 'light'} />
  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-[#E9E8E5]'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Bot cookies`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto origin-center" style={{ transform: `scale(${k})` }}>{open ? null : banner(`tile-${dark}-${round}`)}</div>
        </div>
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.notifications}
          name="Bot cookies"
          about={t.cookiesAbout}
          includes={t.cookiesIncludes}
          usage={`<BotCookies policyHref="/cookies"${dark ? ' theme="dark"' : ''} onChoice={(c) => save(c)} />`}
          href={GUMROAD.cookies}
          price={PRICE.cookies}
          onClose={() => setOpen(false)}
          stage={<div className={`flex w-full items-center justify-center p-5 ${dark ? 'bg-ink' : 'bg-[#E9E8E5]'}`}>{banner(`pop-${dark}`)}</div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => { setDark(false); setRound((n) => n + 1) }}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => { setDark(true); setRound((n) => n + 1) }}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// Chrome word: by default the Bot in chrome on ink
const CHROME_SHAPES: ChromeShape[] = ['hexbot', 'word', 'asterisk', 'flower', 'waves']
const CHROME_PAINTS: [ChromeMaterial, string][] = [['metal', '#B9BDC4'], ['neon', '#FF5ABE'], ['fire', '#FF8C1E'], ['sea', '#28D7C8'], ['pop', '#B46EFF']]
function ChromeTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(true)
  const [shape, setShape] = useState<ChromeShape>('hexbot')
  const [paint, setPaint] = useState<ChromeMaterial>('metal')
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const tw = Math.max(200, Math.round(w - 32))
  const word = (width: number) => (
    // a resting light in the middle, so the tile shows its chrome before anyone points at it
    <ChromeWord text="Hello" shape={shape} onShapeChange={setShape} material={paint} theme={dark ? 'dark' : 'light'} width={width} height={Math.round(width * 0.5625)} glow={{ x: 0.56, y: 0.42 }} />
  )
  const label = (s: ChromeShape) => (s === 'hexbot' ? 'Bot' : s === 'word' ? t.shapeWord : s[0].toUpperCase() + s.slice(1))
  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Chrome word`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto">{open ? null : word(tw)}</div>
        </div>
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.text}
          name="Chrome word"
          about={t.chromeAbout}
          includes={t.chromeIncludes}
          usage={`<ChromeWord${shape === 'word' ? ' text="Hello"' : ` shape="${shape}"`}${paint === 'metal' ? '' : ` material="${paint}"`}${dark ? ' theme="dark"' : ''} />`}
          href={GUMROAD.chrome}
          price={PRICE.chrome}
          onClose={() => setOpen(false)}
          stage={<div className={`flex w-full max-w-[460px] items-center justify-center p-5 ${dark ? 'bg-ink' : 'bg-paper'}`}>{word(400)}</div>}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              </Choice>
              <Choice label={t.shapeLabel}>
                {CHROME_SHAPES.map((s) => <Pick key={s} on={shape === s} label={label(s)} onClick={() => setShape(s)}><span className="px-1">{label(s)}</span></Pick>)}
              </Choice>
              <Choice label={t.paletteLabel}>
                {CHROME_PAINTS.map(([p, c]) => <Pick key={p} on={paint === p} label={p} onClick={() => setPaint(p)}><Swatch color={c} /></Pick>)}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

function HeatTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [shape, setShape] = useState<HeatShape>('word')
  const [palette, setPalette] = useState<'ember' | 'moss' | 'lilac'>('moss')
  const box = useRef<HTMLElement>(null)
  const [w, setW] = useState(280)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const tw = Math.max(200, Math.round(w - 32))
  const heat = (width: number) => (
    <HeatWord text="Hello" shape={shape} onShapeChange={setShape} palette={palette} theme={dark ? 'dark' : 'light'} width={width} height={Math.round(width * 0.5625)} />
  )

  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Heat word`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto">{open ? null : heat(tw)}</div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.text}
          name="Heat word"
          about={t.heatAbout}
          includes={t.heatIncludes}
          usage={`<HeatWord text="Hello" palette="${palette}"${shape === 'word' ? '' : ` shape="${shape}"`}${dark ? ' theme="dark"' : ''} />`}
          href={GUMROAD.heat}
          price={PRICE.heat}
          onClose={() => setOpen(false)}
          stage={
            <div className={`flex w-full max-w-[460px] items-center justify-center rounded-[24px] p-5 ${dark ? 'bg-ink' : 'bg-paper'}`}>
              {heat(400)}
            </div>
          }
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.shapeLabel}>
                <Pick on={shape === 'word'} label={t.shapeWord} onClick={() => setShape('word')}>
                  <span className="px-1">{t.shapeWord}</span>
                </Pick>
                <Pick on={shape === 'bot'} label="Bot" onClick={() => setShape('bot')}>
                  <span className="px-1">Bot</span>
                </Pick>
                <Pick on={shape === 'dots'} label={t.dotsLabel} onClick={() => setShape('dots')}>
                  <span className="px-1">{t.dotsLabel}</span>
                </Pick>
              </Choice>
              <Choice label={t.paletteLabel}>
                <Pick on={palette === 'moss'} label="Moss" onClick={() => setPalette('moss')}>
                  <Swatch color="#6C8544" />
                </Pick>
                <Pick on={palette === 'ember'} label="Ember" onClick={() => setPalette('ember')}>
                  <Swatch color="#BE9344" />
                </Pick>
                <Pick on={palette === 'lilac'} label="Lilac" onClick={() => setPalette('lilac')}>
                  <Swatch color="#C9B8FF" />
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

function RingTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const box = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(280)
  const [h, setH] = useState(440)
  useEffect(() => {
    const el = box.current, c = card.current
    if (!el || !c) return
    const ro = new ResizeObserver(() => { setW(el.clientWidth); setH(c.offsetHeight) })
    ro.observe(el)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])
  // The card at its real size (348 wide), scaled to fit the tile both ways
  const fit = Math.min(1, (w - 32) / 348, (w - 32) / h)

  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Spending ring`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div ref={card} className="pointer-events-auto shrink-0" style={{ transform: `scale(${fit})` }}>
            {open ? null : <SpendingRing theme={dark ? 'dark' : 'light'} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.cards}
          name="Spending ring"
          about={t.ringAbout}
          includes={t.ringIncludes}
          usage={`<SpendingRing\n  data={[\n    { name: 'Home', amount: 840, icon: 'home' },\n    { name: 'Travel', amount: 590, icon: 'travel' },\n  ]}\n  currency="EUR"${dark ? '\n  theme="dark"' : ''}\n/>`}
          href={GUMROAD.ring}
          price={PRICE.ring}
          onClose={() => setOpen(false)}
          stage={<div className="origin-center scale-[.8] sm:scale-[.9]"><SpendingRing theme={dark ? 'dark' : 'light'} /></div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

function BarsTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const box = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(280)
  const [h, setH] = useState(440)
  useEffect(() => {
    const el = box.current, c = card.current
    if (!el || !c) return
    const ro = new ResizeObserver(() => { setW(el.clientWidth); setH(c.offsetHeight) })
    ro.observe(el)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])
  // The card at its real size (360 wide), scaled to fit the tile both ways
  const fit = Math.min(1, (w - 32) / 360, (w - 32) / h)

  return (
    <>
      <article ref={box} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Stacked bars`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div ref={card} className="pointer-events-auto shrink-0" style={{ transform: `scale(${fit})` }}>
            {open ? null : <StackedBars theme={dark ? 'dark' : 'light'} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.cards}
          name="Stacked bars"
          about={t.barsAbout}
          includes={t.barsIncludes}
          usage={`<StackedBars\n  data={days}\n  weekly={weeks}\n  series={[{ name: 'Direct' }, { name: 'Search' }, { name: 'Social' }, { name: 'Email' }]}${dark ? '\n  theme="dark"' : ''}\n/>`}
          href={GUMROAD.bars}
          price={PRICE.bars}
          onClose={() => setOpen(false)}
          stage={<div className="origin-center scale-[.8] sm:scale-[.9]"><StackedBars theme={dark ? 'dark' : 'light'} /></div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** 27 · Dot morph. The dot shape on its own card, fit to the tile. */
function MorphTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)

  return (
    <>
      <article className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Dot morph`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto w-full max-w-[420px]">
            {open ? null : <DotMorph theme={dark ? 'dark' : 'light'} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.media}
          name="Dot morph"
          about={t.morphAbout}
          includes={t.morphIncludes}
          usage={`<DotMorph\n  word="Hi"\n  shapes={['bot', 'heart', 'word', 'bolt', 'star']}${dark ? '\n  theme="dark"' : ''}\n/>`}
          href={GUMROAD.morph}
          price={PRICE.morph}
          onClose={() => setOpen(false)}
          stage={<div className="w-[min(480px,80vw)]"><DotMorph theme={dark ? 'dark' : 'light'} /></div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** 28 · Squeeze button. Live in the tile: hover and click it there; the margin opens the details. */
function SqueezeTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [bot, setBot] = useState(true)
  const words = bot ? ['Keep', 'touch'] : ['Keep', 'in', 'touch']
  // Sized to the tile (they go from ~240 px on a wide desktop grid to the full phone width)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(Math.min(320, e.contentRect.width - 32))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Squeeze button`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto">
            {open ? null : (
              <SqueezeButton key={w} theme={dark ? 'dark' : 'light'} words={words} botAt={bot ? 1 : -1} width={w} height={Math.round(w * 0.32)} />
            )}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.buttons}
          name="Squeeze button"
          about={t.squeezeAbout}
          includes={t.squeezeIncludes}
          usage={`<SqueezeButton\n  words={[${words.map((w) => `'${w}'`).join(', ')}]}${bot ? '\n  botAt={1}' : '\n  botAt={-1}'}\n  label="Keep in touch"${dark ? '\n  theme="dark"' : ''}\n  onClick={sendMessage}\n/>`}
          href={GUMROAD.squeeze}
          price={PRICE.squeeze}
          onClose={() => setOpen(false)}
          stage={<SqueezeButton theme={dark ? 'dark' : 'light'} words={words} botAt={bot ? 1 : -1} width={340} height={108} />}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label="Bot">
                <Pick on={bot} label={t.on} onClick={() => setBot(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
                <Pick on={!bot} label={t.off} onClick={() => setBot(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// The Split list's demo names: StackD's own components
const SPLIT_ROWS: [string, string][] = [
  ['Bot', 'Prompt bar'],
  ['Slide to pay', 'Stat card'],
  ['Notification stack', 'Split flap'],
  ['Rotary dial', 'Focus timer'],
  ['Bot login', 'Elastic tabs'],
  ['Bot feedback', 'Command palette'],
  ['File drop', 'Bot loader'],
  ['OTP input', 'Glass tiles'],
  ['Chrome word', 'World clock'],
  ['Pull to refresh', 'Activity'],
  ['Toast', 'Lava lines'],
  ['Bot cookies', 'Bot avatar'],
  ['Dotted globe', 'Squeeze button'],
]
// The longest line is about 16 times the text size wide
const splitSize = (width: number) => Math.max(11, Math.min(26, Math.floor(width / 16)))

/** 29 · Split list. Live in the tile (a shorter list, sized to it); the margin opens the details. */
function SplitTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width - 32)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The pop-up's stage: as wide as the screen allows
  const [stageW, setStageW] = useState(480)
  useEffect(() => {
    if (open) setStageW(Math.min(560, window.innerWidth - 64))
  }, [open])

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Split list`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto w-full">
            {/* Room for the widest line to part without leaving the tile: smaller text, a narrower gap */}
            {open ? null : (
              <SplitList rows={SPLIT_ROWS.slice(2, 11)} size={Math.max(11, Math.floor(w / 19))} gap={Math.floor(w / 19) * 3.2} theme={dark ? 'dark' : 'light'} />
            )}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.text}
          name="Split list"
          about={t.splitAbout}
          includes={t.splitIncludes}
          usage={`<SplitList\n  rows={[\n    ['Bot', 'Prompt bar'],\n    ['Slide to pay', 'Stat card'],\n  ]}${dark ? '\n  theme="dark"' : ''}\n/>`}
          href={GUMROAD.split}
          price={PRICE.split}
          onClose={() => setOpen(false)}
          stage={<div style={{ width: stageW }}><SplitList rows={SPLIT_ROWS} size={splitSize(stageW)} theme={dark ? 'dark' : 'light'} /></div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** 30 · Tape measure. Live in the tile (pull it there); the margin opens the details. */
function TapeTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [locked, setLocked] = useState(false)
  const [inch, setInch] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width - 28)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [stageW, setStageW] = useState(520)
  useEffect(() => {
    if (open) setStageW(Math.min(560, window.innerWidth - 64))
  }, [open])
  const units = inch ? { max: 80, unit: 'in' } : { max: 200, unit: 'cm' }

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Tape measure`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3.5">
          <div className="pointer-events-auto">
            {/* Starts pulled partway out, so it reads as a tape measure at a glance */}
            {open ? null : <TapeMeasure key={w} width={w} defaultValue={120} theme={dark ? 'dark' : 'light'} label="Length" />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="Tape measure"
          about={t.tapeAbout}
          includes={t.tapeIncludes}
          usage={`<TapeMeasure\n  min={0}\n  max={${units.max}}\n  unit="${units.unit}"${locked ? '\n  defaultLocked' : ''}${dark ? '\n  theme="dark"' : ''}\n  onChange={setLength}\n/>`}
          href={GUMROAD.tape}
          price={PRICE.tape}
          onClose={() => setOpen(false)}
          stage={<TapeMeasure key={`${locked}${inch}${stageW}`} width={stageW} max={units.max} unit={units.unit} defaultValue={Math.round(units.max * 0.6)} defaultLocked={locked} theme={dark ? 'dark' : 'light'} />}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label="Lock">
                <Pick on={!locked} label={t.off} onClick={() => setLocked(false)}>
                  <span className="px-1">{t.off}</span>
                </Pick>
                <Pick on={locked} label={t.on} onClick={() => setLocked(true)}>
                  <span className="px-1">{t.on}</span>
                </Pick>
              </Choice>
              <Choice label="Unit">
                <Pick on={!inch} label="cm" onClick={() => setInch(false)}>
                  <span className="px-1">cm</span>
                </Pick>
                <Pick on={inch} label="in" onClick={() => setInch(true)}>
                  <span className="px-1">in</span>
                </Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

/** 31 · Label maker. Live in the tile (drawn at 340 and scaled to fit); the margin opens the details. */
function LabelTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width - 28)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [stageW, setStageW] = useState(520)
  useEffect(() => {
    if (open) setStageW(Math.min(440, window.innerWidth - 64))
  }, [open])
  const BASE = 340

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Label maker`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Room for a real word even in a narrow tile: drawn wider and scaled down */}
          <div className="pointer-events-auto" style={{ transform: `scale(${Math.min(1, w / BASE)})` }}>
            {open ? null : <LabelMaker width={BASE} theme={dark ? 'dark' : 'light'} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="Label maker"
          about={t.labelAbout}
          includes={t.labelIncludes}
          usage={`<LabelMaker\n  defaultLabels={['DESIGN', 'REACT']}${dark ? '\n  theme="dark"' : ''}\n  onAdd={addTag}\n  onRemove={removeTag}\n/>`}
          href={GUMROAD.label}
          price={PRICE.label}
          onClose={() => setOpen(false)}
          stage={<LabelMaker key={stageW} width={stageW} theme={dark ? 'dark' : 'light'} />}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

function AsciiTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [glyphs, setGlyphs] = useState<AsciiGlyphs>('binary')
  const [shape, setShape] = useState<'hexagon' | 'circle' | 'squircle'>('hexagon')
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const BASE = 340
  const ink = dark ? '#FFFFFF' : '#141310'

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} ASCII Bot`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Drawn at one size and scaled to the tile, so the halftone keeps its grain */}
          <div className="pointer-events-auto cursor-pointer" onClick={openFrom(setOpen)} style={{ transform: `scale(${Math.min(1, (w - 24) / BASE)})` }}>
            {open ? null : <AsciiBot shape={shape} glyphs={glyphs} ink={ink} width={BASE} height={BASE} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.characters}
          name="ASCII Bot"
          about={t.asciiAbout}
          includes={t.asciiIncludes}
          usage={`<AsciiBot${shape === 'hexagon' ? '' : ` shape="${shape}"`}${glyphs === 'binary' ? '' : ` glyphs="${glyphs}"`} />`}
          href={GUMROAD.ascii}
          price={PRICE.ascii}
          onClose={() => setOpen(false)}
          stage={
            <div className={`flex w-full max-w-[460px] items-center justify-center rounded-[24px] p-5 ${dark ? 'bg-ink' : 'bg-paper'}`}>
              <AsciiBot shape={shape} glyphs={glyphs} ink={ink} width={380} height={300} />
            </div>
          }
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                  <span className="px-1">{t.light}</span>
                </Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                  <span className="px-1">{t.darkT}</span>
                </Pick>
              </Choice>
              <Choice label={t.shapeLabel}>
                {(['hexagon', 'circle', 'squircle'] as const).map((s) => (
                  <Pick key={s} on={shape === s} label={s} onClick={() => setShape(s)}>
                    <span className="px-1 capitalize">{s}</span>
                  </Pick>
                ))}
              </Choice>
              <Choice label={t.glyphsLabel}>
                {(['binary', 'classic', 'blocks', 'code'] as const).map((g) => (
                  <Pick key={g} on={glyphs === g} label={g} onClick={() => setGlyphs(g)}>
                    <span className="px-1 capitalize">{g}</span>
                  </Pick>
                ))}
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// The Radial menu's demo items: counts, filled icons, two sections
const RI: Record<string, RadialIcon> = {
  plus: { fill: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z', cut: 'M12 8v8M8 12h8' },
  edit: { fill: 'M15.3 4.5a2 2 0 0 1 2.8 0l1.4 1.4a2 2 0 0 1 0 2.8L9.6 18.6 4.8 20l1.4-4.8z', cut: 'M13.6 6.4l4 4' },
  share: { line: 'M12 3.8V14M8.6 7.2 12 3.8l3.4 3.4M8.8 10.2H7.6a2.1 2.1 0 0 0-2.1 2.1v6.1a2.1 2.1 0 0 0 2.1 2.1h8.8a2.1 2.1 0 0 0 2.1-2.1v-6.1a2.1 2.1 0 0 0-2.1-2.1h-1.2' },
  trash: { fill: 'M6.4 8.2h11.2l-.8 10.9a2.1 2.1 0 0 1-2.1 1.9H9.3a2.1 2.1 0 0 1-2.1-1.9zM5.2 5h3.6v-.4A1.6 1.6 0 0 1 10.4 3h3.2a1.6 1.6 0 0 1 1.6 1.6V5h3.6a.8.8 0 0 1 0 1.6H5.2a.8.8 0 0 1 0-1.6z', cut: 'M10.2 11.2v6.4M13.8 11.2v6.4' },
  copy: { fill: 'M10.6 8h7.3a2.3 2.3 0 0 1 2.3 2.3v8.4a2.3 2.3 0 0 1-2.3 2.3h-7.3a2.3 2.3 0 0 1-2.3-2.3v-8.4A2.3 2.3 0 0 1 10.6 8z', line: 'M15.8 5.2A2.2 2.2 0 0 0 13.6 3H6.4a2.2 2.2 0 0 0-2.2 2.2v8.2a2.2 2.2 0 0 0 2.2 2.2' },
  doc: { fill: 'M7.2 3h5.6v4.6a2.4 2.4 0 0 0 2.4 2.4h3.6v8.8a2.2 2.2 0 0 1-2.2 2.2H7.2A2.2 2.2 0 0 1 5 18.8V5.2A2.2 2.2 0 0 1 7.2 3zM14.4 3.4l4.2 4.3a.6.6 0 0 1-.4 1h-3a1.4 1.4 0 0 1-1.4-1.4V3.8a.6.6 0 0 1 .6-.4z', cut: 'M8.6 13.8h6.8M8.6 17h4.4' },
  frame: { fill: 'M5.2 4h4.6A1.2 1.2 0 0 1 11 5.2v4.6A1.2 1.2 0 0 1 9.8 11H5.2A1.2 1.2 0 0 1 4 9.8V5.2A1.2 1.2 0 0 1 5.2 4zM14.2 4h4.6A1.2 1.2 0 0 1 20 5.2v4.6a1.2 1.2 0 0 1-1.2 1.2h-4.6A1.2 1.2 0 0 1 13 9.8V5.2A1.2 1.2 0 0 1 14.2 4zM5.2 13h4.6a1.2 1.2 0 0 1 1.2 1.2v4.6A1.2 1.2 0 0 1 9.8 20H5.2A1.2 1.2 0 0 1 4 18.8v-4.6A1.2 1.2 0 0 1 5.2 13zM14.2 13h4.6a1.2 1.2 0 0 1 1.2 1.2v4.6a1.2 1.2 0 0 1-1.2 1.2h-4.6a1.2 1.2 0 0 1-1.2-1.2v-4.6a1.2 1.2 0 0 1 1.2-1.2z' },
  folder: { fill: 'M3.5 7.2A2.2 2.2 0 0 1 5.7 5h3.6c.6 0 1.1.2 1.5.6L12.2 7h6.1a2.2 2.2 0 0 1 2.2 2.2v8.6a2.2 2.2 0 0 1-2.2 2.2H5.7a2.2 2.2 0 0 1-2.2-2.2z', cut: 'M3.6 9.6h16.8' },
  link: { line: 'M10.4 13.6a3.4 3.4 0 0 0 4.8 0l3-3a3.4 3.4 0 0 0-4.8-4.8l-.9.9M13.6 10.4a3.4 3.4 0 0 0-4.8 0l-3 3a3.4 3.4 0 0 0 4.8 4.8l.9-.9' },
  mail: { fill: 'M5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9A2.5 2.5 0 0 1 5.5 5z', cut: 'M4.2 7.2 12 12.8l7.8-5.6' },
  export: { fill: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z', cut: 'M12 7.6v8.2M8.6 12.6 12 16l3.4-3.4' },
}

const RADIAL_ITEMS: RadialItem[] = [
  { id: 'inbox', label: 'Inbox', count: 12 },
  { id: 'drafts', label: 'Drafts', count: 3 },
  { id: 'share', label: 'Share', icon: RI.share, children: [
    { id: 'link', label: 'Copy link', icon: RI.link },
    { id: 'mail', label: 'Email', icon: RI.mail },
    { id: 'export', label: 'Export', icon: RI.export },
  ] },
  { id: 'comments', label: 'Comments', count: 5 },
  { id: 'new', label: 'New', icon: RI.plus, children: [
    { id: 'doc', label: 'Document', icon: RI.doc },
    { id: 'frame', label: 'Frame', icon: RI.frame },
    { id: 'folder', label: 'Folder', icon: RI.folder },
    { id: 'dup', label: 'Duplicate', icon: RI.copy },
  ] },
  { id: 'edit', label: 'Edit', icon: RI.edit },
  { id: 'archive', label: 'Archive', count: 48 },
  { id: 'trash', label: 'Delete', icon: RI.trash },
]

function RadialTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(true)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const BASE = 320
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Radial menu`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Drawn at one size and scaled to the tile; you can use it right in the tile */}
          <div className="pointer-events-auto" style={{ transform: `scale(${Math.min(1, (w - 64) / BASE)})` }}>
            {open ? null : <RadialMenu key={theme} items={RADIAL_ITEMS} theme={theme} size={BASE} />}
          </div>
        </div>
        {/* The menu's segments are its own buttons, so the tile gets one of its own to open the details */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute bottom-3 right-3 z-10 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`}
        >
          {t.open} +
        </button>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.navigation}
          name="Radial menu"
          about={t.radialAbout}
          includes={t.radialIncludes}
          usage={`<RadialMenu\n  items={items}${dark ? '' : '\n  theme="light"'}\n  onSelect={(item, path) => run(item.id)}\n/>`}
          href={GUMROAD.radial}
          price={PRICE.radial}
          onClose={() => setOpen(false)}
          stage={
            <div className={`flex w-full max-w-[460px] items-center justify-center rounded-[24px] p-5 ${dark ? 'bg-ink' : 'bg-paper'}`}>
              <RadialMenu key={theme} items={RADIAL_ITEMS} theme={theme} size={360} />
            </div>
          }
          options={
            <Choice label={t.theme}>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}>
                <span className="px-1">{t.darkT}</span>
              </Pick>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}>
                <span className="px-1">{t.light}</span>
              </Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// Generate: the pictures it makes in the demo, one per press
const GEN_IMAGES: GenerateImage[] = [
  { src: '/glass/street.jpg', alt: 'An impressionist street painting' },
  { src: '/glass/autumn.jpg', alt: 'An abstract painting in orange and blue' },
  { src: '/glass/abstract.jpg', alt: 'An abstract painting with bold strokes' },
]
// …and a model that's busy, to show the failure
const genFails = async (): Promise<GenerateImage> => {
  await new Promise((r) => setTimeout(r, 2600))
  throw new Error('The model is busy')
}

function GenTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [fails, setFails] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const theme = dark ? 'dark' : 'light'
  const props = fails ? { onGenerate: genFails } : { images: GEN_IMAGES }

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Generate`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Drawn at one size and scaled to the tile; you can generate right in the tile */}
          <div className="pointer-events-auto" style={{ transform: `scale(${Math.min(1, (w - 32) / 300)})` }}>
            {open ? null : <Generate key={`${theme}-${fails}`} {...props} theme={theme} width={240} height={300} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.ai}
          name="Generate"
          about={t.genAbout}
          includes={t.genIncludes}
          usage={`<Generate${dark ? ' theme="dark"' : ''}\n  onGenerate={async () => {\n    const { url } = await makePicture(prompt)\n    return { src: url, alt: prompt }\n  }}\n/>`}
          href={GUMROAD.gen}
          price={PRICE.gen}
          onClose={() => setOpen(false)}
          stage={<Generate key={`${theme}-${fails}`} {...props} theme={theme} width={320} height={400} />}
          options={
            <>
              <Choice label={t.resultLabel}>
                <Pick on={!fails} label={t.works} onClick={() => setFails(false)}><span className="px-1">{t.works}</span></Pick>
                <Pick on={fails} label={t.fails} onClick={() => setFails(true)}><span className="px-1">{t.fails}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Image accordion: the paintings, repeated until there are more pictures
const ACC_PICS: AccordionImage[] = [
  { src: '/glass/street.jpg', alt: 'An impressionist street painting', title: 'Street' },
  { src: '/glass/autumn.jpg', alt: 'An abstract painting in orange and blue', title: 'Autumn' },
  { src: '/glass/abstract.jpg', alt: 'An abstract painting with bold strokes', title: 'Strokes' },
  { src: '/glass/street-raw.jpg', alt: 'The street painting, unretouched', title: 'Street, raw' },
]
const ACC_COUNT: Record<AccordionLayout, number> = { grid: 9, rows: 4, columns: 5 }
const accImages = (layout: AccordionLayout) =>
  Array.from({ length: ACC_COUNT[layout] }, (_, i) => ({ ...ACC_PICS[i % ACC_PICS.length], title: `${ACC_PICS[i % ACC_PICS.length].title} ${i + 1}` }))

function AccTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [layout, setLayout] = useState<AccordionLayout>('grid')
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const BASE = 300
  const theme = dark ? 'dark' : 'light'
  const pics = accImages(layout)

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Image accordion`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Drawn at one size and scaled to the tile; you can point at it right in the tile */}
          <div className="pointer-events-auto" style={{ transform: `scale(${Math.min(1, (w - 48) / BASE)})` }}>
            {open ? null : <ImageAccordion key={`${theme}-${layout}`} images={pics} layout={layout} theme={theme} width={BASE} height={layout === 'grid' ? BASE : 260} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.media}
          name="Image accordion"
          about={t.accAbout}
          includes={t.accIncludes}
          usage={`<ImageAccordion\n  images={pictures}${layout === 'columns' ? '' : `\n  layout="${layout}"`}${dark ? '\n  theme="dark"' : ''}\n/>`}
          href={GUMROAD.acc}
          price={PRICE.acc}
          onClose={() => setOpen(false)}
          stage={
            <div className={`flex w-full max-w-[460px] items-center justify-center rounded-[24px] p-6 ${dark ? 'bg-ink' : 'bg-paper'}`}>
              <ImageAccordion key={`${theme}-${layout}`} images={pics} layout={layout} theme={theme} width={340} />
            </div>
          }
          options={
            <>
              <Choice label={t.layoutLabel}>
                {(['grid', 'rows', 'columns'] as const).map((l) => {
                  const name = l === 'grid' ? t.gridL : l === 'rows' ? t.rowsL : t.columnsL
                  return <Pick key={l} on={layout === l} label={name} onClick={() => setLayout(l)}><span className="px-1">{name}</span></Pick>
                })}
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Hex performance: made-up email stats over two ranges
const HEX_RANGES: HexRange[] = [
  {
    label: '7 days', columns: 15, cells: demoCells(15, 14, 3),
    stats: [{ label: 'Opened', value: '24.1%' }, { label: 'Clicked', value: '16.1%' }, { label: 'Converted', value: '12.5%' }],
    rows: [
      { label: 'Sent', value: '0.1%', delta: 0.3 },
      { label: 'Unsubscribed', value: '0.2%', delta: 0.1 },
      { label: 'Archived', value: '0.3%', delta: 0.7 },
      { label: 'Marked as spam', value: '0.4%', delta: -1.5 },
    ],
  },
  {
    label: '30 days', columns: 15, cells: demoCells(15, 14, 8),
    stats: [{ label: 'Opened', value: '31.8%' }, { label: 'Clicked', value: '19.4%' }, { label: 'Converted', value: '14.2%' }],
    rows: [
      { label: 'Sent', value: '0.4%', delta: 1.2 },
      { label: 'Unsubscribed', value: '0.3%', delta: -0.2 },
      { label: 'Archived', value: '0.6%', delta: 0.4 },
      { label: 'Marked as spam', value: '0.2%', delta: -0.9 },
    ],
  },
]
const hexOpened = (v: number) => `${Math.round(v * 100)}% opened`

/** Hex performance: the white card, drawn at 400 and scaled to the tile; it works right in the tile */
function HexTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Hex performance`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto" style={{ transform: `scale(${Math.min(1, (w - 20) / 470)})` }}>
            {open ? null : <HexPerformance key={theme} ranges={HEX_RANGES} theme={theme} format={hexOpened} />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.cards}
          name="Hex performance"
          about={t.hexAbout}
          includes={t.hexIncludes}
          usage={`<HexPerformance${dark ? ' theme="dark"' : ''}\n  title="Performance"\n  ranges={[{ label: '7 days', columns: 15, cells, stats, rows }]}\n  format={(v) => \`\${Math.round(v * 100)}% opened\`}\n/>`}
          href={GUMROAD.hex}
          price={PRICE.hex}
          onClose={() => setOpen(false)}
          stage={<HexPerformance key={theme} ranges={HEX_RANGES} theme={theme} format={hexOpened} width={380} />}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

const REEDED_CAPTION = { title: 'Soft and oblique', text: 'Colour moves behind ribbed glass, and every rib bends its own slice of it.' }

/** Hero card: in the tile it's stretched to the square (its real size, not scaled); the details show it as a phone */
function HeroTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [art, setArt] = useState<HeroArt>('halo')
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const theme = dark ? 'dark' : 'light'
  const caption = art === 'reeded' ? REEDED_CAPTION : undefined
  const side = w - 24

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-card'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Hero card`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto cursor-pointer" onClick={openFrom(setOpen)}>
            {open || side < 200 ? null : (
              <HeroCard key={`${art}-${theme}-${side}`} art={art} theme={theme} width={side} height={side} caption={caption}
                footnote="Figma file and React code for every state." body={art === 'pixel' ? '' : undefined} />
            )}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.cards}
          name="Hero card"
          about={t.heroAbout}
          includes={t.heroIncludes}
          usage={`<HeroCard art="${art}"${dark ? ' theme="dark"' : ''}\n  brand="STACKD"\n  headline="Small things you want to touch."\n  links={[{ label: 'Components', href: '/' }]}\n/>`}
          href={GUMROAD.hero}
          price={PRICE.hero}
          onClose={() => setOpen(false)}
          stage={<HeroCard key={`${art}-${theme}`} art={art} theme={theme} width={330} height={560} caption={caption} />}
          options={
            <>
              <Choice label={t.artLabel}>
                {(['halo', 'pixel', 'reeded'] as const).map((a) => (
                  <Pick key={a} on={art === a} label={a} onClick={() => setArt(a)}><span className="px-1 capitalize">{a === 'reeded' ? 'Glass' : a}</span></Pick>
                ))}
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Workflow canvas: a square layout, so it reads in a tile (the wires find their own sides)
let flowFlip = false
const FLOW_NODES: FlowNode[] = [
  { id: 'trigger', title: 'Schedule trigger', icon: 'clock', x: 14, y: 50, rows: [[{ label: 'Cadence', value: 'Every 5 min' }], [{ label: 'Last', value: '14:05:00' }, { label: 'Next', value: '14:10:00' }]] },
  { id: 'http', title: 'HTTP request', icon: 'code', x: 276, y: 34, rows: [[{ label: 'GET', value: '/v1/orders' }], [{ label: 'Duration', value: '0.2s' }]] },
  { id: 'cond', title: 'Condition', icon: 'branch', x: 276, y: 206, condition: () => (flowFlip = !flowFlip), rows: [[{ label: 'If', value: 'total > 100' }], [{ label: 'True · Premium', value: '23' }, { label: 'False · Standard', value: '14' }], [{ label: 'Duration', value: '0.8s' }]] },
  { id: 'mail', title: 'Send email', icon: 'mail', x: 14, y: 226, rows: [[{ label: 'To', value: 'customer' }, { label: 'Duration', value: '0.4s' }]] },
  { id: 'log', title: 'Log order', icon: 'log', x: 14, y: 356, rows: [[{ label: 'Table', value: 'standard' }, { label: 'Duration', value: '0.1s' }]] },
]
const FLOW_EDGES: FlowEdge[] = [
  { from: 'trigger', to: 'http' },
  { from: 'http', to: 'cond' },
  { from: 'cond', to: 'mail', branch: 'true' },
  { from: 'cond', to: 'log', branch: 'false' },
]
const FLOW_SIZE = 480
// On a wide tile the canvas is drawn a little smaller and scaled up (bigger nodes), and the nodes leave their two
// columns: they spread over the whole width, up and down, following the flow from left to right
const FLOW_WIDE_H = 420, FLOW_WIDE_NODE = 210
const FLOW_SCATTER: Record<string, [number, number]> = { trigger: [0, 34], http: [0.24, 236], cond: [0.53, 14], mail: [0.75, 250], log: [1, 40] }
const scatterFlow = (width: number): FlowNode[] => {
  const left = 16, room = width - FLOW_WIDE_NODE - 2 * left
  return FLOW_NODES.map((n) => ({ ...n, x: Math.round(left + FLOW_SCATTER[n.id][0] * room), y: FLOW_SCATTER[n.id][1] }))
}

/** Workflow canvas: drawn at 480 and scaled to the tile. A click opens the details; a drag (a node, the board) doesn't. */
function FlowTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const card = useRef<HTMLElement>(null)
  const down = useRef({ x: 0, y: 0 })
  const [w, setW] = useState(320)
  const [h, setH] = useState(320) // not always a square: see SIZE
  // wide (two columns): a wider canvas whose nodes spread out; a square (phone): the usual two columns
  const wide = w > h * 1.3
  const flowW = Math.round(FLOW_WIDE_H * (w - 16) / Math.max(1, h - 16))
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { setW(Math.round(e.contentRect.width)); setH(Math.round(e.contentRect.height)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const theme = dark ? 'dark' : 'light'

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Workflow canvas`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="pointer-events-auto shrink-0"
            style={{ transform: `scale(${wide ? (h - 16) / FLOW_WIDE_H : (Math.min(w, h) - 16) / FLOW_SIZE})` }}
            onPointerDownCapture={(e) => { down.current = { x: e.clientX, y: e.clientY } }}
            onClick={(e) => {
              const moved = Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y)
              if (moved < 5 && !(e.target as HTMLElement).closest('button')) setOpen(true)
            }}
          >
            {open ? null : wide
              ? <WorkflowCanvas key={`${theme}-${flowW}`} nodes={scatterFlow(flowW)} edges={FLOW_EDGES} theme={theme} width={flowW} height={FLOW_WIDE_H} nodeWidth={FLOW_WIDE_NODE} touchScroll />
              : <WorkflowCanvas key={theme} nodes={FLOW_NODES} edges={FLOW_EDGES} theme={theme} width={FLOW_SIZE} height={FLOW_SIZE} nodeWidth={190} touchScroll />}
          </div>
        </div>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.widgets}
          name="Workflow canvas"
          about={t.flowAbout}
          includes={t.flowIncludes}
          usage={`<WorkflowCanvas${dark ? ' theme="dark"' : ''}\n  nodes={nodes}\n  edges={[{ from: 'trigger', to: 'http' }, { from: 'cond', to: 'mail', branch: 'true' }]}\n  onStep={async (node) => { await runStep(node.id) }}\n/>`}
          href={GUMROAD.flow}
          price={PRICE.flow}
          onClose={() => setOpen(false)}
          stage={<Fit size={FLOW_SIZE}><WorkflowCanvas key={theme} nodes={FLOW_NODES} edges={FLOW_EDGES} theme={theme} width={FLOW_SIZE} height={FLOW_SIZE} nodeWidth={190} touchScroll /></Fit>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

/** Shrinks a fixed-size component to the width it gets (never grows it): for pop-up stages on a phone */
function Fit({ size, children }: { size: number; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  useEffect(() => {
    const d = el.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => setK(Math.min(1, e.contentRect.width / size)))
    ro.observe(d)
    return () => ro.disconnect()
  }, [size])
  return (
    <div ref={el} className="flex w-full justify-center" style={{ height: size * k }}>
      <div className="shrink-0 origin-top" style={{ transform: `scale(${k})` }}>{children}</div>
    </div>
  )
}

// Jelly sidebar: the demo menu, inside a small app frame
const SIDE_ITEMS: SidebarItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 12 },
  { id: 'search', label: 'Search', icon: 'search' },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'projects', label: 'Projects', icon: 'folder', children: [{ id: 'p-site', label: 'Website redesign' }, { id: 'p-app', label: 'Mobile app', badge: 3 }, { id: 'p-brand', label: 'Brand kit' }] },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'team', label: 'Team', icon: 'users' },
]
const SIDE_FOOTER: SidebarItem[] = [{ id: 'settings', label: 'Settings', icon: 'settings' }]
const SIDE_SIZE = 560

function SideApp({ dark }: { dark: boolean }) {
  const [page, setPage] = useState('Home')
  return (
    <div className={`flex gap-2.5 rounded-[28px] p-2.5 ${dark ? 'bg-[#141310]' : 'bg-[#F2F1EF]'}`} style={{ width: SIDE_SIZE, height: SIDE_SIZE }}>
      <JellySidebar items={SIDE_ITEMS} footer={SIDE_FOOTER} theme={dark ? 'dark' : 'light'} height={SIDE_SIZE - 20} onSelect={(it) => setPage(it.label)} />
      <section className={`min-w-0 flex-1 rounded-[22px] p-6 ${dark ? 'bg-[#1A1916] text-[#F2F0EC]' : 'bg-white text-[#141310]'}`}>
        <p className="text-[12px] opacity-50">Workspace</p>
        <p key={page} className="mt-1 truncate text-[24px] font-semibold tracking-[-0.02em]">{page}</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className={`h-20 rounded-2xl ${dark ? 'bg-white/5' : 'bg-black/[0.04]'}`} />)}
        </div>
      </section>
    </div>
  )
}

/** Jelly sidebar: the app frame drawn at 560 and scaled to the tile. Its items are buttons, so the tile has an Open pill. */
function SideTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Jelly sidebar`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto shrink-0 cursor-pointer" onClick={openFrom(setOpen)} style={{ transform: `scale(${(w - 16) / SIDE_SIZE})` }}>
            {open ? null : <SideApp key={String(dark)} dark={dark} />}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute bottom-3 right-3 z-10 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`}
        >
          {t.open} +
        </button>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.navigation}
          name="Jelly sidebar"
          about={t.sideAbout}
          includes={t.sideIncludes}
          usage={`<JellySidebar${dark ? ' theme="dark"' : ''}\n  items={[{ id: 'home', label: 'Home', icon: 'home' }, { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 12 }]}\n  user={{ name: 'Ada', detail: 'Pro plan' }}\n  onSelect={(item) => router.push('/' + item.id)}\n/>`}
          href={GUMROAD.side}
          price={PRICE.side}
          onClose={() => setOpen(false)}
          stage={<Fit size={SIDE_SIZE}><SideApp key={String(dark)} dark={dark} /></Fit>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// Wheel picker: the time (hours : minutes, looping) or the Bot shapes, on a card drawn at 360 and scaled to the tile
const WHEEL_SIZE = 360
const WHEEL_HOURS: WheelItem[] = Array.from({ length: 24 }, (_, i) => ({ id: `h${i}`, label: String(i).padStart(2, '0') }))
const WHEEL_MINUTES: WheelItem[] = Array.from({ length: 12 }, (_, i) => ({ id: `m${i * 5}`, label: String(i * 5).padStart(2, '0') }))
const WHEEL_SHAPES: { shape: BotShape; label: string }[] = [
  { shape: 'hexagon', label: 'Hexagon' }, { shape: 'circle', label: 'Circle' }, { shape: 'squircle', label: 'Squircle' },
  { shape: 'pill', label: 'Pill' }, { shape: 'arch', label: 'Arch' }, { shape: 'drop', label: 'Drop' },
  { shape: 'triangle', label: 'Triangle' }, { shape: 'cloud', label: 'Cloud' }, { shape: 'clover', label: 'Clover' },
]

function WheelCard({ t, dark, bots }: { t: T; dark: boolean; bots: boolean }) {
  const [hour, setHour] = useState('h10')
  const [min, setMin] = useState('m30')
  const [shape, setShape] = useState('hexagon')
  const theme = dark ? 'dark' : 'light'
  const ink = dark ? '#F2F0EC' : '#141310', paper = dark ? '#141310' : '#FFFFFF'
  const items: WheelItem[] = WHEEL_SHAPES.map(({ shape: s, label }) => ({
    id: s, label, icon: <Bot size={76} shape={s} eyes="tall" color={ink} eyeColor={paper} follow={0} poke={false} />,
  }))
  return (
    <div className={`flex flex-col items-center justify-center rounded-[30px] px-6 ${dark ? 'bg-[#141310] text-[#F2F0EC]' : 'bg-white text-[#141310]'}`} style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
      <p className="text-[14px] opacity-50">{bots ? t.wheelChoose : t.wheelTalk}</p>
      {bots ? (
        <WheelPicker items={items} value={shape} onChange={(it) => setShape(it.id)} theme={theme} label="Bot shape" className="mt-2" />
      ) : (
        <div className="mt-3 flex items-center">
          <WheelPicker items={WHEEL_HOURS} value={hour} onChange={(it) => setHour(it.id)} loop width={96} theme={theme} label="Hour" />
          <span className="pb-1 text-[28px] font-medium">:</span>
          <WheelPicker items={WHEEL_MINUTES} value={min} onChange={(it) => setMin(it.id)} loop width={96} theme={theme} label="Minutes" />
        </div>
      )}
    </div>
  )
}

/** Wheel picker: the card scaled to the tile. Spin it right there; the Open pill (or a click beside it) opens the pop-up. */
function WheelTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [bots, setBots] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(320)
  const [h, setH] = useState(320) // not always a square: see SIZE
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { setW(Math.round(e.contentRect.width)); setH(Math.round(e.contentRect.height)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <>
      <article ref={card} className={`group ${tile} transition-colors duration-300 ${dark ? 'bg-ink' : 'bg-paper'}`}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} Wheel picker`} className="absolute inset-0 cursor-pointer" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="pointer-events-auto shrink-0 cursor-pointer" onClick={openFrom(setOpen)} style={{ transform: `scale(${(Math.min(w, h) - 16) / WHEEL_SIZE})` }}>
            {open ? null : <WheelCard key={`${dark}-${bots}`} t={t} dark={dark} bots={bots} />}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute bottom-3 right-3 z-10 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`}
        >
          {t.open} +
        </button>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.inputs}
          name="Wheel picker"
          about={t.wheelAbout}
          includes={t.wheelIncludes}
          usage={`<WheelPicker${dark ? ' theme="dark"' : ''}\n  items={hours}  // [{ id: 'h10', label: '10' }, …]\n  value={hour}\n  onChange={(item) => setHour(item.id)}\n  loop\n/>`}
          href={GUMROAD.wheel}
          price={PRICE.wheel}
          onClose={() => setOpen(false)}
          stage={<Fit size={WHEEL_SIZE}><WheelCard key={`${dark}-${bots}`} t={t} dark={dark} bots={bots} /></Fit>}
          options={
            <>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
              <Choice label={t.wheelTime + ' / ' + t.wheelBots}>
                <Pick on={!bots} label={t.wheelTime} onClick={() => setBots(false)}><span className="px-1">{t.wheelTime}</span></Pick>
                <Pick on={bots} label={t.wheelBots} onClick={() => setBots(true)}><span className="px-1">{t.wheelBots}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Bot paywall: the demo's paintings (Unsplash, the ones Glass tiles and Card swap use)
const PAYWALL_PICS = ['/glass/abstract.jpg', '/glass/street.jpg', '/glass/autumn.jpg']
const PAYWALL_PLANS = PAYWALL_DEMO.map((p, i) => ({ ...p, image: PAYWALL_PICS[i] }))
const PAYWALL_SIZE = { desktop: { w: 920, h: 760 }, mobile: { w: 390, h: 900 } }

/** Something drawn at its own width and scaled down to fit the width it's given (and maxH, if set); its height follows */
function ScaleToWidth({ w, maxH, h: knownH, children }: { w: number; maxH?: number; h?: number; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ k: 0, h: 0 })
  useEffect(() => {
    const b = box.current, i = inner.current
    if (!b || !i) return
    // the height: the one given (known ahead, so the first fit is right) or the one measured
    const fit = () => { const ih = knownH ?? i.offsetHeight; const k = Math.min(1, b.clientWidth / w, maxH && ih ? maxH / ih : 1); setSize({ k, h: ih * k }) }
    const ro = new ResizeObserver(fit)
    ro.observe(b); ro.observe(i)
    return () => ro.disconnect()
  }, [w, maxH, knownH])
  return (
    <div ref={box} className="flex w-full justify-center" style={{ height: size.h || undefined }}>
      {/* self-start: as a flex item it would stretch to the box's height, and measuring that fed the box its own height back (it shrank in a loop) */}
      <div ref={inner} className="shrink-0 self-start origin-top" style={{ width: w, transform: `scale(${size.k})`, visibility: size.k ? 'visible' : 'hidden' }}>{children}</div>
    </div>
  )
}

function PaywallTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [phone, setPhone] = useState(isPhone) // the pop-up's layout; desktop by default
  const [card, w, h] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  // the tile: always the desktop layout, scaled to fit (on a phone's square tile too: the tall mobile one read as a strip)
  const f = PAYWALL_SIZE.desktop
  const k = Math.min((w - 24) / f.w, (h - 24) / f.h)
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#E9E8E5]'}`}>
        {open || !w ? null : (
          <div className="absolute left-1/2 top-1/2" style={{ width: f.w, transform: `translate(-50%, -50%) scale(${k})` }}>
            <BotPaywall key={theme} layout="desktop" plans={PAYWALL_PLANS} theme={theme} width={f.w} onSelect={() => new Promise((r) => setTimeout(r, 900))} />
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.templates}
          name="Bot paywall"
          about={t.paywallAbout}
          includes={t.paywallIncludes}
          usage={`<BotPaywall\n  layout="${phone ? 'mobile' : 'desktop'}"${dark ? '\n  theme="dark"' : ''}\n  plans={plans}\n  onSelect={async (plan, billing) => checkout(plan.id, billing)}\n/>`}
          href={GUMROAD.paywall}
          price={PRICE.paywall}
          onClose={() => setOpen(false)}
          stage={
            phone ? (
              <ScaleToWidth w={PAYWALL_SIZE.mobile.w} h={PAYWALL_SIZE.mobile.h} maxH={580}><BotPaywall key={`m-${theme}`} layout="mobile" plans={PAYWALL_PLANS} theme={theme} width={PAYWALL_SIZE.mobile.w} onSelect={() => new Promise((r) => setTimeout(r, 900))} /></ScaleToWidth>
            ) : (
              <ScaleToWidth w={PAYWALL_SIZE.desktop.w}><BotPaywall key={`d-${theme}`} layout="desktop" plans={PAYWALL_PLANS} theme={theme} width={PAYWALL_SIZE.desktop.w} onSelect={() => new Promise((r) => setTimeout(r, 900))} /></ScaleToWidth>
            )
          }
          options={
            <>
              <Choice label={t.layout}>
                <Pick on={!phone} label={t.desktop} onClick={() => setPhone(false)}><span className="px-1">{t.desktop}</span></Pick>
                <Pick on={phone} label={t.mobile} onClick={() => setPhone(true)}><span className="px-1">{t.mobile}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Density grid: the desktop layout, live and scaled to the tile (it scrolls inside); the pop-up has the phone layout and the theme
const DENSITY_PRODUCTS: DensityProduct[] = ([
  ['Fleece hoodie set', 59.95, ['#E8B923', '#2B2A28'], ['XS', 'S', 'M', 'L']],
  ['Oversize blazer', 119, ['#141414'], ['S', 'M', 'L', 'XL']],
  ['Long puffer coat', 149, ['#3A3936', '#E9E3D7'], ['XS', 'S', 'M', 'L']],
  ['Belted shirt dress', 69.95, ['#6E7378'], ['XS', 'S', 'M']],
  ['Cropped bomber jacket', 89.95, ['#1F1E1C', '#B8A58C'], ['S', 'M', 'L']],
  ['Tailored suit blazer', 129, ['#D8C7A4'], ['34', '36', '38', '40']],
  ['Chunky rib sweater', 59.95, ['#E9E3D7', '#8C8A84'], ['S', 'M', 'L']],
  ['Camel wool coat', 189, ['#B08A5E'], ['XS', 'S', 'M', 'L']],
  ['Cream suit jacket', 139, ['#EFE9DD'], ['34', '36', '38', '40']],
  ['Blazer dress', 79.95, ['#F4F2EE', '#141414'], ['XS', 'S', 'M', 'L']],
  ['Satin halter dress', 99.95, ['#CDBFA8'], ['XS', 'S', 'M']],
  ['Grey wool coat', 169, ['#6B6B69', '#2B2A28'], ['S', 'M', 'L']],
] as [string, number, string[], string[]][]).map(([name, price, colors, sizes], i) => ({
  id: `d${i}`, name, price, colors, sizes, images: [`/density/${String(i + 1).padStart(2, '0')}.jpg`],
}))
const DENSITY_SIZE = { desktop: { w: 1000, h: 620 }, mobile: { w: 390, h: 760 } }
const DENSITY_FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif'
function DensityTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [phone, setPhone] = useState(isPhone)
  const [card, w, h] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  // a narrow tile (a phone) shows the phone layout, so the words aren't shrunk to nothing
  const f = w && w < 520 ? DENSITY_SIZE.mobile : DENSITY_SIZE.desktop
  const k = w ? w / f.w : 1
  const grid = (size: { w: number; h: number }, key: string, cols: number) => (
    <DensityGrid key={`${key}-${theme}`} products={DENSITY_PRODUCTS} theme={theme} height={size.h} defaultColumns={cols} steps={size.w < 640 ? [1, 2, 4] : [1, 2, 4, 8]} />
  )
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-[#0B0A09]' : 'bg-white'}`} style={{ fontFamily: DENSITY_FONT }}>
        {open || !w ? null : (
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: f.w, transform: `scale(${k})` }}>
            {grid({ w: f.w, h: Math.round(h / k) }, `tile-${f.w}`, f.w < 640 ? 2 : 4)}
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.commerce}
          name="Density grid"
          about={t.densityAbout}
          includes={t.densityIncludes}
          usage={`<DensityGrid\n  products={products}${dark ? '\n  theme="dark"' : ''}\n  onOpen={(p) => router.push(\`/p/\${p.id}\`)}\n/>`}
          href={GUMROAD.density}
          price={PRICE.density}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full" style={{ fontFamily: DENSITY_FONT }}>
              {phone ? (
                <ScaleToWidth w={DENSITY_SIZE.mobile.w} h={DENSITY_SIZE.mobile.h} maxH={640}>{grid(DENSITY_SIZE.mobile, 'm', 2)}</ScaleToWidth>
              ) : (
                <ScaleToWidth w={DENSITY_SIZE.desktop.w} h={DENSITY_SIZE.desktop.h}>{grid(DENSITY_SIZE.desktop, 'd', 4)}</ScaleToWidth>
              )}
            </div>
          }
          options={
            <>
              <Choice label={t.layout}>
                <Pick on={!phone} label={t.desktop} onClick={() => setPhone(false)}><span className="px-1">{t.desktop}</span></Pick>
                <Pick on={phone} label={t.mobile} onClick={() => setPhone(true)}><span className="px-1">{t.mobile}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Product page: the desktop layout, live and scaled to the tile (the phone layout in a narrow tile); the pop-up has both and the theme
const PRODUCT_SHOTS = (c: string) => [1, 2, 3].map((n) => `/product/${c}-${n}.jpg`)
const PRODUCT_DEMO: ProductInfo = {
  id: 'blazer',
  name: 'Oversize wool blazer',
  price: 129,
  description: 'Relaxed blazer in a soft wool blend. Dropped shoulders, notch lapels and one button. Lined, with inside pockets.',
  colors: [
    { name: 'Ink', swatch: '#1B1B1D', images: PRODUCT_SHOTS('ink') },
    { name: 'Cream', swatch: '#EFE9DD', images: PRODUCT_SHOTS('cream') },
    { name: 'Camel', swatch: '#B89A6A', images: PRODUCT_SHOTS('camel') },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  soldOut: ['XS'],
}
const PRODUCT_SIZE = { desktop: { w: 1000, h: 620 }, mobile: { w: 390, h: 760 } }
const productAdd = () => new Promise<void>((r) => setTimeout(r, 400))
function ProductTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [phone, setPhone] = useState(isPhone)
  const [card, w, h] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  // a narrow tile (a phone) shows the phone layout, so the words aren't shrunk to nothing
  const f = w && w < 520 ? PRODUCT_SIZE.mobile : PRODUCT_SIZE.desktop
  const k = w ? w / f.w : 1
  const page = (size: { w: number; h: number }, key: string) => (
    <ProductPage key={`${key}-${theme}`} product={PRODUCT_DEMO} theme={theme} height={size.h} onAdd={productAdd} />
  )
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-[#0B0A09]' : 'bg-white'}`} style={{ fontFamily: DENSITY_FONT }}>
        {open || !w ? null : (
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: f.w, transform: `scale(${k})` }}>
            {page({ w: f.w, h: Math.round(h / k) }, `tile-${f.w}`)}
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.commerce}
          name="Product page"
          about={t.productAbout}
          includes={t.productIncludes}
          usage={`<ProductPage\n  product={product}${dark ? '\n  theme="dark"' : ''}\n  onAdd={({ color, size }) => cart.add(product.id, color.name, size)}\n/>`}
          href={GUMROAD.product}
          price={PRICE.product}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full" style={{ fontFamily: DENSITY_FONT }}>
              {phone ? (
                <ScaleToWidth w={PRODUCT_SIZE.mobile.w} h={PRODUCT_SIZE.mobile.h} maxH={640}>{page(PRODUCT_SIZE.mobile, 'm')}</ScaleToWidth>
              ) : (
                <ScaleToWidth w={PRODUCT_SIZE.desktop.w} h={PRODUCT_SIZE.desktop.h}>{page(PRODUCT_SIZE.desktop, 'd')}</ScaleToWidth>
              )}
            </div>
          }
          options={
            <>
              <Choice label={t.layout}>
                <Pick on={!phone} label={t.desktop} onClick={() => setPhone(false)}><span className="px-1">{t.desktop}</span></Pick>
                <Pick on={phone} label={t.mobile} onClick={() => setPhone(true)}><span className="px-1">{t.mobile}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Order tracker: the desktop layout, live and scaled to the tile, stepping through the statuses by itself;
// the pop-up has the phone layout, the theme and a status to jump to
const ORDER_STEPS: OrderStep[] = [
  { label: 'Ordered', date: 'Mon 9 Dec, 18:42', note: 'We have your order' },
  { label: 'Packed', date: 'Tue 10 Dec, 11:20', note: 'Packed in Amsterdam' },
  { label: 'Shipped', date: 'Tue 10 Dec, 16:05', note: 'With DHL, on its way to you' },
  { label: 'Out for delivery', date: 'Thu 12 Dec, 08:10', note: 'The driver has it' },
  { label: 'Delivered', date: 'Thu 12 Dec, 13:27', note: 'Left at the door' },
]
const ORDER_ITEMS: OrderItem[] = [
  { name: 'Blazer', image: '/product/camel-1.jpg', detail: 'Camel · M' },
  { name: 'Grey coat', image: '/density/12.jpg', detail: 'S' },
]
const ORDER_SIZE = { desktop: { w: 920, h: 480 }, mobile: { w: 390, h: 470 } } // mobile: the tile's height, without the pictures
// Size guide and Fit preview (7 Dec 2026): editorial e-commerce, free. The tile shows it live; Open for options.
/** On a phone, the pop-ups open on their mobile view (most shopping, and most of our visits, are on an iPhone) */
const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

function SimpleCommerceTile({ t, name, about, includes, href, w, render, usage, cat, wide }: { t: T; name: string; about: string; includes: string[]; href: string; w: number; cat?: string; wide?: boolean; render: (theme: 'light' | 'dark', key: string, height?: number) => React.ReactNode; usage: (dark: boolean) => string }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [card, cw, ch] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  const fw = isPhone() ? 390 : w // the pop-up on a phone: its mobile layout
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#EDEDEB]'}`} style={{ fontFamily: DENSITY_FONT }}>
        {open || !cw ? null : (
          <div className="absolute inset-0">
            {render(theme, `tile-${theme}`, ch)}
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={cat ?? t.cats.commerce}
          name={name}
          wide={wide}
          about={about}
          includes={includes}
          usage={usage(dark)}
          href={href}
          onClose={() => setOpen(false)}
          stage={<div className="w-full" style={{ fontFamily: DENSITY_FONT }}><ScaleToWidth w={fw}>{render(theme, `open-${theme}-${fw}`)}</ScaleToWidth></div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

function SizeTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Size guide" about={t.sizeAbout} includes={t.sizeIncludes} href={GUMROAD.size} w={680} render={(theme, key, height) => <SizeGuide key={key} theme={theme} height={height} />} usage={(dark) => `<SizeGuide${dark ? '\n  theme="dark"' : ''}\n  sizes={sizeChart}\n  onPick={(size) => setSize(size)}\n/>`} />
}

function FitTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Fit preview" about={t.fitAbout} includes={t.fitIncludes} href={GUMROAD.fit} w={560} render={(theme, key, height) => <FitPreview key={key} theme={theme} height={height} />} usage={(dark) => `<FitPreview${dark ? '\n  theme="dark"' : ''}\n  sizes={garmentSizes}\n  size={size}\n  onSize={setSize}\n/>`} />
}

// Workspace setup: in the grid it plays the setup by itself; the pop-up is yours to try
function SetupTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Workspace setup" cat={t.cats.templates} wide about={t.setupAbout} includes={t.setupIncludes} href={GUMROAD.setup} w={960} render={(theme, key, height) => (height ? (
    <div className="absolute inset-0 pb-12" style={{ background: theme === 'dark' ? '#0B0A09' : '#FFFFFF' }}><WorkspaceSetup key={key} theme={theme} autoplay height={height - 48} /></div>
  ) : <WorkspaceSetup key={key} theme={theme} height={isPhone() ? 660 : 600} />)} usage={(dark) => `<WorkspaceSetup${dark ? '\n  theme="dark"' : ''}\n  height={600}\n  onDone={({ name, color, team, use }) => save({ name, color, team, use })}\n/>`} />
}

function FoldTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Fold" about={t.foldAbout} includes={t.foldIncludes} href={GUMROAD.fold} w={400} render={(theme, key, height) => (height ? (
    // in the grid: it plays on its own, and leaves the bottom strip to the tile's Open button
    <div className="absolute inset-0 pb-12" style={{ background: theme === 'dark' ? '#0B0A09' : '#FFFFFF' }}><Fold key={key} theme={theme} autoplay /></div>
  ) : <Fold key={key} theme={theme} width={400} height={520} />)} usage={(dark) => `<Fold${dark ? '\n  theme="dark"' : ''}\n  colors={colors}\n  onFold={(count) => setFolded(count)}\n/>`} />
}

function LookbookTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Lookbook" about={t.lookbookAbout} includes={t.lookbookIncludes} href={GUMROAD.lookbook} w={440} render={(theme, key, height) => (height ? (
    <div className="absolute inset-0 pb-12" style={{ background: theme === 'dark' ? '#0B0A09' : '#FFFFFF' }}><Lookbook key={key} theme={theme} autoplay /></div>
  ) : <Lookbook key={key} theme={theme} width={440} height={560} />)} usage={(dark) => `<Lookbook${dark ? '\n  theme="dark"' : ''}\n  looks={looks}\n  cover="/looks/cover.jpg"\n/>`} />
}

function SwatchTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Swatch fan" cat={t.cats.inputs} about={t.swatchAbout} includes={t.swatchIncludes} href={GUMROAD.swatch} w={440} render={(theme, key, height) => (height ? (
    <div className="absolute inset-0 pb-12" style={{ background: theme === 'dark' ? '#0B0A09' : '#FFFFFF' }}><SwatchFan key={key} theme={theme} autoplay /></div>
  ) : <SwatchFan key={key} theme={theme} width={440} height={560} />)} usage={(dark) => `<SwatchFan${dark ? '\n  theme="dark"' : ''}\n  swatches={swatches}\n  onPick={(s) => setColour(s?.hex)}\n/>`} />
}

// In the grid: the desktop layout scaled to cover the tile (top-left), so it fills it whatever its shape
function AtelierFill({ theme }: { theme: 'light' | 'dark' }) {
  const [box, w, h] = useSize<HTMLDivElement>()
  const k = w && h ? Math.max(w / 1200, h / 980) : 0
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden" style={{ background: theme === 'dark' ? '#0B0A09' : '#FFFFFF' }}>
      {k ? <div className="origin-top-left" style={{ width: 1200, transform: `scale(${k})` }}><AtelierDashboard theme={theme} /></div> : null}
    </div>
  )
}

// Atelier: drawn at desktop width and scaled down in the tile; the pop-up shows it at full width (its phone layout on a phone)
function AtelierTile({ t }: { t: T }) {
  return <SimpleCommerceTile t={t} name="Atelier" cat={t.cats.templates} wide about={t.atelierAbout} includes={t.atelierIncludes} href={GUMROAD.atelier} w={1200} render={(theme, key, height) => (height ? (
    <AtelierFill key={key} theme={theme} />
  ) : <AtelierDashboard key={key} theme={theme} />)} usage={(dark) => `<AtelierDashboard${dark ? '\n  theme="dark"' : ''}\n  brand="Atelier"\n  products={products}\n/>`} />
}

function PocketTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  return (
    <>
      <article className={`group ${tile} bg-ink`}>
        {open ? null : <div className="absolute inset-x-0 top-0 flex justify-center"><div className="w-[112%] max-w-none shrink-0"><ZipDemo /></div></div>}
        <TileOpen t={t} dark onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark
          cat={t.cats.inputs}
          name="Notch pocket"
          about={t.pocketAbout}
          includes={t.pocketIncludes}
          usage={`<NotchPocket\n  folder="client-site"\n  files={files} // { name, size, out?, key? }\n  hover={draggingClose}\n  run={drops}\n  onDecide={(leaveOut) => …}\n/>`}
          href={GUMROAD.pocket}
          price={PRICE.pocket}
          onClose={() => setOpen(false)}
          stage={<div className="flex min-h-[420px] w-full items-start justify-center"><ZipDemo /></div>}
          options={null}
        />
      ) : null}
    </>
  )
}

function PulseTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  return (
    <>
      <article className={`group ${tile} bg-ink`}>
        {open ? null : <div className="absolute inset-0 flex items-start justify-center pt-[18%]"><ErrorsDemo /></div>}
        <TileOpen t={t} dark onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark
          cat={t.cats.notifications}
          name="Pulse pill"
          about={t.pulseAbout}
          includes={t.pulseIncludes}
          usage={`<PulsePill\n  rate={errorsPerMinute}\n  event={{ kind: 'new', count: 1, title: 'TypeError', detail: 'checkout.tsx in CartTotal' }}\n  eventKey={issue.id}\n  open={showing}\n/>`}
          href={GUMROAD.pulse}
          price={PRICE.pulse}
          onClose={() => setOpen(false)}
          stage={<div className="flex min-h-[220px] w-full items-start justify-center pt-8"><ErrorsDemo /></div>}
          options={null}
        />
      ) : null}
    </>
  )
}

function SaleTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  return (
    <>
      <article className={`group ${tile} bg-ink`}>
        {open ? null : <div className="absolute inset-0 flex items-center justify-center"><SaleDemo /></div>}
        <TileOpen t={t} dark onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark
          cat={t.cats.cards}
          name="Sale card"
          about={t.saleAbout}
          includes={t.saleIncludes}
          usage={`<SaleCard\n  business="StackD"\n  amount={sale.amount}\n  currency="EUR"\n  product="StackD Pro · Polar"\n  from="from Spain"\n  today={today.total}\n  hours={today.byHour}\n  hour={sale.hour}\n/>`}
          href={GUMROAD.sale}
          price={PRICE.sale}
          onClose={() => setOpen(false)}
          stage={<div className="flex min-h-[280px] w-full items-center justify-center"><SaleDemo /></div>}
          options={null}
        />
      ) : null}
    </>
  )
}

function StatusTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(true)
  const theme = dark ? 'dark' : 'light'
  const card = (key: string) => <StatusDemo key={key} theme={theme} />
  return (
    <>
      <article className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#EDEDEB]'}`}>
        {open ? null : <div className="absolute inset-0 flex items-center justify-center">{card('tile')}</div>}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.notifications}
          name="Rolling status card"
          about={t.statusAbout}
          includes={t.statusIncludes}
          usage={`<RollingStatus\n  title="stackd.codes"\n  source="Vercel"\n  status={deploy.step}   // BUILD, DEPLOY, LIVE…\n  state={deploy.state}   // running, success, failed${dark ? '' : '\n  theme="light"'}\n  startedAt={deploy.createdAt}\n  href={deploy.url}\n/>`}
          href={GUMROAD.status}
          price={PRICE.status}
          onClose={() => setOpen(false)}
          stage={<div className="flex min-h-[260px] w-full items-center justify-center">{card('open')}</div>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

function OrderTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [phone, setPhone] = useState(isPhone)
  const [at, setAt] = useState(2)
  const [card, w, h] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  // the tile steps on by itself (a new order after Delivered); the pop-up waits for you
  const [loop, setLoop] = useState(0)
  useEffect(() => {
    if (open) return
    const id = setInterval(() => setLoop((n) => n + 1), 2600)
    return () => clearInterval(id)
  }, [open])
  const tileAt = loop % (ORDER_STEPS.length + 1) // one beat more to rest on Delivered
  const f = w && w < 520 ? ORDER_SIZE.mobile : ORDER_SIZE.desktop
  const tracker = (at: number, key: string, items = true, fit?: number) => (
    <OrderTracker key={`${key}-${theme}`} number="48213" steps={ORDER_STEPS} current={at} eta="Thu 12 Dec" items={items ? ORDER_ITEMS : undefined} carrier="DHL" tracking="JJD000390007" theme={theme} height={fit} />
  )
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#EDEDEB]'}`} style={{ fontFamily: DENSITY_FONT }}>
        {open || !w ? null : (
          <div className="absolute inset-0">
            {/* a new key after Delivered: the next order draws its line from the start */}
            {/* in a narrow tile, no pictures: the line runs down and would otherwise be shrunk too small to read */}
            {tracker(Math.min(tileAt, ORDER_STEPS.length - 1), `tile-${f.w}-${Math.floor(loop / (ORDER_STEPS.length + 1))}`, false, h)}
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.commerce}
          name="Order tracker"
          about={t.orderAbout}
          includes={t.orderIncludes}
          usage={`<OrderTracker\n  number={order.number}\n  steps={order.steps}\n  current={order.step}${dark ? '\n  theme="dark"' : ''}\n  items={order.items}\n  carrier="DHL"\n  tracking={order.tracking}\n/>`}
          href={GUMROAD.order}
          price={PRICE.order}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full" style={{ fontFamily: DENSITY_FONT }}>
              {phone ? (
                <ScaleToWidth w={ORDER_SIZE.mobile.w} maxH={640}>{tracker(at, 'm')}</ScaleToWidth>
              ) : (
                <ScaleToWidth w={ORDER_SIZE.desktop.w}>{tracker(at, 'd')}</ScaleToWidth>
              )}
            </div>
          }
          options={
            <>
              <Choice label={t.orderStatus}>
                {ORDER_STEPS.map((s, i) => (
                  <Pick key={s.label} on={at === i} label={s.label} onClick={() => setAt(i)}><span className="px-1">{s.label}</span></Pick>
                ))}
              </Choice>
              <Choice label={t.layout}>
                <Pick on={!phone} label={t.desktop} onClick={() => setPhone(false)}><span className="px-1">{t.desktop}</span></Pick>
                <Pick on={phone} label={t.mobile} onClick={() => setPhone(true)}><span className="px-1">{t.mobile}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Editorial hero: the desktop layout, live and scaled to the tile (it scrolls inside, so the mosaic slides);
// the phone layout in a narrow tile; the pop-up has both and the theme
const HERO_SIZE = { desktop: { w: 1100, h: 700 }, mobile: { w: 390, h: 600 } }
function HeroEdTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [phone, setPhone] = useState(isPhone)
  const [card, w, h] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  const f = w && w < 520 ? HERO_SIZE.mobile : HERO_SIZE.desktop
  const k = w ? w / f.w : 1
  const hero = (height: number, key: string) => (
    <EditorialHero key={`${key}-${theme}`} word="ATELIER" products={DENSITY_PRODUCTS} tagline={'Clothes made slowly\nin small runs'} collection="Autumn winter 26" note="Twelve pieces" theme={theme} height={height} />
  )
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-[#0B0A09]' : 'bg-[#EFEFEE]'}`} style={{ fontFamily: DENSITY_FONT }}>
        {open || !w ? null : (
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: f.w, transform: `scale(${k})` }}>
            {hero(Math.round(h / k), `tile-${f.w}`)}
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.commerce}
          name="Editorial hero"
          about={t.edheroAbout}
          includes={t.edheroIncludes}
          usage={`<EditorialHero\n  word="ATELIER"\n  products={products}${dark ? '\n  theme="dark"' : ''}\n  tagline={'Clothes made slowly\\nin small runs'}\n  collection="Autumn winter 26"\n/>`}
          href={GUMROAD.edhero}
          price={PRICE.edhero}
          onClose={() => setOpen(false)}
          stage={
            <div className="w-full" style={{ fontFamily: DENSITY_FONT }}>
              {phone ? (
                <ScaleToWidth w={HERO_SIZE.mobile.w} h={HERO_SIZE.mobile.h} maxH={640}>{hero(HERO_SIZE.mobile.h, 'm')}</ScaleToWidth>
              ) : (
                <ScaleToWidth w={HERO_SIZE.desktop.w} h={HERO_SIZE.desktop.h}>{hero(HERO_SIZE.desktop.h, 'd')}</ScaleToWidth>
              )}
            </div>
          }
          options={
            <>
              <Choice label={t.layout}>
                <Pick on={!phone} label={t.desktop} onClick={() => setPhone(false)}><span className="px-1">{t.desktop}</span></Pick>
                <Pick on={phone} label={t.mobile} onClick={() => setPhone(true)}><span className="px-1">{t.mobile}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Bag drop: the desktop layout, live and scaled to the tile; the pop-up has the phone layout, the theme and the accent
const BAGDROP_SIZE = { desktop: { w: 760, h: 470 }, mobile: { w: 390, h: 880 } }
function BagDropTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [phone, setPhone] = useState(isPhone)
  const [card, w, h] = useSize<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#EDEDEB]'}`}>
        {open || !w ? null : (
          <div className="absolute inset-0">
            <BagDrop key={theme} width={w} height={h} theme={theme} />
          </div>
        )}
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.commerce}
          name="Bag drop"
          about={t.bagdropAbout}
          includes={t.bagdropIncludes}
          usage={`<BagDrop\n  products={products}${dark ? '\n  theme="dark"' : ''}\n  onCheckout={async (lines) => (await pay(lines)).orderId}\n/>`}
          href={GUMROAD.bagdrop}
          price={PRICE.bagdrop}
          onClose={() => setOpen(false)}
          stage={
            phone ? (
              <ScaleToWidth w={BAGDROP_SIZE.mobile.w} maxH={640}><BagDrop key={`m-${theme}`} width={BAGDROP_SIZE.mobile.w} theme={theme} /></ScaleToWidth>
            ) : (
              <ScaleToWidth w={BAGDROP_SIZE.desktop.w}><BagDrop key={`d-${theme}`} width={BAGDROP_SIZE.desktop.w} theme={theme} /></ScaleToWidth>
            )
          }
          options={
            <>
              <Choice label={t.layout}>
                <Pick on={!phone} label={t.desktop} onClick={() => setPhone(false)}><span className="px-1">{t.desktop}</span></Pick>
                <Pick on={phone} label={t.mobile} onClick={() => setPhone(true)}><span className="px-1">{t.mobile}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Pixel promo: the badge at the tile's width; a click on it builds it again, so the tile has an Open pill
const PROMO_VALUES = ['-30%', '-50%', '+12', '€9.99']
function PromoTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [text, setText] = useState(PROMO_VALUES[0])
  const theme = dark ? 'dark' : 'light'
  return (
    <>
      <article className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#E6E5E2]'}`}>
        <div className="absolute inset-0 flex items-center justify-center px-6 pb-8 pt-4">
          {open ? null : <PixelPromo key={`${text}-${theme}`} text={text} theme={theme} />}
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute bottom-3 left-3 z-10 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`}
        >
          {t.open} +
        </button>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.text}
          name="Pixel promo"
          about={t.promoAbout}
          includes={t.promoIncludes}
          usage={`<PixelPromo text="${text}"${dark ? ' theme="dark"' : ''} />`}
          href={GUMROAD.promo}
          price={PRICE.promo}
          onClose={() => setOpen(false)}
          stage={<div className="flex w-full justify-center px-2"><PixelPromo key={`${text}-${theme}`} text={text} theme={theme} /></div>}
          options={
            <>
              <Choice label={t.promoValue}>
                {PROMO_VALUES.map((v) => (
                  <Pick key={v} on={text === v} label={v} onClick={() => setText(v)}><span className="px-1">{v}</span></Pick>
                ))}
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Dotted globe: the StackD colours for the pulses and arcs
const GLOBE_ACCENTS = [
  { id: 'ochre', label: 'Ochre', color: '#BE9344' },
  { id: 'wine', label: 'Wine', color: '#901919' },
  { id: 'olive', label: 'Olive', color: '#6C8544' },
  { id: 'lilac', label: 'Lilac', color: '#9B85F0' },
] as const
const NO_ARCS: typeof GLOBE_ARCS = [] // one empty list, so the globe isn't rebuilt on every render

/** Dotted globe: drawn at the tile's own size (a canvas, no scaling). It drags, so the tile has an Open pill. */
function GlobeTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [accent, setAccent] = useState<(typeof GLOBE_ACCENTS)[number]['id']>('ochre')
  const [arcs, setArcs] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const theme = dark ? 'dark' : 'light'
  const color = GLOBE_ACCENTS.find((x) => x.id === accent)!.color
  const arcList = arcs ? GLOBE_ARCS : NO_ARCS

  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-paper'}`}>
        {open || w < 100 ? null : <DottedGlobe key={`${theme}-${w}`} theme={theme} accent={color} arcs={arcList} size={w} className="absolute inset-0" />}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute bottom-3 left-3 z-10 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`}
        >
          {t.open} +
        </button>
      </article>

      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.widgets}
          name="Dotted globe"
          about={t.globeAbout}
          includes={t.globeIncludes}
          usage={`<DottedGlobe${dark ? ' theme="dark"' : ''} accent="${color}"\n  places={[{ lat: 52.37, lon: 4.9, label: 'Amsterdam', users: 1204 }, …]}\n  arcs={${arcs ? "[{ from: [52.37, 4.9], to: [40.71, -74] }, …]" : '[]'}}\n/>`}
          href={GUMROAD.globe}
          price={PRICE.globe}
          onClose={() => setOpen(false)}
          stage={<Fit size={460}><DottedGlobe key={theme} theme={theme} accent={color} arcs={arcList} size={460} /></Fit>}
          options={
            <>
              <Choice label={t.globeAccent}>
                {GLOBE_ACCENTS.map((x) => (
                  <Pick key={x.id} on={accent === x.id} label={x.label} onClick={() => setAccent(x.id)}><span className="px-1">{x.label}</span></Pick>
                ))}
              </Choice>
              <Choice label={t.globeArcs}>
                <Pick on={arcs} label={t.globeOn} onClick={() => setArcs(true)}><span className="px-1">{t.globeOn}</span></Pick>
                <Pick on={!arcs} label={t.globeOff} onClick={() => setArcs(false)}><span className="px-1">{t.globeOff}</span></Pick>
              </Choice>
              <Choice label={t.theme}>
                <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
                <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
              </Choice>
            </>
          }
        />
      ) : null}
    </>
  )
}

// Bot chat and Jelly folder: drawn at a fixed size and scaled to the tile, used right there; the Open pill opens the pop-up
function useWidth<E extends HTMLElement>() {
  const ref = useRef<E>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

// width and height, for the tiles that aren't always square (see SIZE)
function useSize<E extends HTMLElement>() {
  const ref = useRef<E>(null)
  const [size, setSize] = useState({ w: 320, h: 320 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size.w, size.h] as const
}

function TileOpen({ t, dark, onOpen }: { t: T; dark: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`absolute bottom-3 right-3 z-10 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`}
    >
      {t.open} +
    </button>
  )
}

// Live dashboard: drawn at desktop size and scaled down, so it keeps its desktop layout in the tile and the pop-up
const DASH_W = 1280, DASH_H = 800 // the pop-up: desktop layout
const DASH_SQ = 960 // a square, where it lays itself out with the sidebar folded
const DASH_WIDE = { w: 1280, h: 628 } // the tile: two columns wide, the desktop layout
// the two dashboard templates share the tile and the pop-up
const DASHES = {
  hexdash: { C: HexDashboard, name: 'Hex dashboard', img: 'hexdash', usage: (dark: boolean) => `<HexDashboard${dark ? ' theme="dark"' : ''} name="Ada" />` },
}
type DashKind = keyof typeof DASHES
function DashFit({ theme, kind = 'hexdash' }: { theme: 'light' | 'dark'; kind?: DashKind }) {
  const LiveDashboard = DASHES[kind].C
  // Wide stage: the desktop layout, scaled to the stage's width and filling its height.
  // Narrow stage (a phone): the dashboard's own phone layout at real size, one column as tall as its content
  // (scaling the desktop one down made a tiny dashboard with an endless empty bottom).
  const el = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, k: 0, h: DASH_H })
  useEffect(() => {
    const d = el.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width, k = Math.min(1, w / DASH_W)
      setBox({ w, k, h: Math.max(560, Math.round(e.contentRect.height / k)) })
    })
    ro.observe(d)
    return () => ro.disconnect()
  }, [])
  const narrow = box.w > 0 && box.w < 720
  return (
    <div ref={el} className={`w-full ${narrow ? 'pt-12' : 'h-full min-h-[360px] overflow-hidden'}`}>
      {narrow ? (
        <LiveDashboard key={`${theme}-narrow`} theme={theme} />
      ) : box.k ? (
        <div className="origin-top-left" style={{ width: DASH_W, height: box.h, transform: `scale(${box.k})` }}>
          <LiveDashboard key={`${theme}-${box.h}`} theme={theme} height={box.h} />
        </div>
      ) : null}
    </div>
  )
}

function DashTile({ t, kind = 'hexdash' }: { t: T; kind?: DashKind }) {
  const { C: LiveDashboard, name, img, usage } = DASHES[kind]
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  // a whole live dashboard in a small tile was the heaviest thing on the page: it's a picture until you point at it
  const [live, setLive] = useState(false)
  // the live one fades in over the picture once it has drawn itself (no flash of a half-drawn dashboard), and
  // fades out before it goes
  const [shown, setShown] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const enter = () => { clearTimeout(timer.current); setLive(true); timer.current = setTimeout(() => setShown(true), 250) }
  const leave = () => { clearTimeout(timer.current); setShown(false); timer.current = setTimeout(() => setLive(false), 320) }
  useEffect(() => () => clearTimeout(timer.current), [])
  const [card, w, h] = useSize<HTMLElement>()
  // two columns wide on a big screen (the desktop layout); a square on a phone (the folded layout)
  const wide = w > h * 1.3
  const frame = wide ? DASH_WIDE : { w: DASH_SQ, h: DASH_SQ }
  const theme = dark ? 'dark' : 'light'
  const k = (w - 20) / frame.w
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#E9E8E5]'}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') enter() }} onPointerLeave={leave}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`${t.open} ${name}`} className="absolute inset-0 z-[5] cursor-pointer" />
        {/* the picture and the live dashboard sit in the same place at the same scale (top-left, k), so pointing
            at the tile swaps one for the other without anything moving */}
        <div className="pointer-events-none absolute inset-[10px] overflow-hidden rounded-[12px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/${img}/${theme}${wide ? '-wide' : ''}.webp`} alt="" width={frame.w} height={frame.h} className="absolute left-0 top-0 block h-auto w-full" />
          {live && !open ? (
            <div className="absolute left-0 top-0 origin-top-left transition-opacity duration-300 ease-out" style={{ width: frame.w, height: frame.h, transform: `scale(${k})`, opacity: shown ? 1 : 0 }}>
              <LiveDashboard key={`${theme}-${frame.w}`} theme={theme} height={frame.h} />
            </div>
          ) : null}
        </div>
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.templates}
          name={name}
          wide
          about={t.hexdashAbout}
          includes={t.hexdashIncludes}
          usage={usage(dark)}
          href={GUMROAD[kind]}
          price={PRICE[kind]}
          onClose={() => setOpen(false)}
          stage={<DashFit theme={theme} kind={kind} />}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// A sound: only its Bot in the grid (press it to hear it); Open shows the player
function SoundTile({ t, sound }: { t: T; sound: SoundName }) {
  const [open, setOpen] = useOpen()
  const [card, w] = useWidth<HTMLElement>()
  const info = SOUND_INFO[sound]
  const free = FREE_SOUNDS.includes(sound)
  return (
    <>
      <article ref={card} className={`group ${tile} bg-paper`}>
        <div className="absolute inset-0 grid place-items-center">
          {w ? <SoundOrb sound={sound} size={Math.round(w * 0.42)} /> : null}
        </div>
        <p className="pointer-events-none absolute left-4 top-3.5 flex items-center gap-2 text-[13px] font-medium text-ink">
          {info.label}
          <span className="font-mono text-[10px] uppercase text-fg-dim">{free ? t.soundFree : t.soundPack}</span>
        </p>
        <TileOpen t={t} dark={false} onOpen={() => setOpen(true)} />
      </article>
      {open ? <SoundDetail t={t} sound={sound} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

/** A sound's details: the player, the code, and where to get it */
function SoundDetail({ t, sound, onClose }: { t: T; sound: SoundName; onClose: () => void }) {
  const [dark, setDark] = useState(false)
  const info = SOUND_INFO[sound]
  const free = FREE_SOUNDS.includes(sound)
  const notes = PLAYS_NOTES.includes(sound)
  const id = `snd-${sound}` as SndId
  return (
    <Detail
      t={t}
      dark={dark}
      cat={t.cats.sounds}
      name={`${info.label} sound`}
      about={`${info.about}. ${notes ? `${t.soundNotes} ` : ''}${free ? t.soundInFree : t.soundInPack} ${t.soundAbout}`}
      includes={free ? t.soundIncludesFree : notes ? [...t.soundIncludes, t.soundNotesInclude] : t.soundIncludes}
      usage={`import { sounds } from './sounds'\n\nsounds.setEnabled(true) // from your sound switch\nsounds.play('${sound}'${notes ? `, { note: 'A3', duration: 0.4 }` : ''})`}
      href={GUMROAD[id]}
      price={PRICE[id]}
      onClose={onClose}
      stage={<div className="w-full max-w-[440px]"><SoundPlayer sound={sound} name={info.label} about={info.about} badge={free ? t.soundFree : t.soundPack} theme={dark ? 'dark' : 'light'} width="100%" /></div>}
      options={
        <Choice label={t.theme}>
          <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
          <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
        </Choice>
      }
    />
  )
}

/**
 * The sounds, as a gallery page (8 dec 2026): white, the sounds scattered at set places with their captions beside
 * them in small mono capitals and a numbered index. Press a sound to hear it; Expand + opens its details. On a phone, two staggered columns, captions under.
 */
// Where each sound sits across the free width (0–1), one per step down the page. Neighbours are always far apart
// sideways, so nothing overlaps; the outer ones have their caption outside, the middle ones under the picture.
const SOUND_X = [0.05, 0.62, 0.3, 0.94, 0.12, 0.74, 0.44, 0.02, 0.86, 0.36, 0.68, 0.08, 0.52, 0.96, 0.24]
// /sounds: every StackD sound in the gallery (printed-page look, scattered, Expand for each)
export function SoundsPage() {
  const { lang, setLang } = useLanguage()
  const t = COPY[lang]
  const es = lang === 'es'
  const n = ITEMS.filter((i) => i.cat === 'sounds').length
  return (
    <div className="min-h-screen bg-card text-[13px] leading-[1.45] tracking-[-0.005em] text-ink">
      <SiteHeader
        here="sounds"
        extra={
          <span className="flex gap-2 font-mono text-[10px]">
            {(['en', 'es'] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`uppercase underline-offset-4 transition-colors hover:text-ink ${lang === l ? 'text-ink underline' : 'text-fg-ghost'}`}>{l}</button>
            ))}
          </span>
        }
      />
      <main id="contenido">
        <BotBand
          lang={lang}
          title={es ? 'Sonidos' : 'Sounds'}
          intro={es
              ? `${n} sonidos de interfaz hechos en el navegador con Web Audio: sin archivos que cargar ni licencias. ${BAND.length} de ellos son una banda: Bots que tocan música. Cada uno con su código y un WAV. Pulsa uno para oírlo.`
              : `${n} UI sounds made in the browser with Web Audio: no files to load, no licences. ${BAND.length} of them are a band: Bots that play music. Each one comes as code and a WAV. Press one to hear it.`}
        />
        <div className="h-3 sm:h-4" />
        <SoundGallery t={t} lang={lang} />
      </main>
    </div>
  )
}

function SoundGallery({ t, lang }: { t: T; lang: 'en' | 'es' }) {
  const names = ITEMS.filter((i) => i.cat === 'sounds').map((i) => i.id.replace(/^snd-/, '') as SoundName)
  const [box, w] = useWidth<HTMLDivElement>()
  const [open, setOpen] = useState<SoundName | null>(null)
  const es = lang === 'es'
  const phone = w > 0 && w < 640
  const S = phone ? Math.round(Math.min(150, ((w - 36) / 2) * 0.82)) : Math.round(Math.max(100, Math.min(150, w * 0.1)))
  const CAP = 128 // a caption's width
  const step = phone ? (S + 96) / 2 : S * 0.95 // down the page, from one sound to the next
  const freeCount = names.filter((n) => FREE_SOUNDS.includes(n)).length
  const cap = 'font-mono text-[10px] uppercase leading-[1.35] tracking-[0.02em]'

  const piece = (name: SoundName, i: number, side: 'l' | 'r' | 'b') => {
    const info = SOUND_INFO[name]
    const free = FREE_SOUNDS.includes(name)
    const caption = (
      <div className={`flex flex-col gap-1 ${cap} ${side === 'l' ? 'items-start' : ''}`} style={{ width: side === 'b' ? S : CAP }}>
        <span className="text-fg-dim">({String(i + 1).padStart(2, '0')})</span>
        <span className="text-[11px] text-ink">{info.label}</span>
        {side !== 'b' ? <span className="normal-case text-fg-dim">{info.about}</span> : null}
        <span className="mt-1 flex gap-3">
          <span className="text-fg-dim">{free ? (es ? 'Gratis' : 'Free') : 'Pro'}</span>
          <button type="button" onClick={() => setOpen(name)} className="text-ink underline-offset-4 hover:underline">{es ? 'Abrir' : 'Expand'} +</button>
        </span>
      </div>
    )
    const art = (
      <div className="grid shrink-0 place-items-center bg-card" style={{ width: S, height: S }}>
        <SoundOrb sound={name} size={Math.round(S * 0.62)} />
      </div>
    )
    return side === 'b' ? <div className="flex flex-col gap-2">{art}{caption}</div>
      : <div className={`flex items-start gap-3 ${side === 'l' ? 'flex-row' : 'flex-row-reverse'}`}>{caption}{art}</div>
  }

  // where each one goes: wide, scattered across; a phone, two staggered columns with the captions under
  const spots = names.map((_, i) => {
    if (phone) return { x: i % 2 ? w - S - 12 - (i % 4 === 1 ? 0 : 10) : 12 + (i % 4 === 2 ? 14 : 0), y: 24 + i * step, side: 'b' as const }
    const fx = SOUND_X[i % SOUND_X.length]
    const side: 'l' | 'r' | 'b' = fx < 0.25 ? 'l' : fx > 0.75 ? 'r' : 'b'
    const left = 24 + CAP + 12 + fx * (w - 2 * (24 + CAP + 12) - S)
    return { x: side === 'l' ? left - CAP - 12 : left, y: 48 + i * step, side }
  })
  const height = w ? Math.max(...spots.map((p) => p.y)) + S + (phone ? 110 : 80) : 600

  return (
    <section className="mx-3 mb-10 bg-paper sm:mx-4">
      {/* the corners, like a printed page */}
      <div className={`grid grid-cols-2 gap-3 px-4 py-3 sm:grid-cols-3 ${cap}`}>
        <span>StackD sounds · {es ? 'Nº' : 'No.'} {names.length}</span>
        <span className="hidden text-center sm:block">Web Audio + WAV · {es ? 'un archivo cada uno' : 'one file each'}</span>
        <span className="text-right">{es ? 'Galería' : 'Gallery'} ({names.length})</span>
      </div>
      <div ref={box} className="relative" style={{ height }}>
        {w ? spots.map((p, i) => (
          <div key={names[i]} className="absolute" style={{ left: p.x, top: p.y }}>{piece(names[i], i, p.side)}</div>
        )) : null}
      </div>
      <div className={`flex justify-between gap-3 px-4 py-3 ${cap}`}>
        <span>{freeCount} {es ? 'gratis' : 'free'} · {names.length - freeCount} Pro</span>
        <span>{es ? 'Pulsa uno para oírlo' : 'Press one to hear it'}</span>
      </div>
      {open ? <SoundDetail t={t} sound={open} onClose={() => setOpen(null)} /> : null}
    </section>
  )
}

const CHAT_SIZE = 400
function ChatTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [card, w] = useWidth<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#F2F2F0]'}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="shrink-0" style={{ transform: `scale(${(w - 24) / CHAT_SIZE})` }}>
            {open ? null : <BotChat key={theme} theme={theme} width={CHAT_SIZE} height={CHAT_SIZE} />}
          </div>
        </div>
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.ai}
          name="Bot chat"
          about={t.chatAbout}
          includes={t.chatIncludes}
          usage={`<BotChat${dark ? ' theme="dark"' : ''}\n  name="Bot"\n  onSend={async (text, history) => ({ text: await ask(text), mood: 0.6 })}\n/>`}
          href={GUMROAD.chat}
          price={PRICE.chat}
          onClose={() => setOpen(false)}
          stage={<Fit size={CHAT_SIZE}><BotChat key={theme} theme={theme} width={CHAT_SIZE} height={460} /></Fit>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

const FOLDER_SIZE = 340
function FolderTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [dark, setDark] = useState(false)
  const [card, w] = useWidth<HTMLElement>()
  const theme = dark ? 'dark' : 'light'
  return (
    <>
      <article ref={card} className={`group ${tile} ${dark ? 'bg-ink' : 'bg-[#F2F2F0]'}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="shrink-0" style={{ transform: `scale(${(w - 24) / FOLDER_SIZE})` }}>
            {open ? null : <JellyFolder key={theme} theme={theme} name="Brand kit" width={FOLDER_SIZE} />}
          </div>
        </div>
        <TileOpen t={t} dark={dark} onOpen={() => setOpen(true)} />
      </article>
      {open ? (
        <Detail
          t={t}
          dark={dark}
          cat={t.cats.widgets}
          name="Jelly folder"
          about={t.folderAbout}
          includes={t.folderIncludes}
          usage={`<JellyFolder${dark ? ' theme="dark"' : ''}\n  name="Brand kit"\n  items={files}\n  onAdd={(added) => upload(added)}\n/>`}
          href={GUMROAD.folder}
          price={PRICE.folder}
          onClose={() => setOpen(false)}
          stage={<Fit size={FOLDER_SIZE}><JellyFolder key={theme} theme={theme} name="Brand kit" width={FOLDER_SIZE} /></Fit>}
          options={
            <Choice label={t.theme}>
              <Pick on={!dark} label={t.light} onClick={() => setDark(false)}><span className="px-1">{t.light}</span></Pick>
              <Pick on={dark} label={t.darkT} onClick={() => setDark(true)}><span className="px-1">{t.darkT}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}

// Record flow: architecture photos from Unsplash (free to use), with their photographers
const RECORD_PICS: FlowPicture[] = [
  { src: '/views/1.jpg', title: 'Grey terraces', credit: 'Fabian Bächli' },
  { src: '/views/2.jpg', title: 'White blocks', credit: 'Joel Filipe' },
  { src: '/views/3.jpg', title: 'Swirl', credit: 'Joakim Nådell' },
  { src: '/views/4.jpg', title: 'Lattice', credit: 'Jimmy Liu' },
  { src: '/views/5.jpg', title: 'Copper fold', credit: 'Ricardo Gomez Angel' },
  { src: '/views/6.jpg', title: 'Wave hall', credit: 'Iltun Huseynli' },
  { src: '/views/7.jpg', title: 'Rust tower', credit: 'Simone Hutsch' },
  { src: '/views/8.jpg', title: 'Red balconies', credit: 'Ricardo Gomez Angel' },
]

/** Record flow: the tray fills the tile at its real size. Its cards are buttons and it drags, so the tile has an Open pill. */
// fills the whole details stage, edge to edge, and hands its size to the child
function FillStage({ children }: { children: (w: number, h: number) => React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const d = el.current
    if (!d) return
    const ro = new ResizeObserver(([e]) => setBox({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(d)
    return () => ro.disconnect()
  }, [])
  return <div ref={el} className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-[18px]">{box.w > 100 && box.h > 100 ? children(box.w, box.h) : null}</div>
}

function RecordsTile({ t }: { t: T }) {
  const [open, setOpen] = useOpen()
  const [vert, setVert] = useState(false)
  const card = useRef<HTMLElement>(null)
  const [w, setW] = useState(0)
  const [h, setH] = useState(320) // wide: see SIZE
  useEffect(() => {
    const el = card.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => { setW(Math.round(e.contentRect.width)); setH(Math.round(e.contentRect.height)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const dir = vert ? 'vertical' : 'horizontal'
  // a phone: the tile is taller than wide, so the whole row is sized to its width and fits inside
  const tall = h > w

  return (
    <>
      <article ref={card} className={`group ${tile} bg-[#0B0A09]`}>
        {/* zoomed in: a wider tray than the tile, so the cards fill the square and the side cards run off the edges */}
        {open || w < 100 ? null : <div className="absolute inset-0 flex items-center justify-center overflow-hidden"><RecordFlow key={`${dir}-${w}-${h}`} images={RECORD_PICS} direction={dir} width={vert ? Math.min(w, h) : tall ? w : Math.round(Math.max(w * 1.08, h * 1.5))} height={vert ? Math.round(h * 1.3) : h} share={tall && !vert ? 0.52 : undefined} className="shrink-0 !rounded-none" /></div>}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute bottom-3 right-3 z-10 bg-paper px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] text-ink transition-opacity hover:opacity-80"
        >
          {t.open} +
        </button>
      </article>

      {open ? (
        <Detail
          t={t}
          dark
          cat={t.cats.media}
          name="Record flow"
          about={t.flowpicsAbout}
          includes={t.flowpicsIncludes}
          usage={`<RecordFlow${vert ? ' direction="vertical"' : ''}\n  images={[{ src: '/photos/1.jpg', title: 'Swirl', credit: 'Joakim Nådell' }]}\n  onChange={(picture) => setNowShowing(picture)}\n/>`}
          href={GUMROAD.records}
          price={PRICE.records}
          onClose={() => setOpen(false)}
          stage={<FillStage>{(sw, sh) => <RecordFlow key={`${dir}-${sw}-${sh}`} images={RECORD_PICS} direction={dir} width={vert ? sw : Math.round(sw * 1.5)} height={sh} className="shrink-0 !rounded-none" />}</FillStage>}
          options={
            <Choice label={t.directionLabel}>
              <Pick on={!vert} label={t.horizontalL} onClick={() => setVert(false)}><span className="px-1">{t.horizontalL}</span></Pick>
              <Pick on={vert} label={t.verticalL} onClick={() => setVert(true)}><span className="px-1">{t.verticalL}</span></Pick>
            </Choice>
          }
        />
      ) : null}
    </>
  )
}


// ─── The new home (preview at /new, 12 dec 2026): an Aerys-like black hero, the info in columns, then the
// components the 6TM way (black, hairlines, big grotesk, square cards with name + price under). The cards are the
// same live tiles as the grid above, so they move. On a phone each card is a row: text left, tile right.
const GROTESK = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF = '"Iowan Old Style", "Times New Roman", Georgia, serif'
// The mini apps (they come with an app for the Mac): what people see first
const MINI: Id[] = ['bot', 'fury', 'radial', 'timer', 'status', 'sale', 'pulse', 'pocket', 'contrail', 'snow']
const MAC_SLUG: Partial<Record<Id, string>> = { fury: 'bot', timer: 'finish', status: 'ship', pulse: 'errors', pocket: 'zip' }

function NewCard({ id, t, row }: { id: Id; t: T; row?: boolean }) {
  const small = SMALL.has(id)
  const pro = !!PRICE[id]
  return (
    <li className={`border-white/15 ${row ? 'w-[78vw] shrink-0 border-r sm:w-[24vw]' : 'border-b sm:border-r'} p-3.5 pb-5`}>
      <div className={row ? '' : 'grid grid-cols-[36%_minmax(0,1fr)] gap-3 sm:block'}>
        <div className={`overflow-hidden bg-[#161615] ${row ? 'aspect-square' : 'order-2 aspect-[3/4] sm:order-none sm:aspect-square'}`}>
          <Near>{small ? <ScaleBox>{renderTile(id, t)}</ScaleBox> : renderTile(id, t)}</Near>
        </div>
        <div>
        <a href={`/components/${REGISTRY_NAME[id]}`} className={`block text-[12px] ${row ? 'pt-3' : 'pt-0.5 sm:pt-3'}`}>
          <span className="block">{FIND[id][0]}</span>
          <span className={pro ? 'text-white/60' : 'text-[#C6F432]'}>{pro ? 'StackD Pro' : 'Free'}</span>
        </a>
        {MINI.includes(id) ? <a href={`/mac/${MAC_SLUG[id] ?? id}`} className="block pt-0.5 text-[12px] text-white/60 underline-offset-2 hover:text-white hover:underline sm:pt-0">+ Mac app →</a> : null}
        </div>
      </div>
    </li>
  )
}

// The sounds on the home page: a row you scroll sideways. Tap an orb to hear it; the name opens its page.
const HOME_SOUNDS: SoundName[] = ['rainbow', 'pluck', 'boop', 'choir', 'growl', 'blob', 'glass', 'yay']
function SoundRow({ lang }: { lang: 'en' | 'es' }) {
  const names = ITEMS.filter((i) => i.cat === 'sounds').map((i) => i.id.replace(/^snd-/, '') as SoundName)
  const es = lang === 'es'
  const free = names.filter((n) => FREE_SOUNDS.includes(n)).length
  const big = 'px-3.5 text-[clamp(36px,4.6vw,68px)] font-normal leading-[1.04] tracking-[-0.025em]'
  return (
    <section id="sounds" className="scroll-mt-4">
      <div className="flex flex-col gap-2 border-b border-white/15 pb-7 pt-24 sm:flex-row sm:items-end sm:justify-between">
        <h2 className={big}><a href="/sounds" className="underline-offset-[6px] hover:underline">{es ? 'Sonidos' : 'Sounds'}</a></h2>
        <p className="flex flex-wrap gap-x-4 px-3.5 text-[10px] font-medium uppercase tracking-[0.02em] text-white/60">
          <span>{es ? `${names.length} sonidos de interfaz · ${free} gratis · toca uno para oírlo` : `${names.length} UI sounds · ${free} free · tap one to hear it`}</span>
          <a href="/sounds" className="text-white underline underline-offset-2">{es ? 'Oírlos tocar juntos →' : 'Hear them play together →'}</a>
          <a href="/sounds" className="text-white underline underline-offset-2">{es ? 'Ver todos los sonidos →' : 'See all sounds →'}</a>
        </p>
      </div>
      <ul className="flex snap-x overflow-x-auto border-b border-white/15 [scrollbar-width:none]">
        {HOME_SOUNDS.map((n) => {
          const pro = !FREE_SOUNDS.includes(n)
          return (
            <li key={n} className="w-[62vw] shrink-0 snap-start border-r border-white/15 p-3.5 pb-5 sm:w-[17vw]">
              <div className="grid aspect-square place-items-center bg-[#161615]">
                <SoundOrb sound={n} size={120} />
              </div>
              <a href={`/components/sound-${n}`} className="block pt-3 text-[12px]">
                <span className="block">{SOUND_INFO[n].label}</span>
                <span className={pro ? 'text-white/60' : 'text-[#C6F432]'}>{pro ? 'StackD Pro' : 'Free'}</span>
              </a>
            </li>
          )
        })}
        <li className="w-[62vw] shrink-0 snap-start p-3.5 pb-5 sm:w-[17vw]">
          <a href="/sounds" className="grid aspect-square place-items-center border border-white/15 text-[12px] transition-colors hover:bg-white hover:text-[#0B0B0A]">
            {es ? `Los ${names.length} sonidos →` : `All ${names.length} sounds →`}
          </a>
        </li>
      </ul>
    </section>
  )
}

// The Mac apps on the home page: one row you scroll sideways (a grid of nine was a long way down), arrows on a computer
function MacRow({ t }: { t: T }) {
  const row = useRef<HTMLUListElement>(null)
  const [ends, setEnds] = useState<[boolean, boolean]>([true, false])
  const check = () => { const el = row.current; if (el) setEnds([el.scrollLeft < 8, el.scrollLeft + el.clientWidth > el.scrollWidth - 8]) }
  useEffect(() => { check(); addEventListener('resize', check); return () => removeEventListener('resize', check) }, [])
  const go = (d: number) => { const el = row.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' }) }
  const arrow = 'grid h-9 w-9 place-items-center border border-white/25 text-[15px] transition-opacity hover:bg-white hover:text-[#0B0B0A] disabled:pointer-events-none disabled:opacity-25'
  return (
    <div className="relative border-y border-white/15">
      <ul ref={row} onScroll={check} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {MAC_APPS.map((a) => <MacAppCard key={a.slug} slug={a.slug} name={a.name} line={a.line} icon={a.icon} t={t} row free={a.free} />)}
      </ul>
      <div className="pointer-events-none absolute right-3.5 top-[-52px] hidden gap-1.5 sm:flex">
        <button type="button" aria-label="Previous apps" onClick={() => go(-1)} disabled={ends[0]} className={`pointer-events-auto ${arrow}`}>←</button>
        <button type="button" aria-label="Next apps" onClick={() => go(1)} disabled={ends[1]} className={`pointer-events-auto ${arrow}`}>→</button>
      </div>
    </div>
  )
}

function MacAppCard({ slug, name, line, icon, t, row, free }: { slug: string; name: string; line: string; icon: string; t: T; row?: boolean; free?: boolean }) {
  return (
    <li className={row ? 'w-[86vw] shrink-0 snap-start border-r border-white/15 p-3.5 pb-6 last:border-r-0 sm:w-[46vw] lg:w-[38vw]' : 'border-b border-white/15 p-3.5 pb-6 last:border-b-0 sm:border-r sm:[&:nth-child(2n)]:border-r-0 sm:[&:nth-last-child(-n+2)]:border-b-0'}>
      <a href={`/mac/${slug}`} className="group block">
        {slug === 'plates' ? <div className="pointer-events-none"><MacPlatesDesktop quiet /></div> : slug === 'cast' ? <div className="pointer-events-none"><MacCastDesktop quiet /></div> : slug === 'dock' ? <div className="pointer-events-none"><MacDockDesktop /></div> : slug === 'tokens' ? <div className="pointer-events-none"><MacTokensDesktop /></div> : slug === 'garden' ? <div className="pointer-events-none"><MacGardenDesktop /></div> : slug === 'bunny' ? <div className="pointer-events-none"><MacBunnyDesktop /></div> : slug === 'darkroom' ? <div className="pointer-events-none"><MacDarkroomDesktop /></div> : slug === 'bot' || slug === 'radial' || slug === 'finish' || slug === 'ship' || slug === 'sale' || slug === 'errors' || slug === 'zip' ? <div className="pointer-events-none">{slug === 'bot' ? <MacBotDesktop /> : slug === 'radial' ? <MacRadialDesktop /> : slug === 'ship' ? <MacShipDesktop /> : slug === 'sale' ? <MacSaleDesktop /> : slug === 'errors' ? <MacErrorsDesktop /> : slug === 'zip' ? <MacZipDesktop /> : <MacFinishDesktop />}</div> : (
          // the app runs over the whole Mac: its live tile fills a Mac screen, under a menu bar
          <div className="relative overflow-hidden rounded-[10px] border border-white/15" style={{ aspectRatio: '960 / 600' }}>
            <div className="absolute inset-x-0 top-0 z-10 flex h-[18px] items-center justify-between bg-black/40 px-2.5 text-[9px] text-white/90 backdrop-blur">
              <b className="font-semibold">Finder</b>
              <span className="flex gap-2"><span className="rounded bg-white/25 px-1">{icon.replace(/^an? /, '')}</span><span>Fri 9:41</span></span>
            </div>
            <div className="pointer-events-none absolute inset-0 bg-card text-ink"><Near>{renderTile(slug as Id, t)}</Near></div>
          </div>
        )}
        <span className="mt-3 block text-[22px] tracking-[-0.02em] underline-offset-4 group-hover:underline">{name}{free ? <span className="ml-2 align-middle text-[10px] font-medium uppercase tracking-[0.04em] text-[#0B0B0A] bg-white px-1.5 py-0.5">Free</span> : null}</span>
        <span className="mt-1 block max-w-[46ch] text-[12px] text-white/60">{line}</span>
        <span className="mt-3 block text-[12px]">See the app →</span>
      </a>
    </li>
  )
}

export function ShopNew() {
  const { lang } = useLanguage()
  const t = COPY[lang]
  const [cat, setCat] = useState<Cat | 'all'>('all')
  const all = ITEMS.filter((i) => i.cat !== 'sounds')
  // Model sheet first (Arnau, 19 dec 2026), then the ones with a Mac app, then the rest
  const FIRST: Id[] = ['sheet']
  const comps = [...FIRST.map((id) => all.find((i) => i.id === id)!).filter(Boolean), ...MINI.map((id) => all.find((i) => i.id === id)!).filter(Boolean), ...all.filter((i) => !MINI.includes(i.id) && !FIRST.includes(i.id))]
  const shown = comps.filter((i) => cat === 'all' || i.cat === cat)
  const tags = CATS.filter((c) => c !== 'sounds' && comps.some((i) => i.cat === c))
  const caps = 'text-[10px] font-medium uppercase tracking-[0.02em]'
  const big = 'px-3.5 text-[clamp(36px,4.6vw,68px)] font-normal leading-[1.04] tracking-[-0.025em]'
  const ticker = (k: number) => {
    const half = comps.filter((_, i) => i % 2 === k).map((i) => FIND[i.id][0]).join('   ·   ')
    return (
      <div className="overflow-hidden whitespace-nowrap border-b border-white/15 py-2">
        <div className="inline-block text-[30px] tracking-[-0.02em]" style={{ animation: `new-tick 90s linear infinite${k ? ' reverse' : ''}` }}>{half}   ·   {half}   ·   </div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-[#0B0B0A] text-white" style={{ fontFamily: GROTESK }}>
      <style>{'@keyframes new-tick { to { transform: translateX(-50%) } }'}</style>
      <OpenAsPage.Provider value>
      {/* the hero */}
      <section className="relative h-svh min-h-[560px]">
        <div className="absolute left-5 top-[18px] text-[22px]" style={{ fontFamily: SERIF }}>StackD<sup className="text-[.45em]">®</sup></div>
        <h1 className="absolute inset-0 grid place-items-center text-[clamp(64px,9vw,150px)] font-normal leading-none" style={{ fontFamily: SERIF }}>
          <span>StackD<sup className="text-[.45em]">®</sup></span>
        </h1>
        <nav className={`absolute bottom-[18px] left-5 flex gap-3.5 ${caps}`}>
          <a href="#components" className="underline underline-offset-2">Components</a><a href="/sounds">Sounds</a><a href="/staky">Staky <sup>new</sup></a><a href="#mac">Mac apps</a><a href="/skill">Agent skill</a><a href="/blog">Blog</a>
        </nav>
        <div className={`absolute bottom-[18px] right-5 hidden sm:block ${caps}`}>{comps.length} components · Figma + React</div>
      </section>

      {/* what it is, in columns */}
      <section className={`grid grid-cols-2 items-start gap-6 border-t border-white/10 px-5 pb-28 pt-[18px] sm:grid-cols-[1.2fr_2fr_1fr_1fr_1fr] ${caps}`}>
        <div className="col-span-2 text-[22px] normal-case tracking-normal sm:col-span-1" style={{ fontFamily: SERIF }}>StackD<sup className="text-[.45em]">®</sup></div>
        <div className="col-span-2 max-w-[34ch] space-y-3.5 sm:col-span-1">
          <p>StackD is a store of animated UI components.</p>
          <p>Each one is built by hand, with physical motion and a lot of detail, in React and Tailwind, with a Figma version for designers.</p>
          <p>Your AI can install them: every component is in a shadcn registry and an MCP server.</p>
          <p>Most of the code is free. StackD Pro adds Figma, the paid components and the apps for your Mac.</p>
        </div>
        <div><h3 className="mb-2.5">Includes</h3>React + Tailwind<br />Figma kit<br />shadcn registry<br />MCP server<br /><a href="/sounds" className="hover:underline">Sounds</a></div>
        <div><h3 className="mb-2.5">StackD Pro</h3>€59 / year<br />Every component<br />Figma for all<br />{PRO_APPS.length} Mac apps</div>
        <div><h3 className="mb-2.5">Mac apps</h3>{MAC_APPS.map((a) => <a key={a.slug} href={`/mac/${a.slug}`} className="block hover:underline">{a.name}</a>)}</div>
      </section>

      {/* the Mac apps, each on its own, linking to its page */}
      <div id="mac" className="flex scroll-mt-4 flex-col gap-2 border-t border-white/15 pb-7 pt-10 sm:flex-row sm:items-end sm:justify-between">
        <h2 className={big}>Apps for your Mac</h2>
        <p className={`px-3.5 ${caps} text-white/60 sm:pr-[110px]`}>With StackD Pro · €59 / year · all {PRO_APPS.length} · Darkroom is free</p>
      </div>
      <MacRow t={t} />

      {/* new in: a row you scroll sideways */}
      <h2 className={`${big} max-w-[1300px] pb-11 pt-10`}>
        Components your AI can install, <u className="decoration-2 underline-offset-[6px]">React</u>, <u className="decoration-2 underline-offset-[6px]">Figma</u> and apps for your <u className="decoration-2 underline-offset-[6px]">Mac</u>, made by hand with physical motion.
      </h2>
      <ul className="flex overflow-x-auto border-y border-white/15 [scrollbar-width:none]">
        {comps.slice(0, 9).map((i) => <NewCard key={i.id} id={i.id} t={t} row />)}
      </ul>

      {/* all of them, with the categories */}
      <div id="components" className="flex scroll-mt-4 flex-col gap-4 border-b border-white/15 pb-7 pt-24 sm:flex-row sm:items-end sm:justify-between">
        <h2 className={big}>All components</h2>
        <nav className={`flex gap-4 overflow-x-auto px-3.5 ${caps}`}>
          {(['all', ...tags] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`shrink-0 underline-offset-[3px] ${cat === c ? 'underline' : 'text-white/50 hover:text-white'}`}>{c === 'all' ? t.all : t.cats[c]}</button>
          ))}
        </nav>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-4 [&>li:nth-child(4n)]:sm:border-r-0">
        {(cat === 'all' ? shown.slice(0, 20) : shown).map((i) => <NewCard key={i.id} id={i.id} t={t} />)}
      </ul>
      {/* after 5 rows: the sounds, in a row you scroll sideways, so people find them */}
      {cat === 'all' ? (
        <>
          <SoundRow lang={lang} />
          <ul className="grid grid-cols-1 sm:grid-cols-4 [&>li:nth-child(4n)]:sm:border-r-0">
            {shown.slice(20).map((i) => <NewCard key={i.id} id={i.id} t={t} />)}
          </ul>
        </>
      ) : null}

      {/* the index: every component, a row each */}
      <h2 className={`${big} border-b border-white/15 pb-7 pt-24`}>Index</h2>
      <div className="text-[12px]">
        <div className="grid grid-cols-[2.4fr_1fr_.8fr] border-b border-white/15 px-3.5 py-1.5"><span>↑ Title</span><span>Category</span><span className="text-right">Price</span></div>
        {[...comps].sort((a, b) => FIND[a.id][0].localeCompare(FIND[b.id][0])).map((i) => (
          <a key={i.id} href={`/components/${REGISTRY_NAME[i.id]}`} className="group grid grid-cols-[2.4fr_1fr_.8fr] border-b border-white/15 px-3.5 py-1.5 hover:bg-white hover:text-[#0B0B0A]">
            <span>{FIND[i.id][0]}</span><span>{t.cats[i.cat]}</span>
            <span className={`text-right ${PRICE[i.id] ? '' : 'text-[#C6F432] group-hover:text-[#0B0B0A]'}`}>{PRICE[i.id] ? 'Pro' : 'Free'}</span>
          </a>
        ))}
      </div>

      <div className="mt-16 border-t border-white/15 pb-20">{ticker(0)}{ticker(1)}</div>
      </OpenAsPage.Provider>
    </div>
  )
}

// For the local film page (app/film): the home page's own pieces, so the video looks like stackd.codes.
export { COPY, ITEMS, MINI, PRICE, FIND, SMALL, GROTESK, SERIF, OpenAsPage, Near, ScaleBox, renderTile, MacAppCard }
export type { Id }

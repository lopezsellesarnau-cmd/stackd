// Each registry item's place in the store: its id there (the store's tables, thumbnails and covers use it) and its
// category. Server-safe (shop.tsx is a client file). When you add a component, add it here too; the product pages
// (/components/<name>) and the sitemap read it.
export type CatKey = 'seasonal' | 'templates' | 'sounds' | 'ai' | 'characters' | 'buttons' | 'inputs' | 'loaders' | 'cards' | 'notifications' | 'text' | 'widgets' | 'navigation' | 'media' | 'audio'

export const CAT_LABEL: Record<CatKey, string> = { seasonal: 'Seasonal', templates: 'Templates', sounds: 'Sounds', ai: 'AI', characters: 'Characters', buttons: 'Buttons', inputs: 'Inputs', loaders: 'Loaders', cards: 'Cards', notifications: 'Notifications', text: 'Text', widgets: 'Widgets', navigation: 'Navigation', media: 'Images', audio: 'Audio' }

// wide: two columns in the store's grid; its product page gives it the full width
export const CATALOG: Record<string, { id: string; cat: CatKey; wide?: boolean }> = {
  'snow-layer': { id: 'snow', cat: 'seasonal', wide: true },
  'lava-lines': { id: 'lava', cat: 'text' },
  'bot': { id: 'bot', cat: 'characters' },
  'live-dashboard': { id: 'dash', cat: 'templates', wide: true },
  'hex-dashboard': { id: 'hexdash', cat: 'templates', wide: true },
  'pixel-promo': { id: 'promo', cat: 'text' },
  'bot-paywall': { id: 'paywall', cat: 'templates', wide: true },
  'chrome-word': { id: 'chrome', cat: 'text' },
  'bot-cookies': { id: 'cookies', cat: 'notifications' },
  'bot-avatar': { id: 'avatar', cat: 'inputs' },
  'iron-filings': { id: 'filings', cat: 'text' },
  'dotted-globe': { id: 'globe', cat: 'widgets' },
  'jelly-folder': { id: 'folder', cat: 'widgets' },
  'record-flow': { id: 'records', cat: 'media', wide: true },
  'generate': { id: 'gen', cat: 'ai' },
  'bot-chat': { id: 'chat', cat: 'ai' },
  'hex-performance': { id: 'hex', cat: 'cards' },
  'hero-card': { id: 'hero', cat: 'cards' },
  'workflow-canvas': { id: 'flow', cat: 'widgets', wide: true },
  'jelly-sidebar': { id: 'side', cat: 'navigation' },
  'wheel-picker': { id: 'wheel', cat: 'inputs' },
  'radial-menu': { id: 'radial', cat: 'navigation' },
  // Off the store (4 dec 2026), to be redesigned: card-swap, image-accordion, dot-morph, heat-word, ascii-bot,
  // voice-memo, before-after, spending-ring, stacked-bars
  'pull-to-refresh': { id: 'pull', cat: 'loaders' },
  'toast': { id: 'toast', cat: 'notifications' },
  'command-palette': { id: 'palette', cat: 'navigation' },
  'prompt-bar': { id: 'prompt', cat: 'ai' },
  'label-maker': { id: 'label', cat: 'inputs' },
  'tape-measure': { id: 'tape', cat: 'inputs' },
  'split-list': { id: 'split', cat: 'text' },
  'activity-grid': { id: 'activity', cat: 'cards' },
  'world-clock': { id: 'clock', cat: 'widgets' },
  'split-flap': { id: 'flap', cat: 'text' },
  'rotary-dial': { id: 'dial', cat: 'inputs' },
  'glass-tiles': { id: 'glass', cat: 'media' },
  'file-drop': { id: 'drop', cat: 'inputs' },
  'elastic-tabs': { id: 'tabs', cat: 'navigation' },
  'slide-to-pay': { id: 'pay', cat: 'buttons' },
  'squeeze-button': { id: 'squeeze', cat: 'buttons' },
  'bot-login': { id: 'login', cat: 'inputs' },
  'notification-stack': { id: 'notify', cat: 'notifications' },
  'stat-card': { id: 'stat', cat: 'cards' },
  'focus-timer': { id: 'timer', cat: 'widgets' },
  'bot-loader': { id: 'loader', cat: 'loaders' },
  'otp-input': { id: 'otp', cat: 'inputs' },
  'bot-feedback': { id: 'feedback', cat: 'inputs' },
  'stackd-sounds-free': { id: 'snd-tap', cat: 'sounds' },
  'stackd-sounds': { id: 'snd-jelly', cat: 'sounds' },
}

import { CakeFlavor, CakeStyle, CardStyleId, SurpriseData } from '../types/surprise'

export const CAKE_FLAVOR_META: Record<
  CakeFlavor,
  { label: string; subtitle: string; baseColor: string; icingColor: string; accentColor: string }
> = {
  vanilla: { label: 'Classic Vanilla', subtitle: 'Madagascar bean cream', baseColor: '#FDF4E3', icingColor: '#FFFDF8', accentColor: '#FBBF24' },
  chocolate: { label: 'Rich Chocolate', subtitle: 'Belgian dark ganache', baseColor: '#5D4037', icingColor: '#3E2723', accentColor: '#F59E0B' },
  strawberry: { label: 'Strawberry Blush', subtitle: 'Fresh berry whip', baseColor: '#FFCDD2', icingColor: '#F48FB1', accentColor: '#EC4899' },
  red_velvet: { label: 'Red Velvet', subtitle: 'Cocoa cream cheese', baseColor: '#B71C1C', icingColor: '#FFF8F6', accentColor: '#FB7185' },
  lemon: { label: 'Lemon Zest', subtitle: 'Citrus buttercream', baseColor: '#FFF59D', icingColor: '#FEF9C3', accentColor: '#EAB308' },
  mint: { label: 'Mint Choco', subtitle: 'Cool pastel swirl', baseColor: '#C8E6C9', icingColor: '#A7F3D0', accentColor: '#10B981' },
  blueberry: { label: 'Blueberry Velvet', subtitle: 'Wild berry glaze', baseColor: '#7986CB', icingColor: '#A5B4FC', accentColor: '#6366F1' },
  caramel: { label: 'Salted Caramel', subtitle: 'Toasted praline drip', baseColor: '#D7CCC8', icingColor: '#D97706', accentColor: '#FCD34D' },
  coffee: { label: 'Espresso Mocha', subtitle: 'Roasted arabica frosting', baseColor: '#8D6E63', icingColor: '#4E342E', accentColor: '#D97706' },
  pistachio: { label: 'Pistachio Rose', subtitle: 'Nutty velvet cream', baseColor: '#C5E1A5', icingColor: '#D9F99D', accentColor: '#84CC16' },
}

export const CAKE_STYLE_META: Record<
  CakeStyle,
  { label: string; subtitle: string }
> = {
  classic: { label: 'Classic Tier', subtitle: '2-tier timeless round' },
  modern: { label: 'Modern Cube', subtitle: 'Sleek minimalist tiers' },
  grand: { label: 'Grand Royal', subtitle: '3-tier showstopper' },
  heart: { label: 'Sweetheart', subtitle: 'Sculpted love tier' },
  hexagon: { label: 'Hexagon Prism', subtitle: 'Geometric celebration' },
  tiered_square: { label: 'Regal Square', subtitle: 'Architectural layers' },
  bundt: { label: 'Crown Bundt', subtitle: 'Fluted ring glaze' },
  pillow: { label: 'Royal Pillow', subtitle: 'Soft cushioned tier' },
  sphere: { label: 'Celestial Orb', subtitle: '3D dome centerpiece' },
  tower: { label: 'Party Tower', subtitle: '4-layer celebration' },
}

export const CARD_THEME_META: Record<
  CardStyleId,
  {
    label: string
    paperBgStart: string
    paperBgEnd: string
    headingColor: string
    textColor: string
    scriptGradientStart: string
    scriptGradientEnd: string
    standColor: string
    cakeIcing: string
    quoteBg: string
    quoteBorder: string
    heartColor: string
  }
> = {
  luxury: {
    label: 'Luxury',
    paperBgStart: '#18102b',
    paperBgEnd: '#090612',
    headingColor: '#fef3c7',
    textColor: '#e2e8f0',
    scriptGradientStart: '#fbbf24',
    scriptGradientEnd: '#f472b6',
    standColor: '#f59e0b',
    cakeIcing: '#fbcfe8',
    quoteBg: 'rgba(251,191,36,0.08)',
    quoteBorder: 'rgba(251,191,36,0.28)',
    heartColor: '#f472b6',
  },
  cute: {
    label: 'Cute',
    paperBgStart: '#fff1f2',
    paperBgEnd: '#fce7f3',
    headingColor: '#831843',
    textColor: '#4c1d95',
    scriptGradientStart: '#ec4899',
    scriptGradientEnd: '#8b5cf6',
    standColor: '#f472b6',
    cakeIcing: '#f9a8d4',
    quoteBg: 'rgba(236,72,153,0.08)',
    quoteBorder: 'rgba(236,72,153,0.25)',
    heartColor: '#ec4899',
  },
  minimal: {
    label: 'Minimal',
    paperBgStart: '#f8fafc',
    paperBgEnd: '#e2e8f0',
    headingColor: '#0f172a',
    textColor: '#334155',
    scriptGradientStart: '#334155',
    scriptGradientEnd: '#6366f1',
    standColor: '#64748b',
    cakeIcing: '#cbd5e1',
    quoteBg: 'rgba(15,23,42,0.04)',
    quoteBorder: 'rgba(15,23,42,0.14)',
    heartColor: '#6366f1',
  },
  floral: {
    label: 'Floral',
    paperBgStart: '#fdf4ff',
    paperBgEnd: '#ecfdf5',
    headingColor: '#581c87',
    textColor: '#374151',
    scriptGradientStart: '#d946ef',
    scriptGradientEnd: '#10b981',
    standColor: '#10b981',
    cakeIcing: '#f5d0fe',
    quoteBg: 'rgba(16,185,129,0.07)',
    quoteBorder: 'rgba(16,185,129,0.25)',
    heartColor: '#d946ef',
  },
  romantic: {
    label: 'Romantic',
    paperBgStart: '#2d0a1e',
    paperBgEnd: '#14050e',
    headingColor: '#ffe4e6',
    textColor: '#fecdd3',
    scriptGradientStart: '#fb7185',
    scriptGradientEnd: '#f43f5e',
    standColor: '#fb7185',
    cakeIcing: '#fda4af',
    quoteBg: 'rgba(244,63,94,0.12)',
    quoteBorder: 'rgba(251,113,133,0.32)',
    heartColor: '#f43f5e',
  },
}

export const DEFAULT_WHEEL_OPTIONS = [
  'You are loved beyond measure ❤️',
  'The world is better with you in it 🌍',
  'Your smile lights up every room ✨',
  'May this year be your best yet 🚀',
  'You deserve all the happiness 🎁',
  'Keep shining, beautiful soul 🌟',
]

export const CARD_MESSAGE_PRESETS: Record<'short' | 'emotional' | 'funny' | 'blessing', string[]> = {
  short: [
    'Wishing you a day filled with endless joy, beautiful moments, and all the love your heart can hold.',
    'Happy Birthday! Hope your special day brings you as much happiness as you bring to everyone around you.',
    'Wishing you a spectacular year ahead filled with love, laughter, and incredible success!',
  ],
  emotional: [
    "Through all the laughs and tears, you've been my rock. I'm so incredibly grateful to have you in my life. Have the most beautiful birthday!",
    'You deserve the absolute best today and every day. Thank you for being such an inspiring and loving presence in my world.',
    'On your special day, I just want to remind you of how much you mean to me and everyone around you. You are a treasure.',
  ],
  funny: [
    'Another year of surviving my jokes. You deserve a medal... or at least a really big slice of cake!',
    "Don't think of it as getting older—think of it as leveling up with extra frosting and zero regrets!",
    "Officially at the age where 'staying in' sounds like the wildest birthday party ever. Enjoy every bite of cake!",
  ],
  blessing: [
    'May this year bring you wisdom, good health, and peace of mind. Wishing you abundant blessings on your birthday.',
    'May the road ahead be paved with happiness and success. Wishing you light and joy on this special day.',
    'May your day be as bright and wonderful as your spirit. Happy Birthday and many heartfelt blessings!',
  ],
}

export const FLOWER_SWATCHES = [
  { hex: '#ff3388', label: 'Magenta Rose' },
  { hex: '#ef4444', label: 'Crimson' },
  { hex: '#fb7185', label: 'Blush Pink' },
  { hex: '#a855f7', label: 'Royal Violet' },
  { hex: '#fbbf24', label: 'Sunburst Gold' },
  { hex: '#38bdf8', label: 'Celestial Blue' },
  { hex: '#ffffff', label: 'Pure White' },
]

export const DEMO_SURPRISE: SurpriseData = {
  id: 'demo',
  createdAt: Date.now(),
  senderName: 'Alex',
  receiverName: 'Jamie',
  recipientGender: 'other',
  cakeFlavor: 'strawberry',
  cakeStyle: 'grand',
  candleCount: 5,
  cardMessage:
    'Through every high, every laugh, and every late-night dream, having you in my life makes every single day brighter. Happy Birthday, Jamie!',
  cardPhotoBase64: '',
  cardPhotoX: 50,
  cardPhotoY: 50,
  cardStyle: 'luxury',
  voiceMessageUrl: '',
  songUrl: '',
  builtinMusic: 'happy_birthday',
  flowerType: 'rose',
  flowerColor: '#ff3388',
  introMessage: 'Someone made a private 3D birthday universe just for you. Take a deep breath and step inside...',
  personalNote: 'P.S. Remember our midnight rooftop promise—this is the year we make it happen! ✨',
  finalMessage: 'Always cheering for you, today & forever ❤️',
  wheelOptions: DEFAULT_WHEEL_OPTIONS,
}

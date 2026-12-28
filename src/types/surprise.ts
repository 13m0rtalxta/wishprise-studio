export type CakeFlavor =
  | 'vanilla'
  | 'chocolate'
  | 'strawberry'
  | 'red_velvet'
  | 'lemon'
  | 'mint'
  | 'blueberry'
  | 'caramel'
  | 'coffee'
  | 'pistachio'

export type CakeStyle =
  | 'classic'
  | 'modern'
  | 'grand'
  | 'heart'
  | 'hexagon'
  | 'tiered_square'
  | 'bundt'
  | 'pillow'
  | 'sphere'
  | 'tower'

export type CardStyleId = 'luxury' | 'cute' | 'minimal' | 'floral' | 'romantic'
export type FlowerType = 'rose' | 'tulip' | 'sunflower' | 'daisy' | null
export type BuiltinMusicId = 'none' | 'happy_birthday' | 'music_box' | 'celebration_synth' | 'ambient_stars'

export type ReceiverStage =
  | 'LANDING'
  | 'INTRO_ANIMATION'
  | 'INTERACTIVE_CHECK'
  | 'WHEEL'
  | 'CANDLES'
  | 'CAKE_CUTTING'
  | 'WALK_TO_DOOR'
  | 'REVEAL'
  | 'ENDING'

export interface SurpriseData {
  id: string
  createdAt: number
  senderName: string
  receiverName: string
  recipientGender: 'male' | 'female' | 'other'
  cakeFlavor: CakeFlavor
  cakeStyle: CakeStyle
  candleCount: number
  cardMessage: string
  cardPhotoBase64: string
  cardPhotoX: number
  cardPhotoY: number
  cardStyle: CardStyleId
  voiceMessageUrl: string
  songUrl: string
  builtinMusic: BuiltinMusicId
  flowerType: FlowerType
  flowerColor: string
  introMessage: string
  personalNote: string
  finalMessage: string
  wheelOptions: string[]
}

export interface ThankYouData {
  id: string
  surpriseId: string
  senderName: string
  receiverName: string
  message: string
  candleWish: string
  cakeFlavor: CakeFlavor
  voiceMessageUrl: string
  createdAt: number
}

export interface ReviewItem {
  id: string
  author: string
  relationship: string
  rating: number
  quote: string
  emoji: string
  date: string
}

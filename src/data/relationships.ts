export interface RelationshipMeta {
  slug: string
  label: string
  title: string
  tagline: string
  tips: string[]
  sampleWishes: string[]
  recommendedFlavor: 'vanilla' | 'chocolate' | 'strawberry' | 'red_velvet' | 'caramel'
  recommendedFlower: 'rose' | 'tulip' | 'sunflower' | 'daisy'
}

export const RELATIONSHIPS: RelationshipMeta[] = [
  {
    slug: 'friend',
    label: 'Best Friend',
    title: 'Magical Birthday Wishes for Best Friend',
    tagline: "Don't just send a message. Send a 3D experience that your Best Friend will never forget.",
    tips: ['Reference an unforgettable inside joke on the Spin Wheel.', 'Add a funny or candid photo in the Hallmark card.', 'Record a chaotic 15-second voice note singing off-key!'],
    sampleWishes: [
      "Happy Birthday to the person who knows all my worst decisions and still sticks around. Here's to another year of chaos and cake!",
      'Life is infinitely brighter with a best friend like you. Wishing you non-stop laughter and pure joy today!',
    ],
    recommendedFlavor: 'chocolate',
    recommendedFlower: 'sunflower',
  },
  {
    slug: 'sister',
    label: 'Sister',
    title: 'Magical Birthday Wishes for Sister',
    tagline: 'Turn sibling memories into a glowing 3D celebration she can unwrap anywhere.',
    tips: ['Pick Strawberry Blush or Red Velvet for her 3D cake.', 'Include a childhood photo on the greeting card.', 'Send a pink or magenta 3D Rose bouquet!'],
    sampleWishes: [
      'Having a sister like you means always having a built-in best friend for life. Shine brighter than your birthday candles today!',
      'To my favorite partner-in-crime: may this year bring every dream closer to your heart.',
    ],
    recommendedFlavor: 'strawberry',
    recommendedFlower: 'rose',
  },
  {
    slug: 'brother',
    label: 'Brother',
    title: 'Magical Birthday Wishes for Brother',
    tagline: 'Surprise your brother with an interactive 3D cake, bow-and-arrow unlock, and heartfelt words.',
    tips: ['Load the Spin Wheel with playful roasts and real compliments.', 'Choose Espresso Mocha or Rich Chocolate cake.', 'Record a quick voice message sharing how proud you are of him.'],
    sampleWishes: [
      "Happy Birthday, bro! You've leveled up another year—keep winning, keep laughing, and save me a slice of cake.",
      'Grateful to grow through life with a brother like you. Wishing you strength, joy, and epic adventures ahead!',
    ],
    recommendedFlavor: 'chocolate',
    recommendedFlower: 'sunflower',
  },
  {
    slug: 'mom',
    label: 'Mom',
    title: 'Magical Birthday Wishes for Mom',
    tagline: 'Give Mom the warmth of a custom voice note, 3D flowers, and a cake built with love.',
    tips: ['Always add a heartfelt voice note—hearing your voice means everything to Mom.', 'Select Floral or Luxury card theme with a family photo.', 'Choose a Tulip or Rose 3D bouquet in her favorite color.'],
    sampleWishes: [
      'Happy Birthday to the heart and soul of our family. Thank you for endless patience, warmth, and unconditional love.',
      'No gift could ever match everything you give every day, Mom. Wishing you peace, health, and a day full of smiles.',
    ],
    recommendedFlavor: 'vanilla',
    recommendedFlower: 'tulip',
  },
  {
    slug: 'dad',
    label: 'Dad',
    title: 'Magical Birthday Wishes for Dad',
    tagline: 'Celebrate Dad with a timeless 3D surprise link he can open on any phone or computer.',
    tips: ['Pick Salted Caramel or Rich Chocolate cake.', 'Write a hidden personal note thanking him for a specific lesson.', 'Pair it with a NASA Space Birthday card from his birth date!'],
    sampleWishes: [
      'Happy Birthday, Dad! Thank you for always being my steady anchor, wisest guide, and quiet hero.',
      'Wishing the coolest Dad a relaxing, joyful birthday filled with great food and zero chores!',
    ],
    recommendedFlavor: 'caramel',
    recommendedFlower: 'daisy',
  },
  {
    slug: 'girlfriend',
    label: 'Girlfriend',
    title: 'Magical Birthday Wishes for Girlfriend',
    tagline: 'Sweep her off her feet with Cupid’s bow unlock, custom music, and a 3D rose.',
    tips: ['Choose Romantic or Luxury card style with your favorite photo together.', 'Use Red Velvet Heart-shaped cake for maximum romance.', 'Hide a sweet love note inside the Reveal stage.'],
    sampleWishes: [
      'Every moment with you feels like magic. Happy Birthday to the girl who owns my favorite smile in the universe ❤️',
      "You make ordinary days feel extraordinary. Here's to celebrating you today and loving you every day after.",
    ],
    recommendedFlavor: 'red_velvet',
    recommendedFlower: 'rose',
  },
  {
    slug: 'boyfriend',
    label: 'Boyfriend',
    title: 'Magical Birthday Wishes for Boyfriend',
    tagline: 'Make his birthday feel epic with an interactive 3D journey made just for him.',
    tips: ['Customize the Spin Wheel with fun date coupons or sweet compliments.', 'Record a voice message he can replay anytime.', 'Upload a memory photo and frame it inside the Luxury card.'],
    sampleWishes: [
      "Happy Birthday to my favorite person! Life is so much sweeter and funnier with you by my side.",
      'Wishing you the biggest wins, happiest memories, and all my love on your birthday!',
    ],
    recommendedFlavor: 'chocolate',
    recommendedFlower: 'rose',
  },
  {
    slug: 'boss',
    label: 'Boss',
    title: 'Magical Birthday Wishes for Boss',
    tagline: 'Send a polished, respectful, and memorable 3D birthday card from you or the team.',
    tips: ['Choose the Minimal or Luxury card theme for clean sophistication.', 'Use the Classic Vanilla or Caramel cake.', 'Keep the Spin Wheel focused on appreciation and success.'],
    sampleWishes: [
      'Wishing you a wonderful birthday and another year of inspiring leadership, growth, and well-deserved success!',
      'Thank you for guiding our team with vision and kindness. Have a fantastic birthday celebration!',
    ],
    recommendedFlavor: 'vanilla',
    recommendedFlower: 'tulip',
  },
  {
    slug: 'colleague',
    label: 'Colleague',
    title: 'Magical Birthday Wishes for Colleague',
    tagline: 'Brighten a teammate’s workday with a quick, joyful 3D cake and wish wheel.',
    tips: ['Include a team shoutout in the greeting card message.', 'Add playful work-life wishes to the wheel.', 'Export a matching card from Poster Studio for Slack or Teams!'],
    sampleWishes: [
      'Happy Birthday! Working alongside someone as supportive and talented as you makes every sprint better.',
      'May your inbox stay light and your birthday cake slice be huge today!',
    ],
    recommendedFlavor: 'vanilla',
    recommendedFlower: 'daisy',
  },
  {
    slug: 'bhabhi',
    label: 'Sister-in-law (Bhabhi)',
    title: 'Magical Birthday Wishes for Sister-in-law (Bhabhi)',
    tagline: 'Celebrate Bhabhi with royal 3D flowers, sweet wishes, and family warmth.',
    tips: ['Select Floral or Luxury theme with vibrant magenta or gold accents.', 'Record a short family group cheer as the voice note!', 'Use Strawberry or Red Velvet Grand cake.'],
    sampleWishes: [
      'Happy Birthday to the most graceful and caring Bhabhi! You bring warmth and celebration into every family gathering.',
      'Wishing you endless happiness, radiant health, and a year as lovely as your heart.',
    ],
    recommendedFlavor: 'strawberry',
    recommendedFlower: 'rose',
  },
  {
    slug: 'daughter',
    label: 'Daughter',
    title: 'Magical Birthday Wishes for Daughter',
    tagline: 'Make her eyes light up with interactive candles, a wish wheel, and a keepsake card.',
    tips: ['Set the candle count to match her milestone or favorite lucky number.', 'Record your voice telling her how proud she makes you.', 'Pick Strawberry Blush or Cute card theme!'],
    sampleWishes: [
      'Happy Birthday to our shining star! Watching you grow into such a kind, fearless soul is our greatest joy.',
      'Dream big, laugh loudly, and never forget how deeply you are loved today and always.',
    ],
    recommendedFlavor: 'strawberry',
    recommendedFlower: 'tulip',
  },
  {
    slug: 'son',
    label: 'Son',
    title: 'Magical Birthday Wishes for Son',
    tagline: 'Give your son a fun, interactive 3D celebration packed with encouragement and love.',
    tips: ['He will love pulling the 3D bow and slicing the virtual cake!', 'Choose Rich Chocolate or Tower cake style.', 'Add a hidden personal note cheering on his goals this year.'],
    sampleWishes: [
      'Happy Birthday, champ! So proud of the incredible person you are becoming—keep chasing every dream.',
      'May this year bring bold adventures, true friends, and limitless joy!',
    ],
    recommendedFlavor: 'chocolate',
    recommendedFlower: 'sunflower',
  },
  {
    slug: 'nephew',
    label: 'Nephew',
    title: 'Magical Birthday Wishes for Nephew',
    tagline: 'Send the coolest aunt/uncle birthday surprise link with 3D games and confetti!',
    tips: ['Put fun superpowers or rewards on the Spin Wheel.', 'Choose Party Tower or Sphere cake.', 'Share the link on WhatsApp for an instant smile!'],
    sampleWishes: [
      'Happy Birthday to the coolest nephew around! Have an awesome day packed with cake, fun, and zero homework.',
      'Keep being curious, brave, and unstoppable—the best adventures are just beginning!',
    ],
    recommendedFlavor: 'chocolate',
    recommendedFlower: 'sunflower',
  },
  {
    slug: 'niece',
    label: 'Niece',
    title: 'Magical Birthday Wishes for Niece',
    tagline: 'A sparkling 3D fairy-tale birthday surprise crafted especially for your niece.',
    tips: ['Choose Cute or Floral theme with a pink Tulip or Daisy.', 'Add cheerful emojis to the greeting card.', 'Let her blow out the candles right into the phone mic!'],
    sampleWishes: [
      'Happy Birthday, sweet niece! You bring sparkle and giggles wherever you go—have the most magical day!',
      'Wishing you rainbows, big dreams, and the yummiest birthday cake ever!',
    ],
    recommendedFlavor: 'strawberry',
    recommendedFlower: 'daisy',
  },
  {
    slug: 'crush',
    label: 'Crush',
    title: 'Magical Birthday Wishes for Crush',
    tagline: 'Break the ice effortlessly with a charming 3D surprise they will actually remember.',
    tips: ['Keep the tone warm, playful, and intriguing.', 'Shoot the heart with Cupid’s bow—it sets the sweetest mood!', 'Add a subtle hidden personal note to spark a conversation.'],
    sampleWishes: [
      "Happy Birthday! Just wanted to send a little 3D magic your way—hope your day is as unforgettable as your smile ✨",
      "Couldn't let your birthday pass with just a normal text. Make a wish and enjoy every second of today!",
    ],
    recommendedFlavor: 'red_velvet',
    recommendedFlower: 'rose',
  },
]

export function getRelationshipBySlug(slug?: string): RelationshipMeta {
  return RELATIONSHIPS.find((r) => r.slug === slug) || RELATIONSHIPS[0]
}

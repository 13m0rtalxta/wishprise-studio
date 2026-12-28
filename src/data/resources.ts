export interface ResourceArticle {
  slug: string
  category: string
  date: string
  readTime: string
  title: string
  excerpt: string
  sections: { heading: string; body: string }[]
}

export const RESOURCES: ResourceArticle[] = [
  {
    slug: 'birthday-traditions-around-the-world',
    category: 'Culture',
    date: 'MAR 20, 2026',
    readTime: '12 MIN READ',
    title: 'Birthday Traditions Around the World',
    excerpt: 'From nose-greasing in Canada to ear-pulling in Italy, discover unique global customs.',
    sections: [
      {
        heading: 'Ear-Pulling in Italy & Brazil',
        body: 'In both Italy ("tirare le orecchie") and Brazil, friends gently tug the birthday person’s earlobes once for every year of their life—a playful blessing for longevity and good fortune.',
      },
      {
        heading: 'Seaweed Soup in South Korea',
        body: 'Known as Miyeok-guk, warm seaweed soup is eaten on birthday mornings to honor mothers and commemorate the nourishment given after childbirth.',
      },
      {
        heading: 'Pinatas & Las Mañanitas in Mexico',
        body: 'Celebrations often begin at dawn with the traditional serenade "Las Mañanitas," followed later by colorful star-shaped piñatas filled with sweets and fruit.',
      },
      {
        heading: 'Noodle Longevity in China',
        body: 'Long, uncut longevity noodles ("Changshou Mian") are slurped carefully without biting them short, symbolizing a long, prosperous life ahead.',
      },
    ],
  },
  {
    slug: 'modern-birthday-party-planning-checklist-2026',
    category: 'Planning',
    date: 'JAN 15, 2026',
    readTime: '15 MIN READ',
    title: 'Modern Party Planning Checklist',
    excerpt: 'The ultimate timeline for organizing a stress-free and legendary celebration in 2026.',
    sections: [
      {
        heading: '2 Weeks Before: Set the Theme & Digital Invites',
        body: 'Pick one cohesive vibe—midnight neon, garden brunch, or cozy game night—and send interactive digital invites or a pre-party Wishprise teaser link.',
      },
      {
        heading: '3 Days Before: Soundtrack & Photo Moments',
        body: 'Curate a 2-hour playlist that flows from chill welcome beats to celebratory anthems, and prepare a custom birthday poster for the welcome table.',
      },
      {
        heading: 'Day Of: The Surprise Reveal',
        body: 'Whether guests are in the room or joining remotely, start with a shared interactive moment—blowing out candles and reading collected voice notes.',
      },
    ],
  },
  {
    slug: 'the-science-of-surprises',
    category: 'Psychology',
    date: 'FEB 08, 2026',
    readTime: '10 MIN READ',
    title: 'The Science of Surprises',
    excerpt: 'Explore the neurochemistry of dopamine and why unexpected joy is so powerful.',
    sections: [
      {
        heading: 'Why Prediction Error Sparks Dopamine',
        body: 'Neuroscience shows the brain lights up most intensely not merely from rewards, but from positive prediction errors—experiences that exceed expectations through novelty and personal effort.',
      },
      {
        heading: 'Multi-Sensory Memory Anchors',
        body: 'Combining visual interaction, spatial sound, and a familiar voice engages multiple sensory pathways at once, creating far stronger emotional recall than plain text.',
      },
    ],
  },
  {
    slug: 'virtual-birthday-ideas-2026',
    category: 'Ideas',
    date: 'JAN 18, 2026',
    readTime: '15 MIN READ',
    title: '10 Creative Virtual Birthday Ideas for 2026',
    excerpt: "How to move beyond the 'awkward Zoom call' and create a digital celebration that feels like a real party.",
    sections: [
      {
        heading: '1. Send an Interactive 3D Surprise Link First',
        body: 'Open the celebration with a personalized 3D cake, wish wheel, and voice message they can explore before everyone hops on video.',
      },
      {
        heading: '2. Reveal Their NASA Birth-Day Universe',
        body: 'Share the exact cosmic photograph NASA captured on their birth date using the Space Birthday tool—it always sparks awe.',
      },
      {
        heading: '3. Synchronized Candle Blow-Out',
        body: 'Screen-share the 3D cake scene during your call and count down together before they blow out the candles into their microphone.',
      },
    ],
  },
  {
    slug: 'whatsapp-birthday-surprise-ideas',
    category: 'Messaging',
    date: 'MAR 20, 2026',
    readTime: '15 MIN READ',
    title: '10 Creative WhatsApp Birthday Surprise Ideas',
    excerpt: 'Immersive 3D links, voice notes, and countdown reveals. Master the art of the WhatsApp surprise.',
    sections: [
      {
        heading: 'Pair a Teaser Voice Note with Your Link',
        body: 'Drop a 5-second mysterious voice note at midnight ("Put your headphones on before clicking this...") right above your Wishprise link.',
      },
      {
        heading: 'Custom Poster Status Drop',
        body: 'Design a sleek vertical 9:16 poster in Poster Studio and post it as a surprise WhatsApp Status shoutout.',
      },
    ],
  },
  {
    slug: 'long-distance-birthday-guide',
    category: 'Long Distance',
    date: 'MAR 02, 2026',
    readTime: '12 MIN READ',
    title: 'Long-Distance Birthday Guide: Making Miles Disappear',
    excerpt: 'Practical, heartfelt ways to celebrate across time zones without losing the magic.',
    sections: [
      {
        heading: 'Time-Zone Midnight Timing',
        body: 'Schedule your message for their local midnight so your interactive surprise is the very first thing waiting on their screen when they wake up.',
      },
      {
        heading: 'Record a Voice Note They Can Keep',
        body: 'When you cannot hug in person, hearing your real voice wishing them happy birthday bridges the physical distance instantly.',
      },
    ],
  },
]

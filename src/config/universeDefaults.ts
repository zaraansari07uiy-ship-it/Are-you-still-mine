import type {
  BucketListItem,
  PhotoItem,
  QuizQuestion,
  UniverseContentBundle,
} from '../types';

export const DEFAULT_UNIVERSE_BUNDLE: UniverseContentBundle = {
  config: {
    girlfriendName: 'Zarnish',
    nickname: 'Notre univers',
    anniversaryIso: '2026-10-25T00:00:00',
    anniversaryDisplay: '25 October 2026',
    musicUrl: '', // Paste any HTTPS MP3 URL in Owner Admin → Settings to play your own song!
    musicTitle: 'Moonlight Lullaby (Douce musique)',
    heroHeading: 'Bienvenue dans notre petit univers, mon amour. 💜',
    heroSubtitle:
      'Somewhere between a thousand stars, I found my favourite one.',
  },
  letter: {
    heading: 'Une lettre pour toi, ma chérie.',
    salutation: 'Mon amour,',
    body: [
      'If I could give you one thing in this world, it would be the ability to see yourself through my eyes.',
      'Then you would understand how quietly, effortlessly extraordinary you are — la plus belle chose de ma vie.',
      'You are my calm in a noisy universe, my favourite little coincidence, and the warmest thought I carry into every morning.',
      'Je t’aime, not just today, but in all the little tomorrows waiting softly for us.',
      'À jamais, toi et moi, Zarnish. 💜',
    ].join('\n\n'),
    signature: 'Pour toujours, with all my heart 💜',
    postscript: 'Tap the wax seal anytime you wish to read this again, ma belle.',
  },
  // Editable starter timeline prompts — customize with your real personal story in Admin Dashboard or right here!
  timeline: [
    {
      id: 'tl-met',
      chapter: 'Chapitre 01',
      title: 'The day we met',
      dateLabel: 'Editable date',
      description:
        'A quiet star reserved for the exact story of how our paths first crossed. Edit this chapter in the Admin Dashboard whenever you want to write it in your own words.',
      quote: '“You’re my favourite little coincidence.”',
      icon: 'sparkles',
      tone: 'lavender',
    },
    {
      id: 'tl-conversation',
      chapter: 'Chapitre 02',
      title: 'Our first conversation',
      dateLabel: 'Editable date',
      description:
        'Save the memory of our first real conversation here — the laugh that broke the ice, the words that felt effortless, and how naturally time slipped away.',
      quote: '“With you, silence and laughter feel equally like home.”',
      icon: 'message',
      tone: 'rose',
    },
    {
      id: 'tl-special',
      chapter: 'Chapitre 03',
      title: 'The moment you became special',
      dateLabel: 'Editable date',
      description:
        'Hold space for the gentle turning point when ordinary afternoons began glowing a little brighter simply because you were there.',
      quote: '“Mon cœur, you make ordinary days feel magical.”',
      icon: 'heart',
      tone: 'violet',
    },
    {
      id: 'tl-memories',
      chapter: 'Chapitre 04',
      title: 'Our favourite memories',
      dateLabel: 'Always growing',
      description:
        'Gather the small moments that still make you smile — quiet evening talks, shared songs, and every gentle memory we keep collecting.',
      quote: '“Tu es mon petit bonheur.”',
      icon: 'camera',
      tone: 'rose',
    },
    {
      id: 'tl-anniversary',
      chapter: 'Chapitre 05',
      title: 'Our anniversary',
      dateLabel: '25 October 2026',
      description:
        'The date glowing at the center of this universe — marking every second we have treasured and every quiet tomorrow still to come.',
      quote: '“Je t’aime, pour toujours.”',
      icon: 'calendar',
      tone: 'lavender',
    },
    {
      id: 'tl-dreams',
      chapter: 'Chapitre 06',
      title: 'Our future dreams',
      dateLabel: 'Still unfolding',
      description:
        'All the skylines we have yet to watch, the places waiting for our footsteps, and the gentle life we will shape side by side.',
      quote: '“À jamais, toi et moi.”',
      icon: 'moon',
      tone: 'violet',
    },
  ],
  dailySurprises: [
    {
      id: 'ds-1',
      title: 'Favourite Coincidence',
      message:
        'You’re my favourite little coincidence — the sweetest turn the sky ever quietly arranged for me.',
      compliment: 'Tu es ma personne préférée, effortlessly.',
      category: 'Petit mot',
    },
    {
      id: 'ds-2',
      title: 'Ordinary Magic',
      message:
        'Mon cœur, you make ordinary days feel magical. Even the quietest afternoon softens the moment I think of you.',
      compliment: 'Take a slow breath today, ma chérie — you are deeply cherished.',
      category: 'Douceur',
    },
    {
      id: 'ds-3',
      title: 'Beneath a Thousand Stars',
      message:
        'Somewhere between a thousand stars, I found my favourite one. Mon étoile, you glow without even trying.',
      compliment: 'Even the moon gets jealous of how much I adore you.',
      category: 'Mon étoile',
    },
    {
      id: 'ds-4',
      title: 'All the Little Tomorrows',
      message:
        'Je t’aime, not just today, but in all the little tomorrows — the sleepy mornings, quiet tea talks, and gentle years ahead.',
      compliment: 'Pour toujours feels wonderfully short with you.',
      category: 'Promesse',
    },
    {
      id: 'ds-5',
      title: 'Calm in the Noise',
      message:
        'You’re my calm in a noisy universe. Talking to you feels like opening a window to cool lavender twilight.',
      compliment: 'Your softness is my favourite place to rest.',
      category: 'Sérénité',
    },
    {
      id: 'ds-6',
      title: 'À Jamais',
      message:
        'À jamais, toi et moi — two quiet hearts choosing warmth, patience, and laughter over and over again.',
      compliment: 'La plus belle chose de ma vie is loving you.',
      category: 'Éternité',
    },
    {
      id: 'ds-7',
      title: 'Moonlight Confession',
      message:
        'Even the moon gets jealous of how much I adore you — though honestly, I think it understands why.',
      compliment: 'Ma belle, your smile turns the evening soft.',
      category: 'Clair de lune',
    },
    {
      id: 'ds-8',
      title: 'Mon Petit Bonheur',
      message:
        'Tu es mon petit bonheur — the small, bright joy woven into every ordinary hour of my life.',
      compliment: 'Never doubt how deeply you matter, Zarnish.',
      category: 'Bonheur',
    },
    {
      id: 'ds-9',
      title: 'Quiet Pride',
      message:
        'I notice the grace in how you care, the strength in how you keep going, and the kindness you carry everywhere.',
      compliment: 'You are far more wonderful than you ever realize, ma chérie.',
      category: 'Tendresse',
    },
    {
      id: 'ds-10',
      title: 'No Matter Where',
      message:
        'In a room filled with voices, my heart still listens for yours first. In every lifetime, I would still look for you.',
      compliment: 'Mon amour, you are home to me.',
      category: 'Toujours',
    },
    {
      id: 'ds-11',
      title: 'A Gentle Hold',
      message:
        'Close your eyes for a second and keep this note as a quiet hug — warm, patient, and without a single rush.',
      compliment: 'Un câlin pour toi, whenever you need one.',
      category: 'Chaleur',
    },
    {
      id: 'ds-12',
      title: 'My CUTU Moment',
      message:
        'Just one playful reminder hidden among the poetry: you really are the sweetest little thing in my entire galaxy, My CUTU.',
      compliment: 'Je t’aime, mon cœur. 💜',
      category: 'Clin d’œil',
    },
  ],
  coupons: [
    {
      id: 'coupon-hug',
      title: 'One unlimited virtual hug',
      subtitle: 'Un câlin infini',
      description:
        'Claim anytime for a slow, warm, zero-time-limit hug whenever you miss me or want a little comfort.',
      validity: 'Unlimited warmth · Never expires',
      tone: 'rose',
      icon: 'hug',
    },
    {
      id: 'coupon-date',
      title: 'One cute date night',
      subtitle: 'Soirée romantique',
      description:
        'Soft lights, sweet desserts, a quiet drive, or stargazing side by side — planned around whatever brings you joy.',
      validity: 'Valid anytime you choose',
      tone: 'lavender',
      icon: 'date',
    },
    {
      id: 'coupon-talk',
      title: 'One long romantic conversation',
      subtitle: 'Cœur à cœur',
      description:
        'Distraction-free late-night talk where we trade dreams, quiet stories, and every thought lingering in your heart.',
      validity: 'No clock · Just toi et moi',
      tone: 'violet',
      icon: 'chat',
    },
    {
      id: 'coupon-surprise',
      title: 'One special surprise',
      subtitle: 'Douce surprise',
      description:
        'A thoughtful little keepsake chosen to brighten your eyes — flowers, handwritten notes, or something sweet.',
      validity: 'Prepared with extra love',
      tone: 'rose',
      icon: 'gift',
    },
    {
      id: 'coupon-attention',
      title: 'One day of unlimited attention',
      subtitle: 'Pour ma belle',
      description:
        'Uninterrupted presence, fast replies, gentle compliments, and an entire day centered quietly on you.',
      validity: 'A full day, just for you',
      tone: 'lavender',
      icon: 'star',
    },
    {
      id: 'coupon-kiss',
      title: 'One forehead kiss',
      subtitle: 'Douce promesse',
      description:
        'The softest promise meant to whisper: you are safe, you are cherished, and I am right here, mon amour.',
      validity: 'Instant serenity guaranteed',
      tone: 'violet',
      icon: 'kiss',
    },
  ],
};

export const DEFAULT_BUCKET_SEEDS: Array<
  Pick<BucketListItem, 'title' | 'category' | 'completed' | 'addedBy'>
> = [
  {
    title: 'Watch the stars together',
    category: 'romance',
    completed: false,
    addedBy: 'owner',
  },
  {
    title: 'Have a romantic date',
    category: 'romance',
    completed: false,
    addedBy: 'owner',
  },
  {
    title: 'Take cute pictures',
    category: 'memories',
    completed: false,
    addedBy: 'owner',
  },
  {
    title: 'Travel somewhere beautiful',
    category: 'travel',
    completed: false,
    addedBy: 'owner',
  },
  {
    title: 'Celebrate anniversaries',
    category: 'milestone',
    completed: false,
    addedBy: 'owner',
  },
  {
    title: 'Make unforgettable memories',
    category: 'memories',
    completed: false,
    addedBy: 'owner',
  },
];

export const DEFAULT_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-dramatic',
    question: 'Who gets a little more dramatic over the tiniest moment?',
    options: [
      {
        label: 'Definitely Zarnish',
        points: 'a',
        reaction: 'Poetically dramatic — and somehow effortlessly endearing.',
      },
      {
        label: 'Definitely her girlfriend',
        points: 'b',
        reaction: 'Guilty — the best love stories deserve a touch of cinema.',
      },
      {
        label: 'Both of us, equally',
        points: 'both',
        reaction: 'Two hopeless romantics sharing one soft heart.',
      },
      {
        label: 'We plead the fifth',
        points: 'tie',
        reaction: 'A very diplomatic choice, ma chérie.',
      },
    ],
  },
  {
    id: 'q-iloveyou',
    question: 'Who whispers “Je t’aime” first?',
    options: [
      {
        label: 'Zarnish does',
        points: 'a',
        reaction: 'Every time you say it first, the room gets a little quieter.',
      },
      {
        label: 'Her girlfriend does',
        points: 'b',
        reaction: 'Holding it in for more than five minutes is impossible.',
      },
      {
        label: 'At the exact same heartbeat',
        points: 'both',
        reaction: 'Mon cœur, that is genuine magic.',
      },
      {
        label: 'Whoever misses the other first',
        points: 'tie',
        reaction: 'Which honestly tends to be instantly.',
      },
    ],
  },
  {
    id: 'q-baby',
    question: 'Who secretly melts faster when craving extra affection?',
    options: [
      {
        label: 'Zarnish (deserves instant hugs)',
        points: 'a',
        reaction: 'Un câlin pour toi — always on standby.',
      },
      {
        label: 'Her girlfriend (quiet softie)',
        points: 'b',
        reaction: 'Completely true, especially on quiet evenings.',
      },
      {
        label: 'We take gentle turns',
        points: 'both',
        reaction: 'The sweetest partnership imaginable.',
      },
      {
        label: 'Neither (a lovely little lie)',
        points: 'tie',
        reaction: 'Even the stars smiled at that answer.',
      },
    ],
  },
  {
    id: 'q-misses',
    question: 'Who misses the other five minutes after saying goodnight?',
    options: [
      {
        label: 'Zarnish does',
        points: 'a',
        reaction: 'Rest easy — I am already smiling thinking of you right back.',
      },
      {
        label: 'Her girlfriend does',
        points: 'b',
        reaction: 'Already rereading our last message under the covers.',
      },
      {
        label: 'A permanent tie',
        points: 'both',
        reaction: 'Missing each other under the very same moon.',
      },
      {
        label: 'We never manage a short goodbye',
        points: 'tie',
        reaction: '“Five more minutes” always turns into an hour.',
      },
    ],
  },
  {
    id: 'q-smile',
    question: 'Who makes the other smile at the most unexpected moment?',
    options: [
      {
        label: 'Zarnish, without even trying',
        points: 'a',
        reaction: 'One laugh from you and keeping a straight face is impossible.',
      },
      {
        label: 'Her girlfriend with quiet jokes',
        points: 'b',
        reaction: 'Worth it every single time your eyes light up.',
      },
      {
        label: 'Dangerous duo together',
        points: 'both',
        reaction: 'Zero seriousness survives when we talk.',
      },
      {
        label: 'Our inside jokes win',
        points: 'tie',
        reaction: 'A private little language just entre toi et moi.',
      },
    ],
  },
  {
    id: 'q-clingy',
    question: 'Who saves sweet quotes and songs just to share later?',
    options: [
      {
        label: 'Zarnish’s quiet archive',
        points: 'a',
        reaction: 'Keep sending every single one — they brighten my whole day.',
      },
      {
        label: 'Her girlfriend’s camera roll',
        points: 'b',
        reaction: 'Every soft melody reminds me of you, mon amour.',
      },
      {
        label: 'Both phones are full of us',
        points: 'both',
        reaction: 'Little keepsakes gathered along the way.',
      },
      {
        label: 'Well, this universe exists...',
        points: 'tie',
        reaction: 'Fair point — point goes to the hopeless romantic.',
      },
    ],
  },
];

export const DEFAULT_GALLERY_PHOTOS: PhotoItem[] = [
  {
    id: 'seed-wisteria',
    url: '/src/assets/images/memory_wisteria_walk_1797572573645.jpg',
    title: 'Sous les glycines',
    caption: 'A soft twilight corner waiting for our real memories.',
    description:
      'Add photographs straight from your phone gallery to fill this wall with us, à jamais.',
    dateLabel: 'Keepsake Frame',
  },
  {
    id: 'seed-stargazing',
    url: '/src/assets/images/memory_stargazing_picnic_1797572571259.jpg',
    title: 'Sous les étoiles',
    caption: 'Somewhere between a thousand stars, I found my favourite one.',
    description:
      'Warm conversations, lavender skies, and every quiet night still waiting for us.',
    dateLabel: 'Starry Night',
  },
  {
    id: 'seed-letters',
    url: '/src/assets/images/memory_love_letters_1797572574115.jpg',
    title: 'Roses et lettres',
    caption: 'Words kept softly for you, ma chérie.',
    description:
      'Tap Add Photo above to frame your favourite snapshots, smiles, and little adventures.',
    dateLabel: 'Douce pensée',
  },
  {
    id: 'seed-lake',
    url: '/src/assets/images/memory_moonlit_lake_1797572571664.jpg',
    title: 'Clair de lune',
    caption: 'Calm waters glowing quietly in rose and lavender moonlight.',
    description:
      'Here is to every sunset and gentle morning still waiting ahead of us.',
    dateLabel: 'Pour toujours',
  },
];

export const GENERATED_ASSETS = {
  heroMoonBg: '/src/assets/images/galaxy_moon_hero_bg_1797659894224.jpg',
  storyLanterns: '/src/assets/images/love_story_moonlight_couple_1797659893561.jpg',
  envelopeFlatlay: '/src/assets/images/dreamy_envelope_galaxy_seal_1797659896424.jpg',
  finaleFireworks: '/src/assets/images/finale_starry_fireworks_sky_1797659897567.jpg',
};

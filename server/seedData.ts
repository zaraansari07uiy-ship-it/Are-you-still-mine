export interface SeedReason365 {
  id: string;
  number: number;
  text: string;
  frenchTag?: string;
}

export interface UniverseConfig {
  messages: {
    welcomeKicker: string;
    welcomeHeadline: string;
    welcomeDescription: string;
    welcomeQuote: string;
    loveLetterTitle: string;
    loveLetterSalutation: string;
    loveLetterParagraphs: string[];
    loveLetterSignature: string;
    hugMessage: string;
    kissMessage: string;
    kissTranslation: string;
  };
  dailySurprises: Array<{
    id: string;
    title: string;
    note: string;
    compliment: string;
    frenchPhrase: string;
    frenchTranslation: string;
  }>;
  coupons: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    promiseDetail: string;
    tone: 'lavender' | 'blush' | 'ivory';
    redeemedAt: string | null;
    redeemedNote: string;
  }>;
  galaxyStars: Array<{
    id: string;
    title: string;
    category: 'memory' | 'compliment' | 'note' | 'photo';
    message: string;
    frenchPhrase?: string;
    frenchTranslation?: string;
    photoUrl?: string;
    constellation: string;
    x: number;
    y: number;
    tone: 'lavender' | 'blush' | 'ivory';
  }>;
  quizQuestions: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    cuteFeedback: string;
  }>;
  reasons365: SeedReason365[];
  futureLetter: {
    title: string;
    subtitle: string;
    salutation: string;
    paragraphs: string[];
    signature: string;
    postscript: string;
  };
  duaSection: {
    title: string;
    subtitle: string;
    openingPhrase: string;
    prayers: string[];
    closingAmeen: string;
  };
  photoBoothConfig: {
    title: string;
    subtitle: string;
    defaultCaption: string;
    stickers: Array<{
      id: string;
      label: string;
      icon: 'heart' | 'sparkle' | 'flower' | 'crown' | 'star' | 'text';
      text?: string;
      color: string;
    }>;
  };
  updatedAt: string;
}

const FRENCH_TAGS = [
  'Mon amour · My love',
  'Ma chérie · My darling',
  'Mon cœur · My heart',
  'Ma princesse · My princess',
  'Ma belle · My beautiful',
  'Mon trésor · My treasure',
  'Ma douce · My sweet',
  "Je t'aime · I love you",
  'Pour toujours · Forever',
  'Mon étoile · My star',
];

const CURATED_CORE_REASONS: string[] = [
  'The way your eyes brighten whenever you talk about something close to your heart.',
  'How effortlessly you turn an ordinary afternoon into a cherished keepsake.',
  'Your gentle voice that calms every noisy corner of my mind.',
  'The kindness you carry toward everyone around you without ever expecting praise.',
  'The way you laugh softly right before a sweet joke finishes.',
  'How safe, understood, and at home I feel whenever I am talking with you, Zarnish.',
  'Your graceful patience even on days when everything feels busy.',
  'The warmth in how you care about the smallest details in the people you love.',
  'How every message from My CUTU feels like opening a sunlit window.',
  'The way your smile lingers in my thoughts long after we say goodnight.',
  'Your quiet strength whenever life asks a little more of you.',
  'How naturally you bring softness and peace into every conversation.',
  'The sincerity behind every sweet wish you speak.',
  'The adorable way you get excited over little surprises and thoughtful gestures.',
  'How you remind me to slow down and notice the gentle beauty in small moments.',
  'Your loyal, steady heart that makes trust feel effortless.',
  'The way you listen with full attention and genuine empathy.',
  'How every dream about the future looks warmer because you are in it.',
  'Your soft elegance—never loud, always unforgettable.',
  'The joy of sharing inside jokes that belong only to the two of us.',
  'How proud I feel simply knowing you and watching you shine.',
  'Your tenderness when someone you care about is having a heavy day.',
  'The way your presence makes silence feel comfortable instead of empty.',
  'How thoughtfully you remember tiny details others would overlook.',
  'Because loving you feels peaceful, honest, and deeply right.',
];

const REASON_OPENINGS = [
  'Because of',
  'I adore',
  'My heart smiles at',
  'I cherish',
  'I fall a little deeper for',
  'I am endlessly grateful for',
  'Nothing compares to',
  'Every day I notice',
  'I love',
  'I treasure',
  'There is pure magic in',
  'My favorite comfort is',
  'You shine brightest in',
  'I keep forever in mind',
  'So much beauty lives in',
];

const REASON_SUBJECTS = [
  'the soft warmth of your smile on quiet mornings',
  'how tenderly you say hello like you truly missed me',
  'the way you care for your loved ones with sincere devotion',
  'your thoughtful heart that notices when someone needs comfort',
  'the calm light you bring into my busiest evenings',
  'your expressive eyes that tell whole stories without a single word',
  'the sweet way you celebrate tiny everyday victories',
  'your gentle sense of humor that lifts my spirit right away',
  'how beautifully you balance kindness and quiet confidence',
  'the honesty you bring to every promise and conversation',
  'your soft encouragement whenever I am chasing a difficult goal',
  'the effortless grace with which you carry yourself every day',
  'how listening to your voice feels like resting beneath lavender skies',
  'the joyful sparkle you have when you talk about your favorite things',
  'your willingness to grow together with patience and respect',
  'the delicate care you put into making memories meaningful',
  'how comforting it feels to share both big dreams and quiet thoughts with you',
  'your unshakable warmth even when the weather outside feels cold',
  'the way you make me want to become a gentler, better person every day',
  'how precious every minute feels when we are talking late at night',
  'your soft-hearted compassion for every creature and small joy',
  'the sweet rhythm of your laughter that stays with me all week',
  'your radiant soul that outshines every star in our little universe',
  'the simple peace of knowing you are praying for good things for us too',
  'how uniquely, wonderfully you are yourself—my dearest Zarnish',
];

const REASON_CLOSINGS = [
  '— a blessing I thank Allah for every day.',
  '— my favorite part of this fairytale.',
  ', My CUTU.',
  'more than words on cream paper could ever hold.',
  'in every season still ahead of us.',
  'and how deeply it warms my heart.',
  'with a sweetness that never fades.',
  ', ma princesse.',
  'every single day without exception.',
  ', pour toujours.',
];

export function generate365Reasons(): SeedReason365[] {
  const list: SeedReason365[] = [];
  const usedTexts = new Set<string>();

  for (const text of CURATED_CORE_REASONS) {
    const idx = list.length;
    usedTexts.add(text);
    list.push({
      id: `reason-${idx + 1}`,
      number: idx + 1,
      text,
      frenchTag: FRENCH_TAGS[idx % FRENCH_TAGS.length],
    });
  }

  // Deterministic, varied, non-repeating generation up to 365 unique reasons
  let cursor = 0;
  while (list.length < 365) {
    const a = REASON_OPENINGS[cursor % REASON_OPENINGS.length];
    const b =
      REASON_SUBJECTS[Math.floor(cursor / REASON_OPENINGS.length) % REASON_SUBJECTS.length];
    const c =
      REASON_CLOSINGS[
        Math.floor(cursor / (REASON_OPENINGS.length * 2)) % REASON_CLOSINGS.length
      ];
    const candidate = `${a} ${b}${c.startsWith(',') || c.startsWith('—') ? ` ${c}` : ` ${c}`}`
      .replace(/\s+,/g, ',')
      .replace(/\s+/g, ' ')
      .trim();

    if (!usedTexts.has(candidate)) {
      usedTexts.add(candidate);
      const idx = list.length;
      list.push({
        id: `reason-${idx + 1}`,
        number: idx + 1,
        text: candidate,
        frenchTag: FRENCH_TAGS[idx % FRENCH_TAGS.length],
      });
    }
    cursor += 1;
  }

  return list;
}

export function createDefaultUniverseSeed(): UniverseConfig {
  return {
    messages: {
      welcomeKicker: 'A Fairytale Diary · For Zarnish',
      welcomeHeadline: 'A Little Universe for My CUTU',
      welcomeDescription:
        'Welcome to your own dreamy ivory, lavender, and blush-pink diary, Zarnish—filled with handwritten love letters, glowing constellations, 365 reasons, wish stars, love coupons, and secret keepsakes made exclusively for you, mon amour.',
      welcomeQuote:
        '“Every gentle page of this fairytale belongs to you, Zarnish — pour toujours.”',
      loveLetterTitle: 'A Love Letter Sealed in Blush & Lavender',
      loveLetterSalutation: 'My dearest Zarnish (Ma chérie),',
      loveLetterParagraphs: [
        'If I could gather every soft blush morning, gentle lavender breeze, and quiet wish in the world, I would fold them into these pages just so you could see how deeply you are cherished, mon cœur.',
        'Every day with you feels like opening my favorite fairytale diary—tender, unhurried, and softly glowing. Thank you for being my comfort, my laughter, and My CUTU in every season.',
        'Whenever you want a reminder of how much you mean to me, come back to these pages tucked inside your own little dream, je t’aime.',
      ],
      loveLetterSignature: 'Forever yours, mon trésor — with all my heart',
      hugMessage:
        "Sending you the biggest hug, My CUTU. If I were there, I'd never let you go.",
      kissMessage: 'Un bisou pour ma princesse! 😚',
      kissTranslation: 'A sweet little kiss for my princess',
    },
    dailySurprises: [
      {
        id: 'ds-1',
        title: 'Morning Softness Note',
        note: 'No matter what today brings, Zarnish, you carry a quiet light that makes everything around you softer and kinder.',
        compliment: 'Your smile is the prettiest sunrise in our entire little universe.',
        frenchPhrase: 'Mon amour',
        frenchTranslation: 'My love',
      },
      {
        id: 'ds-2',
        title: 'Pocket Full of Peace',
        note: 'Take a deep, gentle breath today, Cutu. Remember that you are deeply cherished even in the smallest, quietest hours.',
        compliment: 'Your gentle patience and warm heart make you truly rare.',
        frenchPhrase: 'Ma chérie',
        frenchTranslation: 'My darling',
      },
      {
        id: 'ds-3',
        title: 'Starlight Reminder',
        note: 'If you ever wonder how much space you hold in my thoughts, look up at the evening sky—every bright star feels like a note with your name.',
        compliment: 'You bring effortless grace to every single moment you touch.',
        frenchPhrase: 'Mon étoile',
        frenchTranslation: 'My star',
      },
      {
        id: 'ds-4',
        title: 'Heartbeat Keep',
        note: 'You do not ever have to earn love by doing anything extraordinary; simply being yourself is already more than enough.',
        compliment: 'Your kindness reaches people in ways you never even realize.',
        frenchPhrase: 'Mon cœur',
        frenchTranslation: 'My heart',
      },
      {
        id: 'ds-5',
        title: 'Blossom Promise',
        note: 'I cannot wait for all the slow walks, warm cups of tea, and sunlit conversations still waiting ahead of us.',
        compliment: 'Every laugh of yours sounds like home to me.',
        frenchPhrase: 'Ma princesse',
        frenchTranslation: 'My princess',
      },
      {
        id: 'ds-6',
        title: 'Golden Dusk Note',
        note: 'When a day feels long, remember you have someone cheering softly for your happiness in every prayer and every wish.',
        compliment: 'Your resilience and softness together are breathtaking.',
        frenchPhrase: 'Ma belle',
        frenchTranslation: 'My beautiful',
      },
      {
        id: 'ds-7',
        title: 'Velvet Keepsake',
        note: 'Some treasures are kept in jewelry boxes; my favorite treasure is simply knowing your heart and sharing life with you.',
        compliment: 'You make ordinary Tuesday evenings feel like fairy tales.',
        frenchPhrase: 'Mon trésor',
        frenchTranslation: 'My treasure',
      },
      {
        id: 'ds-8',
        title: 'Sweet Whisper',
        note: 'Your gentleness never goes unnoticed, Zarnish. Thank you for bringing such tenderness into my world.',
        compliment: 'You are my calmest thought and my happiest hello.',
        frenchPhrase: 'Ma douce',
        frenchTranslation: 'My sweet',
      },
      {
        id: 'ds-9',
        title: 'Three Little Words',
        note: 'Every version of tomorrow looks brighter when I imagine sharing the journey side by side with My CUTU.',
        compliment: 'Your heart is pure ivory, lavender, and warm rose light.',
        frenchPhrase: "Je t'aime",
        frenchTranslation: 'I love you',
      },
      {
        id: 'ds-10',
        title: 'Timeless Vow',
        note: 'Through every milestone, countdown, and quiet celebration, my favorite place will always be right beside you.',
        compliment: 'You are loved beyond measure today and always.',
        frenchPhrase: 'Pour toujours',
        frenchTranslation: 'Forever',
      },
    ],
    coupons: [
      {
        id: 'coupon-hugs',
        title: 'Unlimited Warm Hugs',
        category: 'Always Valid',
        description:
          'Redeemable anytime—morning, midnight, happy days, or tired evenings—for the longest, warmest hug with zero time limit.',
        promiseDetail: 'Valid forever · Never expires',
        tone: 'blush',
        redeemedAt: null,
        redeemedNote: '',
      },
      {
        id: 'coupon-date',
        title: 'Dreamy Fairytale Date Night',
        category: 'Special Date',
        description:
          'Your choice of cozy dinner, scenic drive, dessert café, or stargazing picnic—planned completely around whatever makes Cutu smile.',
        promiseDetail: 'Includes favorite dessert & flowers',
        tone: 'lavender',
        redeemedAt: null,
        redeemedNote: '',
      },
      {
        id: 'coupon-time',
        title: 'Uninterrupted Quality Time',
        category: 'Quality Time',
        description:
          'Phones down, zero distractions—just us talking, laughing, watching a favorite movie, or walking beneath the evening sky.',
        promiseDetail: '100% presence guaranteed',
        tone: 'ivory',
        redeemedAt: null,
        redeemedNote: '',
      },
      {
        id: 'coupon-surprise',
        title: 'Cute Mystery Surprise',
        category: 'Sweet Treat',
        description:
          'Redeem this for a spontaneous handwritten note, flowers, or your favorite comfort treat delivered just because you deserve it.',
        promiseDetail: 'Signed with love, Mon amour',
        tone: 'blush',
        redeemedAt: null,
        redeemedNote: '',
      },
      {
        id: 'coupon-listen',
        title: 'Extra Patience & Soft Listening',
        category: 'Personal Promise',
        description:
          'Whenever a day feels overwhelming, redeem this for calm listening, gentle reassurance, and a peaceful shoulder to lean on.',
        promiseDetail: 'With tenderness · Ma douce',
        tone: 'lavender',
        redeemedAt: null,
        redeemedNote: '',
      },
      {
        id: 'coupon-wish',
        title: 'One Special Wish Granted',
        category: 'Royal Privilege',
        description:
          'Pick anything sweet your heart wants—a late-night snack run, a long voice call, or a planned adventure together.',
        promiseDetail: 'Exclusively for Ma princesse',
        tone: 'ivory',
        redeemedAt: null,
        redeemedNote: '',
      },
    ],
    galaxyStars: [
      {
        id: 'star-wisteria',
        title: 'Under the Lavender Vines',
        category: 'photo',
        message:
          'Even an ordinary evening feels like a scene from a storybook whenever I imagine walking beside you beneath violet blossoms.',
        frenchPhrase: 'Mon amour',
        frenchTranslation: 'My love',
        photoUrl: '/src/assets/images/memory_wisteria_walk_1797572573645.jpg',
        constellation: 'Lyra of Blush',
        x: 18,
        y: 28,
        tone: 'lavender',
      },
      {
        id: 'star-stargazing',
        title: 'Stargazing & Warm Tea',
        category: 'photo',
        message:
          'A million stars overhead, yet your quiet laughter is still the brightest warmth in my entire sky.',
        frenchPhrase: 'Mon étoile',
        frenchTranslation: 'My star',
        photoUrl: '/src/assets/images/memory_stargazing_picnic_1797572571259.jpg',
        constellation: 'Lyra of Blush',
        x: 34,
        y: 20,
        tone: 'blush',
      },
      {
        id: 'star-compliment-1',
        title: 'Your Soft Kindness',
        category: 'compliment',
        message:
          'You carry a rare kind of grace, Zarnish—gentle in how you speak, thoughtful in how you care, and luminous in how you love.',
        frenchPhrase: 'Ma belle',
        frenchTranslation: 'My beautiful',
        constellation: 'Crown of Cutu',
        x: 52,
        y: 34,
        tone: 'ivory',
      },
      {
        id: 'star-letters',
        title: 'Lilac Roses & Notes',
        category: 'photo',
        message:
          'If I saved every note I wanted to write to My CUTU, they would fill a sky full of paper stars.',
        frenchPhrase: 'Ma chérie',
        frenchTranslation: 'My darling',
        photoUrl: '/src/assets/images/memory_love_letters_1797572574115.jpg',
        constellation: 'Crown of Cutu',
        x: 68,
        y: 22,
        tone: 'blush',
      },
      {
        id: 'star-note-1',
        title: 'My Favorite Safe Harbor',
        category: 'note',
        message:
          'With you, there is never a need to pretend or rush. Being close to your heart feels like stepping into still evening light.',
        frenchPhrase: 'Mon cœur',
        frenchTranslation: 'My heart',
        constellation: 'Crown of Cutu',
        x: 82,
        y: 36,
        tone: 'lavender',
      },
      {
        id: 'star-lake',
        title: 'Moonlit Horizon',
        category: 'photo',
        message:
          'Calm waters reflecting ivory moons and blush twilight—a quiet promise of every peaceful year waiting for us.',
        frenchPhrase: 'Pour toujours',
        frenchTranslation: 'Forever',
        photoUrl: '/src/assets/images/memory_moonlit_lake_1797572571664.jpg',
        constellation: 'Horizon Heart',
        x: 26,
        y: 66,
        tone: 'ivory',
      },
      {
        id: 'star-compliment-2',
        title: 'Your Unforgettable Smile',
        category: 'compliment',
        message:
          'One genuine smile from My CUTU turns even the heaviest afternoon into soft pink daylight.',
        frenchPhrase: 'Ma douce',
        frenchTranslation: 'My sweet',
        constellation: 'Horizon Heart',
        x: 47,
        y: 72,
        tone: 'blush',
      },
      {
        id: 'star-note-2',
        title: 'October 25th Star',
        category: 'memory',
        message:
          'Our milestone date shines right at the heart of this constellation—marking every chapter we have lived and every dream to come.',
        frenchPhrase: "Je t'aime",
        frenchTranslation: 'I love you',
        constellation: 'Horizon Heart',
        x: 73,
        y: 68,
        tone: 'lavender',
      },
    ],
    quizQuestions: [
      {
        id: 'quiz-1',
        question: 'What is our special milestone anniversary date celebrated across this little universe?',
        options: ['14 February 2026', '25 October 2026', '10 December 2026', '1 January 2027'],
        correctIndex: 1,
        cuteFeedback: 'Yes! 25 October 2026 — our cherished date, Mon amour.',
      },
      {
        id: 'quiz-2',
        question: 'What is the sweetest affectionate nickname this whole fairytale diary is dedicated to?',
        options: ['My CUTU', 'Sunshine Bear', 'Starlight Kid', 'Rosebud'],
        correctIndex: 0,
        cuteFeedback: 'Of course! Everything here belongs to Zarnish, My CUTU.',
      },
      {
        id: 'quiz-3',
        question: 'Which three dreamy shades weave together Zarnish’s fairytale world?',
        options: [
          'Neon green & obsidian',
          'Warm Ivory, Pastel Lavender & Blush Pink',
          'Cobalt blue & bright orange',
          'Charcoal gray & silver',
        ],
        correctIndex: 1,
        cuteFeedback: 'Spot on, Ma belle — 50% ivory, 25% lavender, and 25% blush pink.',
      },
      {
        id: 'quiz-4',
        question: 'What does the French phrase "Je t’aime, pour toujours" mean?',
        options: [
          'Good morning, sunshine',
          'See you tomorrow afternoon',
          'I love you, forever',
          'Sweet dreams tonight',
        ],
        correctIndex: 2,
        cuteFeedback: 'Oui, mon cœur! "Je t’aime, pour toujours" means I love you, forever.',
      },
      {
        id: 'quiz-5',
        question: 'What 6-digit secret passcode unlocks our private Secret Vault?',
        options: ['123456', '251026', '102526', '202625'],
        correctIndex: 1,
        cuteFeedback: '251026 — our special day tucked gently into six digits!',
      },
      {
        id: 'quiz-6',
        question: 'What is the most important promise inside A Letter From Our Future?',
        options: [
          'Growing together with kindness, respect, and beautiful memories',
          'Never drinking tea after sunset',
          'Collecting only stamps from postcards',
          'Always waking up at 5 AM sharp',
        ],
        correctIndex: 0,
        cuteFeedback: 'Always kindness, respect, and building a joyful life side by side.',
      },
    ],
    reasons365: generate365Reasons(),
    futureLetter: {
      title: 'A Letter From Our Future',
      subtitle: 'Written for all the quiet, sunlit years still waiting for us',
      salutation: 'Dearest Zarnish (Ma douce · Pour toujours),',
      paragraphs: [
        'Close your eyes for a moment and picture us years from now—sitting together over warm cups of tea after a full, peaceful day, smiling at how far our story has carried us.',
        'I pray our future is built slowly and gently: rooted in kindness during busy seasons, deep respect in every conversation, patience when life feels uncertain, and laughter over the smallest everyday things.',
        'I want to cheer for every dream you carry, protect your peace whenever the world feels heavy, and keep building beautiful memories—big adventures and quiet Sunday mornings alike.',
        'Thank you for walking toward tomorrow with me, My CUTU. Whatever awaits us ahead, my hand and my heart remain gratefully yours.',
      ],
      signature: "With endless love and hope — Je t'aime, Mon trésor",
      postscript: 'P.S. Save this page for every future anniversary we celebrate together.',
    },
    duaSection: {
      title: 'A Little Dua for Us',
      subtitle: 'Quiet prayers from the heart for peace, barakah, and light together',
      openingPhrase: 'Ya Allah, You know every silent hope inside our hearts...',
      prayers: [
        'Ya Allah, bless Zarnish with lasting happiness, gentle peace of heart, vibrant health, and comfort in every step she takes.',
        'Ya Allah, place barakah, warmth, and tranquility between us, and guide us always toward what is good, noble, and pleasing to You.',
        'Grant us hearts filled with kindness, patience, gratitude, and mutual respect—so we may become a source of serenity and goodness for one another.',
        'Protect our bond from hardship, brighten our future with righteous joy, and write for us a life rich with love, harmony, and Your endless mercy. Ameen.',
      ],
      closingAmeen: 'Ameen · May every gentle prayer rise with light',
    },
    photoBoothConfig: {
      title: 'Cutu’s Fairytale Photo Booth',
      subtitle:
        'Upload any snapshot from your phone, wrap it in ivory, lavender, or blush pink frames, decorate with stickers, and download your keepsake.',
      defaultCaption: 'My CUTU · Mon amour 💜',
      stickers: [
        { id: 'stk-heart-pink', label: 'Blush Heart', icon: 'heart', color: '#E89AB8' },
        { id: 'stk-heart-lav', label: 'Lavender Heart', icon: 'heart', color: '#9D81C4' },
        { id: 'stk-sparkle', label: 'Star Sparkle', icon: 'sparkle', color: '#D6A44B' },
        { id: 'stk-blossom', label: 'Blossom Petal', icon: 'flower', color: '#DDA8BE' },
        { id: 'stk-crown', label: 'Princesse Crown', icon: 'crown', color: '#80669F' },
        { id: 'stk-cutu', label: 'My CUTU', icon: 'text', text: 'My CUTU', color: '#80669F' },
        { id: 'stk-amour', label: 'Mon amour', icon: 'text', text: 'Mon amour', color: '#9C5C78' },
        { id: 'stk-jetaime', label: "Je t'aime", icon: 'text', text: "Je t'aime", color: '#6C528D' },
      ],
    },
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Divine Travel Nest Safaris — SEO layer for the tour (safari) pages
 *
 * One entry per tour slug. This file changes SEO only, never the tour copy:
 *   - title / description / keywords → written to each safari's `seo` field
 *     by `npm run safari:seo` (local db by default)
 *   - guides / destinations → read by the tour page at render time to build
 *     the "Plan this safari" internal-link block
 *
 * Rules (checked in tests/safari-seo.test.ts):
 *   - title ≤ 60 chars, keyword first, no brand (the layout appends
 *     "| Divine Travel Nest Safaris")
 *   - description 120–160 chars, starts with the primary keyword's wording,
 *     no prices (tour prices change; the page shows the live price)
 *   - keywords[0] is the primary keyword and is unique across tours, so two
 *     tours never compete for the same query
 *   - day counts only where the tour name/itinerary supports them
 *
 * Keyword sources: 00-SEO-Research-and-Content-Plan.md §4 and §7, plus the
 * existing keyword sets on each tour. Demand is qualitative (no tool data).
 */

export interface SafariSeoEntry {
  title: string
  description: string
  /** keywords[0] = primary (short/head) keyword; the rest are long-tail variants */
  keywords: string[]
  /** Blog post slugs (/african-travel-blog/<slug>), most relevant first */
  guides: string[]
  /** Destination pages as "<country>/<slug>" (/destinations/<country>/<slug>) */
  destinations: string[]
}

const NAIROBI_NP_GUIDES = [
  'nairobi-national-park-entry-fees-hours',
  'best-day-trips-from-nairobi',
  'nairobi-national-park-animals',
  'safari-during-nairobi-layover',
  'nairobi-national-park-distance-from-jkia',
  'best-hotels-in-nairobi-before-after-safari',
]

export const SAFARI_SEO: Record<string, SafariSeoEntry> = {
  // ─── Nairobi day tours ────────────────────────────────────────────────────
  'half-day-nairobi-national-park-safari': {
    title: 'Half Day Nairobi National Park Safari & Game Drive',
    description:
      'Half day Nairobi National Park safari: a guided morning or afternoon game drive for lions, rhinos and giraffes just minutes from the city. Ideal for layovers.',
    keywords: [
      'half day nairobi national park safari',
      'nairobi national park game drive',
      'nairobi national park tour',
      'nairobi layover safari',
      'safari near jkia',
      'nairobi city safari',
      'quick safari from nairobi',
    ],
    guides: NAIROBI_NP_GUIDES,
    destinations: ['kenya/nairobi-national-park', 'kenya/nairobi-city'],
  },
  'nairobi-national-park-half-day-tour-and-sheldrick-elephant-orphanage': {
    title: 'Nairobi National Park & Sheldrick Elephant Orphanage Tour',
    description:
      'Nairobi National Park game drive plus a visit to the Sheldrick Wildlife Trust elephant orphanage: lions, rhinos and orphaned baby elephants in one half day.',
    keywords: [
      'nairobi national park and sheldrick elephant orphanage tour',
      'sheldrick elephant orphanage tour',
      'david sheldrick wildlife trust visit',
      'elephant orphanage nairobi',
      'sheldrick elephant orphanage visiting hours',
      'nairobi national park half day tour',
      'nairobi half day tour',
    ],
    guides: [
      'nairobi-national-park-entry-fees-hours',
      'best-day-trips-from-nairobi',
      'nairobi-layover-things-to-do',
      'nairobi-national-park-animals',
      'family-safari-east-africa-guide',
    ],
    destinations: ['kenya/nairobi-national-park', 'kenya/nairobi-city'],
  },
  'full-day-nairobi-national-park-safari': {
    title: 'Full Day Nairobi National Park Safari | Private Tour',
    description:
      'Private full day Nairobi National Park safari from Nairobi, with more time on game drives for lions, black rhinos, giraffes and buffalo below the city skyline.',
    keywords: [
      'full day nairobi national park safari',
      'nairobi national park full day tour',
      'private nairobi national park tour',
      'one day safari nairobi',
      'nairobi national park rhinos',
      'nairobi national park game drive full day',
    ],
    guides: NAIROBI_NP_GUIDES,
    destinations: ['kenya/nairobi-national-park', 'kenya/nairobi-city'],
  },

  // ─── Day trips from Nairobi / the coast ──────────────────────────────────
  'amboseli-day-trip-from-nairobi': {
    title: 'Amboseli Day Trip from Nairobi | 1 Day Amboseli Safari',
    description:
      'Amboseli day trip from Nairobi: a full day of guided game drives among big elephant herds with Mount Kilimanjaro behind, back in Nairobi the same evening.',
    keywords: [
      'amboseli day trip from nairobi',
      '1 day amboseli safari',
      'amboseli one day tour',
      'nairobi to amboseli day trip',
      'amboseli national park day trip',
      'kilimanjaro view safari',
    ],
    guides: [
      'best-time-to-visit-amboseli',
      'best-day-trips-from-nairobi',
      'amboseli-vs-tsavo',
      'christmas-new-year-safari-kenya',
      'which-part-of-kenya-best-for-safari',
    ],
    destinations: ['kenya/amboseli-national-park'],
  },
  'ol-pejeta-conservancy-day-trip-from-nairobi': {
    title: 'Ol Pejeta Day Trip from Nairobi | Rhinos & Chimpanzees',
    description:
      'Ol Pejeta Conservancy day trip from Nairobi: Big Five game drives, endangered rhinos and the Sweetwaters Chimpanzee Sanctuary on a private full-day safari.',
    keywords: [
      'ol pejeta day trip from nairobi',
      'ol pejeta conservancy day trip',
      'ol pejeta conservancy tour',
      'sweetwaters chimpanzee sanctuary',
      'rhino safari kenya',
      'laikipia day trip',
    ],
    guides: [
      'ol-pejeta-conservancy-guide',
      'best-day-trips-from-nairobi',
      'private-conservancy-vs-national-park-kenya',
      'christmas-new-year-safari-kenya',
      'big-five-safari-in-kenya',
    ],
    destinations: ['kenya/ol-pejeta-conservancy'],
  },
  'tsavo-east-national-park-day-trip-from-diani-or-1-day-tsavo-east-safari': {
    title: 'Tsavo East Day Trip from Diani | 1 Day Tsavo East Safari',
    description:
      "One day Tsavo East safari from Diani Beach: game drives among Tsavo's red elephants, lions and buffalo, returning to your Diani hotel the same evening.",
    keywords: [
      'tsavo east day trip from diani',
      '1 day tsavo east safari',
      'day safari from diani',
      'tsavo east national park day trip',
      'diani beach safari',
      'tsavo red elephants',
    ],
    guides: [
      'tsavo-east-safari-from-diani',
      'amboseli-vs-tsavo',
      'best-beach-resorts-diani-beach-and-bush',
      'safari-vs-beach-holiday-east-africa',
    ],
    destinations: ['kenya/tsavo-east-national-park', 'kenya/diani-beach'],
  },
  'lake-naivasha-day-trip-from-nairobi-or-crescent-island-and-boat-safari': {
    title: 'Lake Naivasha Day Trip | Boat Ride & Crescent Island Walk',
    description:
      'Lake Naivasha day trip from Nairobi: a boat safari among hippos and birdlife, then a guided walk on Crescent Island past giraffes, zebras and wildebeest.',
    keywords: [
      'lake naivasha day trip from nairobi',
      'lake naivasha boat safari',
      'crescent island walking safari',
      'lake naivasha boat ride',
      'naivasha day tour',
      'day trip from nairobi',
    ],
    guides: [
      'lake-nakuru-vs-lake-naivasha-day-trip',
      'best-day-trips-from-nairobi',
      'easter-safari-kenya-2027',
      'christmas-new-year-safari-kenya',
    ],
    destinations: ['kenya/lake-naivasha'],
  },
  'lake-nakuru-national-park-day-trip': {
    title: 'Lake Nakuru Day Trip from Nairobi | Rhino & Flamingo Safari',
    description:
      "Lake Nakuru National Park day trip from Nairobi: game drives for black and white rhinos, flamingos, Rothschild's giraffes and lions, back by evening.",
    keywords: [
      'lake nakuru day trip from nairobi',
      'lake nakuru national park day trip',
      'lake nakuru rhino day trip',
      '1 day lake nakuru safari',
      'lake nakuru flamingos',
      'nakuru day tour',
    ],
    guides: [
      'lake-nakuru-vs-lake-naivasha-day-trip',
      'best-day-trips-from-nairobi',
      'big-five-safari-in-kenya',
      'best-kenya-safari-parks',
    ],
    destinations: ['kenya/lake-nakuru-national-park'],
  },

  // ─── Short Kenya safaris (2 days) ────────────────────────────────────────
  '2-days-lake-nakuru-and-naivasha-safari': {
    title: '2 Days Lake Nakuru & Naivasha Safari from Nairobi',
    description:
      '2 day Lake Nakuru and Lake Naivasha safari from Nairobi: rhinos and flamingos at Nakuru, then a Naivasha boat safari and a walk on Crescent Island.',
    keywords: [
      '2 days lake nakuru and naivasha safari',
      'lake nakuru and naivasha tour',
      '2 day safari from nairobi',
      'nakuru naivasha weekend safari',
      'rift valley lakes safari',
      'kenya weekend safari',
    ],
    guides: [
      'lake-nakuru-vs-lake-naivasha-day-trip',
      'easter-safari-kenya-2027',
      'christmas-new-year-safari-kenya',
    ],
    destinations: ['kenya/lake-nakuru-national-park', 'kenya/lake-naivasha'],
  },
  'amboseli-adventure': {
    title: 'Amboseli Safari Adventure | Elephants & Kilimanjaro Views',
    description:
      "Amboseli safari adventure from Nairobi: full days of game drives among Amboseli's big-tusked elephants with Mount Kilimanjaro behind, at a relaxed pace.",
    keywords: [
      'amboseli safari package',
      'amboseli national park safari',
      'amboseli safari from nairobi',
      'amboseli elephants',
      'kilimanjaro view safari kenya',
      'amboseli safari for families',
    ],
    guides: [
      'best-time-to-visit-amboseli',
      'amboseli-vs-tsavo',
      'family-friendly-safaris-in-kenya',
    ],
    destinations: ['kenya/amboseli-national-park'],
  },
  '2-days-tsavo-east-safari-from-diani-beach': {
    title: '2 Days Tsavo East Safari from Diani | Overnight Safari',
    description:
      "2 day Tsavo East safari from Diani Beach: game drives among Tsavo's red elephants, lions and buffalo with a night in the park, and fewer crowds than the Mara.",
    keywords: [
      '2 days tsavo east safari from diani',
      'tsavo east overnight safari',
      'tsavo east safari from diani',
      'beach and bush safari kenya',
      'mombasa to tsavo east safari',
      'coast safari kenya',
    ],
    guides: [
      'tsavo-east-safari-from-diani',
      'amboseli-vs-tsavo',
      'best-beach-resorts-diani-beach-and-bush',
      'safari-vs-beach-holiday-east-africa',
    ],
    destinations: ['kenya/tsavo-east-national-park', 'kenya/diani-beach'],
  },
  '2-days-amboseli-safari': {
    title: '2 Days Amboseli Safari from Nairobi | Kilimanjaro Views',
    description:
      '2 day Amboseli safari from Nairobi: game drives among large elephant herds with Mount Kilimanjaro as the backdrop and one night near the park.',
    keywords: [
      '2 days amboseli safari',
      'amboseli 2 day safari from nairobi',
      'amboseli safari 1 night',
      'short amboseli safari',
      'amboseli weekend safari',
      'kilimanjaro safari kenya',
    ],
    guides: [
      'best-time-to-visit-amboseli',
      'amboseli-vs-tsavo',
      'christmas-new-year-safari-kenya',
      'easter-safari-kenya-2027',
    ],
    destinations: ['kenya/amboseli-national-park'],
  },
  '2-days-ol-pejeta-safari-from-nairobi': {
    title: '2 Days Ol Pejeta Safari from Nairobi | Rhinos & Chimps',
    description:
      '2 day Ol Pejeta safari from Nairobi: rhino tracking, the Sweetwaters Chimpanzee Sanctuary and Big Five game drives, with a night in the conservancy.',
    keywords: [
      '2 days ol pejeta safari',
      'ol pejeta overnight safari',
      'ol pejeta safari from nairobi',
      'ol pejeta conservancy safari package',
      'laikipia safari',
      'short rhino safari kenya',
    ],
    guides: [
      'ol-pejeta-conservancy-guide',
      'samburu-national-reserve-guide',
      'private-conservancy-vs-national-park-kenya',
      'christmas-new-year-safari-kenya',
      'easter-safari-kenya-2027',
    ],
    destinations: ['kenya/ol-pejeta-conservancy'],
  },

  // ─── Masai Mara (each tour owns a different primary keyword) ─────────────
  '3-days-masai-mara-safari': {
    title: '3 Days Masai Mara Safari from Nairobi | Mara Safari Package',
    description:
      '3 days Masai Mara safari from Nairobi: two nights in the Mara and a full day of Big Five game drives, with budget, mid-range and luxury stays to choose from.',
    keywords: [
      '3 days masai mara safari',
      '3 day masai mara safari from nairobi',
      'masai mara safari package',
      'masai mara tour from nairobi',
      '2 nights masai mara',
      'budget masai mara safari',
      'masai mara safari cost',
    ],
    guides: [
      'what-to-expect-on-a-3-days-masai-mara-safari',
      'budget-masai-mara-safari',
      'masai-mara-park-fees-2026-2027',
      'best-time-to-visit-masai-mara-for-a-3-day-safari',
      'what-to-pack-for-a-3-days-masai-mara-safari',
      'how-many-days-masai-mara',
      'nairobi-to-masai-mara-road-vs-flight',
    ],
    destinations: ['kenya/masai-mara-national-reserve'],
  },
  'the-ultimate-3-day-masai-mara-big-five-safari': {
    title: '3 Day Masai Mara Big Five Safari from Nairobi',
    description:
      'Masai Mara Big Five safari over 3 days from Nairobi: a full day of game drives for lions, elephants and leopards, and a chance to meet the Maasai people.',
    keywords: [
      'masai mara big five safari',
      'big five safari kenya',
      'masai mara game drive',
      'masai mara safari 3 days 2 nights',
      'maasai village visit',
      'masai mara safari for first timers',
    ],
    guides: [
      'big-five-safari-in-kenya',
      'budget-masai-mara-safari',
      'masai-mara-park-fees-2026-2027',
      'masai-mara-packages-for-kenyan-residents',
      'what-to-expect-on-a-3-days-masai-mara-safari',
      'nairobi-to-masai-mara-road-vs-flight',
    ],
    destinations: ['kenya/masai-mara-national-reserve'],
  },
  '3-days-masai-mara-great-wildebeest-migration-safari': {
    title: '3 Days Masai Mara Migration Safari | River Crossings',
    description:
      '3 day Masai Mara migration safari for the Great Wildebeest Migration season (July to October): game drives in the migration zones and at Mara River crossings.',
    keywords: [
      '3 days masai mara migration safari',
      'masai mara migration safari',
      'mara river crossing safari',
      'wildebeest migration kenya',
      'masai mara safari july august',
      'short migration safari kenya',
    ],
    guides: [
      'what-is-the-great-migration',
      'great-wildebeest-migration-in-kenya',
      'masai-mara-park-fees-2026-2027',
      'masai-mara-hot-air-balloon-safari',
      'how-many-days-masai-mara',
      'nairobi-to-masai-mara-road-vs-flight',
    ],
    destinations: ['kenya/masai-mara-national-reserve'],
  },
  'great-wildebeest-migration-safari': {
    title: '7 Day Great Migration Safari in the Masai Mara, Kenya',
    description:
      '7 day Great Wildebeest Migration safari in the Masai Mara: game drives at the Mara River crossings, a Maasai village visit and an optional balloon flight.',
    keywords: [
      'great migration safari kenya',
      '7 day masai mara safari',
      'wildebeest migration safari',
      'great wildebeest migration safari package',
      'masai mara migration package',
      'best time to see the great migration',
    ],
    guides: [
      'what-is-the-great-migration',
      '7-day-kenya-safari-itinerary',
      'great-wildebeest-migration-in-kenya',
      'masai-mara-hot-air-balloon-safari',
      'best-luxury-safari-lodges-masai-mara',
      'masai-mara-conservancies-explained',
      'is-7-days-too-long-for-safari',
    ],
    destinations: ['kenya/masai-mara-national-reserve'],
  },

  // ─── Kenya multi-park safaris (4–8 days) ─────────────────────────────────
  '4-days-lake-nakuru-and-masai-mara-group-joining-safari': {
    title: '4 Days Lake Nakuru & Masai Mara Group Joining Safari',
    description:
      'Budget 4 day group joining safari from Nairobi to Lake Nakuru and the Masai Mara: shared game drives for rhinos, flamingos and the Big Five at a lower price.',
    keywords: [
      'group joining safari kenya',
      '4 days lake nakuru and masai mara safari',
      'budget kenya safari 4 days',
      'shared safari masai mara',
      'joining safari from nairobi',
      'affordable masai mara safari',
    ],
    guides: [
      'group-tour-vs-private-safari',
      'budget-masai-mara-safari',
      'masai-mara-park-fees-2026-2027',
      'masai-mara-packages-for-kenyan-residents',
      'budget-vs-luxury-safari-what-you-get',
      'solo-safari-east-africa-guide',
    ],
    destinations: ['kenya/lake-nakuru-national-park', 'kenya/masai-mara-national-reserve'],
  },
  '4-days-lake-naivasha-and-masai-mara-safari': {
    title: '4 Days Lake Naivasha & Masai Mara Safari from Nairobi',
    description:
      '4 day Lake Naivasha and Masai Mara safari from Nairobi via the Great Rift Valley: a night at Lake Naivasha, then a full day of Big Five game drives in the Mara.',
    keywords: [
      '4 days lake naivasha and masai mara safari',
      '4 day kenya safari',
      'naivasha and masai mara tour',
      'kenya safari from nairobi 4 days',
      'rift valley and masai mara safari',
      'easter safari kenya',
    ],
    guides: [
      'easter-safari-kenya-2027',
      'lake-nakuru-vs-lake-naivasha-day-trip',
      'masai-mara-park-fees-2026-2027',
      'how-many-days-masai-mara',
    ],
    destinations: ['kenya/lake-naivasha', 'kenya/masai-mara-national-reserve'],
  },
  'amboseli-and-kilimanjaro-elephant-safari': {
    title: '5 Day Amboseli Elephant Safari | Kilimanjaro Views',
    description:
      "5 day Amboseli and Kilimanjaro elephant safari: dawn game drives among Africa's big-tusked elephants, with the Chyulu Hills on mid-range and luxury trips.",
    keywords: [
      'amboseli elephant safari',
      '5 day amboseli safari',
      'amboseli and kilimanjaro safari',
      'kilimanjaro elephant photography',
      'chyulu hills safari',
      'elephant safari kenya',
    ],
    guides: [
      'best-time-to-visit-amboseli',
      'amboseli-vs-tsavo',
      'photography-safaris-in-east-africa',
      'safari-photography-from-vehicle',
    ],
    destinations: ['kenya/amboseli-national-park', 'kenya/chyulu-hills-national-park'],
  },
  '5-days-kenya-aberdares-nakuru-and-masai-mara': {
    title: '5 Days Aberdares, Lake Nakuru & Masai Mara Safari',
    description:
      "5 day Kenya safari combining the Aberdare highland forest, Lake Nakuru's flamingos and rhinos, and Big Five game drives in the Masai Mara. Full board.",
    keywords: [
      '5 day kenya safari',
      'aberdares nakuru masai mara safari',
      'kenya circuit safari 5 days',
      'aberdare national park safari',
      'lake nakuru and masai mara safari',
      'multi-park kenya safari',
    ],
    guides: [
      'how-many-days-is-enough-for-a-kenya-safari',
      'aberdare-national-park-guide',
      'best-kenya-safari-parks',
      'masai-mara-park-fees-2026-2027',
    ],
    destinations: [
      'kenya/aberdare-national-park',
      'kenya/lake-nakuru-national-park',
      'kenya/masai-mara-national-reserve',
    ],
  },
  'kenyas-aquatic-and-savannah-landscapes': {
    title: 'Kenya Lakes & Savannah Safari | Aberdares, Nakuru & Mara',
    description:
      "Kenya lakes and savannah safari: the Aberdare forests, Lake Nakuru's flamingos and rhinos, then the Masai Mara plains. Three landscapes and Big Five wildlife.",
    keywords: [
      'kenya lakes and savannah safari',
      'kenya landscapes safari',
      'rift valley lakes and masai mara safari',
      'kenya highlands safari',
      'flamingo safari kenya',
      'kenya birdwatching safari',
    ],
    guides: [
      'which-part-of-kenya-best-for-safari',
      'aberdare-national-park-guide',
      'best-kenya-safari-parks',
      'top-national-parks-to-visit-on-a-kenya-safari',
    ],
    destinations: [
      'kenya/aberdare-national-park',
      'kenya/lake-nakuru-national-park',
      'kenya/masai-mara-national-reserve',
    ],
  },
  '5-days-amboseli-lake-naivasha-and-masai-mara-safari-from-nairobi': {
    title: '5 Days Amboseli, Naivasha & Masai Mara Safari',
    description:
      "5 day Kenya safari from Nairobi: Amboseli's elephants under Kilimanjaro, a night at Lake Naivasha, then a full day of Big Five game drives in the Masai Mara.",
    keywords: [
      '5 days amboseli naivasha and masai mara safari',
      '5 day kenya safari from nairobi',
      'amboseli and masai mara safari',
      'kenya safari itinerary 5 days',
      'best of kenya safari',
      'kenya big five safari',
    ],
    guides: [
      'how-many-days-is-enough-for-a-kenya-safari',
      '7-day-kenya-safari-itinerary',
      'best-time-to-visit-amboseli',
      'masai-mara-park-fees-2026-2027',
      'which-part-of-kenya-best-for-safari',
    ],
    destinations: [
      'kenya/amboseli-national-park',
      'kenya/lake-naivasha',
      'kenya/masai-mara-national-reserve',
    ],
  },
  'kenyan-safari-experience-7-day-adventure': {
    title: '7 Day Kenya Safari | Samburu, Lake Nakuru & Masai Mara',
    description:
      "7 day Kenya safari through Samburu, Lake Nakuru and the Masai Mara: Samburu's rare northern species, Nakuru's rhinos and flamingos, then Big Five game drives.",
    keywords: [
      '7 day kenya safari',
      'kenya safari 7 days',
      'samburu lake nakuru masai mara safari',
      'samburu safari',
      'kenya safari itinerary 7 days',
      'kenya adventure safari',
    ],
    guides: [
      'is-7-days-too-long-for-safari',
      '7-day-kenya-safari-itinerary',
      'samburu-national-reserve-guide',
      'how-many-days-is-enough-for-a-kenya-safari',
      'which-part-of-kenya-best-for-safari',
      'best-kenya-safari-parks',
    ],
    destinations: [
      'kenya/samburu-national-reserve',
      'kenya/lake-nakuru-national-park',
      'kenya/masai-mara-national-reserve',
    ],
  },
  '8-days-magical-sopa-safari': {
    title: '8 Days Kenya Safari with Sopa Lodges | Amboseli to Mara',
    description:
      '8 day Kenya safari across Amboseli, Lake Nakuru, the Aberdares and the Masai Mara, staying at Sopa Lodges throughout. A full Kenya circuit with expert guides.',
    keywords: [
      '8 day kenya safari',
      'sopa lodges safari',
      'kenya safari circuit',
      'amboseli nakuru aberdares masai mara safari',
      'kenya lodge safari',
      'best of kenya safari 8 days',
    ],
    guides: [
      'how-many-days-is-enough-for-a-kenya-safari',
      '7-day-kenya-safari-itinerary',
      'aberdare-national-park-guide',
      'is-7-days-too-long-for-safari',
      'tented-camp-vs-lodge-vs-hotel-safari-accommodation',
      'best-kenya-safari-parks',
    ],
    destinations: [
      'kenya/amboseli-national-park',
      'kenya/lake-nakuru-national-park',
      'kenya/aberdare-national-park',
      'kenya/masai-mara-national-reserve',
    ],
  },

  // ─── Kenya + Tanzania ────────────────────────────────────────────────────
  'masai-mara-and-serengeti-safaris': {
    title: 'Masai Mara & Serengeti Safari | Nairobi to Arusha',
    description:
      "Masai Mara and Serengeti safari from Nairobi to Arusha: East Africa's two great wildlife reserves on one trip, crossing the Kenya–Tanzania border by road.",
    keywords: [
      'masai mara and serengeti safari',
      'masai mara serengeti package',
      'nairobi to arusha safari',
      'masai mara to serengeti by road',
      'great migration safari kenya tanzania',
      'cross border safari kenya tanzania',
    ],
    guides: [
      'masai-mara-vs-serengeti',
      'kenya-tanzania-zanzibar-itinerary',
      'kenya-tanzania-combined-safari-border',
      'kenya-vs-tanzania-safari',
      'what-is-the-great-migration',
      'how-many-days-in-the-serengeti',
    ],
    destinations: ['kenya/masai-mara-national-reserve', 'tanzania/serengeti-national-park'],
  },
  '7-day-kenya-and-tanzania-safari': {
    title: '7 Day Kenya & Tanzania Safari | Amboseli to Serengeti',
    description:
      '7 day Kenya and Tanzania safari from Nairobi: Amboseli under Kilimanjaro, then across the border to Lake Manyara, the Serengeti and the Ngorongoro Crater.',
    keywords: [
      '7 day kenya and tanzania safari',
      'kenya tanzania combined safari',
      'kenya and tanzania safari',
      'amboseli serengeti ngorongoro safari',
      'east africa safari 7 days',
      'nairobi to arusha safari 7 days',
    ],
    guides: [
      'kenya-tanzania-combined-safari-border',
      'kenya-tanzania-zanzibar-itinerary',
      'tanzania-northern-circuit-safari',
      'kenya-vs-tanzania-safari',
      'ngorongoro-crater-safari-guide',
      'how-many-days-in-the-serengeti',
      'is-7-days-too-long-for-safari',
    ],
    destinations: [
      'kenya/amboseli-national-park',
      'tanzania/lake-manyara-national-park',
      'tanzania/serengeti-national-park',
      'tanzania/ngorongoro-crater',
    ],
  },
  '8-day-kenya-and-tanzania-safari': {
    title: '8 Day Kenya & Tanzania Safari | Masai Mara to Serengeti',
    description:
      '8 day Kenya and Tanzania safari: the Masai Mara, across the border via Lake Victoria to the Serengeti, then the Ngorongoro Crater and Tarangire.',
    keywords: [
      '8 day kenya and tanzania safari',
      'masai mara and serengeti safari 8 days',
      'east africa safari 8 days',
      'kenya tanzania safari via lake victoria',
      'big five kenya tanzania safari',
      'great migration kenya tanzania',
    ],
    guides: [
      'kenya-tanzania-combined-safari-border',
      'kenya-tanzania-zanzibar-itinerary',
      'tarangire-national-park-guide',
      'masai-mara-vs-serengeti',
      'kenya-vs-tanzania-safari',
      'ngorongoro-crater-safari-guide',
      'what-is-the-great-migration',
    ],
    destinations: [
      'kenya/masai-mara-national-reserve',
      'tanzania/serengeti-national-park',
      'tanzania/ngorongoro-crater',
      'tanzania/tarangire-national-park',
    ],
  },

  // ─── Tanzania ────────────────────────────────────────────────────────────
  'ultimate-tanzania-safari': {
    title: 'Tanzania Safari from Arusha | Lake Manyara & Serengeti',
    description:
      'Tanzania safari from Arusha: start at Lake Manyara beneath the Rift Valley escarpment, then head into the Serengeti for big cats and endless open plains.',
    keywords: [
      'tanzania safari package',
      'tanzania safari from arusha',
      'lake manyara and serengeti safari',
      'northern tanzania safari',
      'serengeti safari',
      'tanzania wildlife tour',
    ],
    guides: [
      'how-many-days-in-the-serengeti',
      'tanzania-northern-circuit-safari',
      'kenya-vs-tanzania-safari',
      'ngorongoro-crater-safari-guide',
      'best-time-to-go-on-safari-kenya-tanzania',
    ],
    destinations: ['tanzania/lake-manyara-national-park', 'tanzania/serengeti-national-park'],
  },
  '3-days-lake-manyara-and-ngorongoro-crater-safari': {
    title: '3 Days Lake Manyara & Ngorongoro Crater Safari',
    description:
      '3 day Tanzania safari from Arusha to Lake Manyara and the Ngorongoro Crater: tree-climbing lions, flamingos and a crater-floor game drive for the Big Five.',
    keywords: [
      '3 days ngorongoro crater safari',
      'lake manyara and ngorongoro safari',
      '3 day tanzania safari from arusha',
      'ngorongoro crater tour',
      'short tanzania safari',
      'budget tanzania safari 3 days',
    ],
    guides: [
      'ngorongoro-crater-safari-guide',
      'tanzania-northern-circuit-safari',
      'kenya-vs-tanzania-safari',
      'best-time-to-go-on-safari-kenya-tanzania',
    ],
    destinations: ['tanzania/lake-manyara-national-park', 'tanzania/ngorongoro-crater'],
  },
  '3-days-luxury-tanzania-safari-lake-manyara-and-ngorongoro-crater': {
    title: '3 Day Luxury Tanzania Safari | Manyara & Ngorongoro',
    description:
      '3 day luxury Tanzania safari from Arusha: Lake Manyara and the Ngorongoro Crater with nights in luxury lodges and Big Five game drives on the crater floor.',
    keywords: [
      '3 day luxury tanzania safari',
      'luxury ngorongoro crater safari',
      'luxury lake manyara safari',
      'ngorongoro luxury lodge',
      'short luxury safari tanzania',
      'luxury safari from arusha',
    ],
    guides: [
      'ngorongoro-crater-safari-guide',
      'tanzania-northern-circuit-safari',
      'budget-vs-luxury-safari-what-you-get',
      'honeymoon-safari-east-africa',
      'tented-camp-vs-lodge-vs-hotel-safari-accommodation',
    ],
    destinations: ['tanzania/lake-manyara-national-park', 'tanzania/ngorongoro-crater'],
  },
  '4-days-tarangire-lake-manyara-and-ngorongoro-safari': {
    title: '4 Days Tarangire, Lake Manyara & Ngorongoro Safari',
    description:
      "4 day Tanzania safari from Arusha: Lake Manyara, a Ngorongoro Crater game drive, then Tarangire's elephant herds and baobabs on the northern circuit.",
    keywords: [
      '4 days tarangire manyara and ngorongoro safari',
      '4 day tanzania safari',
      'tanzania northern circuit safari',
      'tarangire national park safari',
      'ngorongoro crater safari',
      'tanzania safari itinerary 4 days',
    ],
    guides: [
      'ngorongoro-crater-safari-guide',
      'tarangire-national-park-guide',
      'tanzania-northern-circuit-safari',
      'kenya-vs-tanzania-safari',
      'best-time-to-go-on-safari-kenya-tanzania',
    ],
    destinations: [
      'tanzania/lake-manyara-national-park',
      'tanzania/ngorongoro-crater',
      'tanzania/tarangire-national-park',
    ],
  },
  '4-days-luxury-tanzania-safari': {
    title: '4 Days Luxury Tanzania Safari | Tarangire & Ngorongoro',
    description:
      '4 day luxury Tanzania safari from Arusha to Lake Manyara, the Ngorongoro Crater and Tarangire, with luxury lodge stays and Big Five game drives.',
    keywords: [
      '4 days luxury tanzania safari',
      'luxury tanzania safari',
      'luxury ngorongoro safari',
      'tarangire luxury lodge',
      'luxury northern circuit safari',
      'honeymoon safari tanzania',
    ],
    guides: [
      'ngorongoro-crater-safari-guide',
      'tarangire-national-park-guide',
      'tanzania-northern-circuit-safari',
      'budget-vs-luxury-safari-what-you-get',
      'honeymoon-safari-east-africa',
      'tented-camp-vs-lodge-vs-hotel-safari-accommodation',
    ],
    destinations: [
      'tanzania/lake-manyara-national-park',
      'tanzania/ngorongoro-crater',
      'tanzania/tarangire-national-park',
    ],
  },
  '5-days-tanzania-camping-safari': {
    title: '5 Days Tanzania Camping Safari | Serengeti & Ngorongoro',
    description:
      'Budget 5 day Tanzania camping safari from Arusha: Lake Manyara, the Ngorongoro Crater, a night in the Serengeti and Tarangire. The Big Five on a budget.',
    keywords: [
      '5 days tanzania camping safari',
      'budget tanzania safari',
      'serengeti camping safari',
      'tanzania camping safari from arusha',
      '5 day tanzania safari',
      'affordable serengeti safari',
    ],
    guides: [
      'how-many-days-in-the-serengeti',
      'tanzania-northern-circuit-safari',
      'tarangire-national-park-guide',
      'ngorongoro-crater-safari-guide',
      'budget-vs-luxury-safari-what-you-get',
      'tented-camp-vs-lodge-vs-hotel-safari-accommodation',
    ],
    destinations: [
      'tanzania/lake-manyara-national-park',
      'tanzania/ngorongoro-crater',
      'tanzania/serengeti-national-park',
      'tanzania/tarangire-national-park',
    ],
  },
  'serengeti-plains-and-ngorongoro-crater': {
    title: '8 Day Serengeti & Ngorongoro Crater Safari, Tanzania',
    description:
      '8 day Tanzania safari: four days across the southern and central Serengeti for cheetahs and lion prides, Olduvai Gorge, then the Ngorongoro Crater floor.',
    keywords: [
      'serengeti and ngorongoro safari',
      '8 day tanzania safari',
      'serengeti safari package',
      'ngorongoro crater floor game drive',
      'olduvai gorge tour',
      'black rhino tanzania',
    ],
    guides: [
      'how-many-days-in-the-serengeti',
      'tanzania-northern-circuit-safari',
      'ngorongoro-crater-safari-guide',
      'calving-season-ndutu-serengeti',
      'masai-mara-vs-serengeti',
    ],
    destinations: ['tanzania/serengeti-national-park', 'tanzania/ngorongoro-crater'],
  },

  // ─── Gorillas: Uganda and Rwanda ─────────────────────────────────────────
  'primates-of-uganda': {
    title: 'Uganda Gorilla & Chimpanzee Safari | Bwindi & Kibale',
    description:
      "Uganda primate safari from Kampala: chimp tracking in Kibale, then gorilla trekking in Bwindi Impenetrable Forest, home to half the world's mountain gorillas.",
    keywords: [
      'uganda gorilla trekking safari',
      'gorilla and chimpanzee safari uganda',
      'bwindi gorilla trekking',
      'kibale chimpanzee tracking',
      'uganda primate safari',
      'gorilla trekking from kampala',
    ],
    guides: [
      'gorilla-permit-price-2027-uganda-vs-rwanda',
      'bwindi-gorilla-trekking-guide',
      'chimpanzee-trekking-kibale-vs-nyungwe',
      'uganda-vs-rwanda-gorilla-trekking',
      'where-to-stay-gorilla-trekking-bwindi-volcanoes',
      '3-day-gorilla-trekking-kigali-or-entebbe',
      'mountain-gorillas-story-of-survival',
    ],
    destinations: ['uganda/bwindi-impenetrable-forest', 'uganda/kibale-national-park'],
  },
  'rwanda-gorilla-and-chimpanzee-trek': {
    title: '5 Day Rwanda Gorilla & Chimpanzee Trekking Safari',
    description:
      '5 day Rwanda safari from Kigali: mountain gorilla trekking and golden monkeys in Volcanoes National Park, the Dian Fossey trail, then chimps in Nyungwe.',
    keywords: [
      'rwanda gorilla trekking safari',
      'rwanda gorilla and chimpanzee safari',
      'volcanoes national park gorilla trek',
      'nyungwe chimpanzee tracking',
      'golden monkey trekking rwanda',
      'gorilla trekking from kigali',
    ],
    guides: [
      'gorilla-permit-price-2027-uganda-vs-rwanda',
      'chimpanzee-trekking-kibale-vs-nyungwe',
      'uganda-vs-rwanda-gorilla-trekking',
      'best-time-to-visit-rwanda',
      'where-to-stay-gorilla-trekking-bwindi-volcanoes',
      '3-day-gorilla-trekking-kigali-or-entebbe',
    ],
    destinations: ['rwanda/volcanoes-national-park', 'rwanda/nyungwe-forest'],
  },
}

/** Brand strings that must never appear in a stored title (the layout adds ours). */
export const BRAND_SUFFIX_RE =
  /\s*[|–—-]\s*(Divine Travel Nest( Safaris)?|Acacia Safaris)\s*$/i

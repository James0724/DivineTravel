/**
 * Editorial settings for the SEO-plan posts in content/blog/drafts/.
 *
 * `npm run blog:build` combines each draft with its entry here and writes
 * content/blog/new-posts.json, which `npm run blog:publish` loads into the
 * database. Edit images, captions, tours and wording fixes HERE, then rebuild.
 *
 * Images are photos already used on the live site (Cloudinary). Alt text says
 * what is in the photo; captions tie it to the section without adding facts
 * the article doesn't support. A photo is only named as a place when the site
 * itself files it under that destination.
 *
 * Layouts (see lib/blog/buildPost.ts): `left`/`right` float beside the text of
 * the section under `after` (`tall` for long sections), `wide` spans the
 * column, and `galleries` close a section with a row of three photos.
 */

import type { DraftConfig } from '@/lib/blog/buildPost'

export interface NewPostConfig extends DraftConfig {
  file: string
  /** Must match a User name in the database or a profile in AUTHOR_PROFILES */
  author: string
}

/** Byline profiles created by `blog:publish` when no user has that name (they cannot log in) */
export const AUTHOR_PROFILES: Record<string, { title: string; bio: string }> = {
  'Content Manager': {
    title: 'Divine Travel Nest Safaris',
    bio: 'Our content team writes our travel guides with input from the guides and safari planners who run our trips across Kenya, Tanzania, Uganda and Rwanda.',
  },
}

const AUTHOR = 'Content Manager'

/** Static, non-dynamic pages that posts may link to (path after /en) */
export const STATIC_PATHS = [
  '/',
  '/plan-my-safari',
  '/contact',
  '/about',
  '/faq',
  '/safaris',
  '/african-travel-blog',
  '/accommodations',
  '/accommodations/beach-resorts',
  '/accommodations/luxury-lodges',
  '/accommodations/tented-camps',
  '/destinations',
  '/destinations/kenya',
  '/destinations/tanzania',
  '/destinations/uganda',
  '/destinations/rwanda',
  '/safari-types/fly-in',
  '/tools/travel-visa-guide',
  '/tools/safari-cost-calculator',
  '/tools/packing-checklist',
]

const CLD = 'https://res.cloudinary.com/dk2j3k15k/image/upload/'
const CLD2 = 'https://res.cloudinary.com/qgyno6bc/image/upload/'

const IMG = {
  // Divine Travel Nest team and vehicles
  nnpGateDivineVehicle: `${CLD}v1782554137/Gallarey/WhatsApp-Image-2026-05-22-at-14_urydcz.avif`,
  divineGuideVehicle: `${CLD}v1780301052/Gallarey/WhatsApp-Image-2026-03-30-at-13.52.07_oeexgx.jpg`,
  divineTeamVehicles: `${CLD}v1780809294/Gallarey/our_team_me0ns8.jpg`,
  divineTeamGroup: `${CLD}v1782554014/Gallarey/IMG_2874.jpg_mnp4vn.jpg`,

  // Game drives, roads and flights
  guestsOpenVehicleWildebeest: `${CLD}v1786525231/web_images/safaripackages/tp2mumehrvtsjhvvmrno.jpg`,
  openVehicleGoldenGrass: `${CLD2}v1786523194/caption_-_2026-07-16T215415.991_zqthzh.jpg`,
  vehiclesOnTrack: `${CLD}v1782734281/safaritypes/pexels-prince-iii-891481593-35327176_ggpxaa.jpg`,
  topiBesideVehicle: `${CLD}v1782734273/safaritypes/pexels-490714164-28157156_dfm3tx.jpg`,
  elephantsBesideVehicle: `${CLD}v1782734299/safaritypes/pexels-mayuri-35634915_cfezxp.jpg`,
  vehicleSilhouetteSunset: `${CLD}v1782554016/Gallarey/randy-fath-sunset_dv4bhb.jpg`,
  dirtRoadPlains: `${CLD}v1786093055/web_images/safaripackages/f01dy3nnnxftxf96eksr.jpg`,
  dirtRoadMoodySky: `${CLD2}v1786091557/CLIFF_STILLS15_yalxqf.jpg`,
  airstripLightAircraft: `${CLD}v1782734293/safaritypes/pexels-keeganjchecks-16444267_zqkctz.jpg`,
  aircraftLanding: `${CLD2}v1786092208/flight_safaris_lgqjzg.jpg`,
  bushBreakfastSunrise: `${CLD}v1782734246/safaritypes/pexels-entumoto-17831035_a1cder.jpg`,
  tentInterior: `${CLD2}v1786091731/ENTIM_PVT_STILLS4_xqmsbu.jpg`,
  elephantsPastTents: `${CLD}v1779966346/web_images/destinations/david-clode-qHliP9cWqx4-unsplash_ii2dlp.jpg`,
  balloonOverGrassland: `${CLD}v1779966350/web_images/destinations/hashim-mbita-GG-JAveq-4U-unsplash_zpjyoh.jpg`,
  balloonAboveVehicles: `${CLD}v1782734307/safaritypes/pexels-tanzania-wild-sky-986912744-20179685_vlfqte.jpg`,
  lookingDownOnRiver: `${CLD2}v1786092327/574495964_1369150445211191_1276135598811340079_n_pdwase.jpg`,
  boatOnLake: `${CLD2}v1786091034/CLIFF_STILLS14_tlsjve.jpg`,
  hikersGreenHills: `${CLD}v1782734327/safaritypes/pexels-quang-nguyen-vinh-222549-4268105_igxbpd.jpg`,

  // Wildlife
  lionPairNnp: `${CLD}v1782023993/web_images/safaripackages/vrlbh3taa1sujafi1sws.jpg`,
  rhinosByTrack: `${CLD}v1783682911/web_images/safaripackages/kejvgmzg8qiiv5gqoi0o.jpg`,
  lionessWithCubs: `${CLD}v1782644957/web_images/safaripackages/ktlhaumsurqvqchpeoei.jpg`,
  lionCoupleGoldenLight: `${CLD}v1782554015/Gallarey/lion_couple_tjrd7r.jpg`,
  wildebeestLongGrass: `${CLD}v1782645550/web_images/safaripackages/kawnw4dvouipzimp0fsq.jpg`,
  wildebeestLinesPlains: `${CLD}v1782645472/web_images/safaripackages/cof5aklebeqd5qqn47yy.jpg`,
  migrationRiverCrossing: `${CLD}v1780316205/web_images/safaripackages/kfhrrhufd8agneze3udj.jpg`,
  elephantGoldenSunset: `${CLD}v1783679455/web_images/safaripackages/vhkt9ewmua3ulp0zly5d.jpg`,
  elephantCalfSilhouette: `${CLD}v1786530940/web_images/safaripackages/ghkbi1fzfhejmgioks4u.jpg`,
  antelopeSilhouetteSunset: `${CLD}v1782554019/Gallarey/sunset_t4pkak.jpg`,
  grevysZebras: `${CLD}v1782554022/Gallarey/zebras_ect4nq.jpg`,
  zebrasCloseUp: `${CLD}v1782734253/safaritypes/pexels-g-n-403098-13098880_lzxilk.jpg`,
  hornbillsOnBranch: `${CLD}v1782734258/safaritypes/pexels-dkeats-33112940_bs88ko.jpg`,
  colobusMonkey: `${CLD}v1779966309/web_images/destinations/nathalie-lays-m0y_GPr8lXA-unsplash_yx2vgm.jpg`,
  buffaloLongGrass: `${CLD}v1783681585/web_images/safaripackages/uidbw78zgntikpcf1lwf.jpg`,
  buffaloHerd: `${CLD}v1780316456/web_images/safaripackages/nmzyxnomxdvjutpfgafi.jpg`,
  waterbuckFeverTrees: `${CLD}v1782645653/web_images/safaripackages/fzw5orpetonoovkowa7o.jpg`,
  hipposInShallows: `${CLD}v1786528615/web_images/safaripackages/lo8dvzbxrjbsghf75pox.jpg`,
  giraffeAboveLake: `${CLD}v1780316529/web_images/safaripackages/o7raglsazooeffiepbnx.jpg`,
  gorillaFamilyRwandaTour: `${CLD}v1780315922/web_images/safaripackages/tweds3citfvmp6xzv1qu.jpg`,
  youngGorillaUgandaTour: `${CLD}v1782645762/web_images/safaripackages/iq6vcifkdi3cd9eltcqr.jpg`,

  // Destinations (named by the site's own destination pages)
  nairobiSkyline: `${CLD}v1782839503/web_images/destinations/fdy6jkxzfy6akusc7mvv.jpg`,
  maraRiverAerial: `${CLD}v1782836935/web_images/destinations/wrdjbxilwrt2prk23wcx.jpg`,
  amboseliElephantHerd: `${CLD}v1782837687/web_images/destinations/e9pmlultmhmh4t1zvf4l.jpg`,
  amboseliElephantsKilimanjaro: `${CLD}v1786093118/web_images/safaripackages/rqefgjjwmkqv4tszkjpu.jpg`,
  dianiBeach: `${CLD}v1782836704/web_images/destinations/azzbs0uswr6xrtr6eozh.jpg`,
  emptyBeachFootprints: `${CLD}v1782645386/web_images/safaripackages/uo4vbip7m0ckr3lxhzit.jpg`,
  tsavoEastRedElephant: `${CLD}v1782836411/web_images/destinations/s1p6avo1xnyciavg9ko0.jpg`,
  tsavoWestGiraffes: `${CLD}v1782836997/web_images/destinations/leiq44mq7kug9npv7uhk.jpg`,
  nakuruPelicans: `${CLD}v1782837571/web_images/destinations/k9wro5yi1pqeefogd6g3.jpg`,
  nakuruFlamingoFlock: `${CLD}v1782839202/web_images/destinations/c9wvo7hxaffl1dkynh1t.jpg`,
  flamingosShallows: `${CLD}v1782554025/Gallarey/flamingoes_migrvn.jpg`,
  hellsGateCliffs: `${CLD}v1782839251/web_images/destinations/wqkwmvgjz9ymbwqb7znx.jpg`,
  gorillaMgahinga: `${CLD}v1782838071/web_images/destinations/ksyn920jhxbsro03wsiy.jpg`,
  kigaliCity: `${CLD}v1782835634/web_images/destinations/m7iydjzr5bsyrhzawvna.jpg`,
  chimpsKibale: `${CLD}v1782838767/web_images/destinations/cyrmxvzy2gpx1izayktz.jpg`,
  nyungweMistyForest: `${CLD}v1782838827/web_images/destinations/h509tdfrtq423f3toie9.jpg`,
  lakeBunyonyi: `${CLD}v1782838031/web_images/destinations/w5kst1ghfugc8q2ofplc.jpg`,
  serengetiSign: `${CLD}v1782836185/web_images/destinations/do6hakdpb8pbxi4wrrli.jpg`,
  ngorongoroZebra: `${CLD}v1782836266/web_images/destinations/snpgxyek43clo8me89ar.jpg`,
  ngorongoroCraterHerds: `${CLD}v1782646607/web_images/safaripackages/qxyxllapiuvhb2bpxw5e.jpg`,
  arushaWildebeest: `${CLD}v1782836781/web_images/destinations/hypnoyn52lokf65gwowh.jpg`,
  mountMeru: `${CLD}v1782839031/web_images/destinations/higswn4hbkk22tf8k6ns.jpg`,
  zanzibarCoast: `${CLD}v1782836106/web_images/destinations/qoja0hatkvo3ag3gzfn0.jpg`,
  watamuBeach: `${CLD}v1782839145/web_images/destinations/c1hskmf9uzhrbb2tcgdq.jpg`,
  malindiPalms: `${CLD}v1782839092/web_images/destinations/giautm9jfyjiupzkmaze.jpg`,
  kisiteMangroves: `${CLD}v1782839304/web_images/destinations/o7qhbqfjkxwq1se6smci.jpg`,
  lakeKivu: `${CLD}v1782838344/web_images/destinations/xfjsm4wiswrizj78qgdk.jpg`,
  queenElizabethTreeLion: `${CLD}v1782835819/web_images/destinations/svd9v3jdr22yabfgkocn.jpg`,
  tarangireElephants: `${CLD}v1782838947/web_images/destinations/yp4lcvxwrezk082lk7hz.jpg`,
  gorillaBwindiUndergrowth: `${CLD}v1782835974/web_images/destinations/rxepwxkog7s8qebic8nj.jpg`,
  ngorongoroRimView: `${CLD}v1782646678/web_images/safaripackages/nmlqxwjx4osisqyqfbmu.jpg`,

  // Tour photos (named by the tour the site files them under)
  rhinoGrazingOlPejeta: `${CLD}v1783679685/web_images/safaripackages/i3jrysq1byuw8xm3ifev.jpg`,
  whiteRhinosWithRanger: `${CLD}v1782557450/web_images/safaripackages/n3qzbhbncbywndfbrycu.jpg`,
  blackRhinoDryBush: `${CLD}v1782837518/web_images/destinations/ayudnwotvafuv4nfe6mg.jpg`,
  tarangireElephantsBalloon: `${CLD}v1782646801/web_images/safaripackages/rbkw9qjftfb3q2ghy9qm.jpg`,

  // Added for posts 26–35 (photos from the site's destination and tour pages)
  aberdareWaterfall: `${CLD}v1782837825/web_images/destinations/jm1478hpd5wowvbsdn8w.jpg`,
  mountKenyaPeaks: `${CLD}v1782839452/web_images/destinations/of4qfzoywas80bco9c9u.jpg`,
  manyaraZebrasFlamingos: `${CLD}v1782835763/web_images/destinations/olouowxyt03ynvj5xiky.jpg`,
  wildebeestBelowEscarpment: `${CLD}v1782654310/web_images/safaripackages/ff3sbz4884kahekth9vy.jpg`,
  pelicansOverNaivasha: `${CLD}v1782839377/web_images/destinations/vdrimeanxmbd5tupmxnk.jpg`,
  hipposNaivasha: `${CLD}v1783680519/web_images/safaripackages/ebizcac2sknmigargqow.jpg`,
  elephantDryBush: `${CLD}v1780316640/web_images/safaripackages/ocsxw1fjaaaik6ybjeit.jpg`,
  volcanoCone: `${CLD}v1782836040/web_images/destinations/qmebdcspihmv6mmds9xd.jpg`,
} as const

export const NEW_POSTS: NewPostConfig[] = [
  // ── 1 ───────────────────────────────────────────────────────────────────
  {
    file: '01-kenya-eta-for-safari-travellers.md',
    category: 'tips',
    tags: ['kenya eta', 'kenya visa', 'travel insurance', 'kenya entry requirements', 'safari planning'],
    author: AUTHOR,
    featured: true,
    cover: {
      src: IMG.nairobiSkyline,
      alt: 'Nairobi’s city-centre skyline, with the round-topped Kenyatta International Convention Centre tower, seen across trees and a rail yard',
    },
    figures: [
      {
        after: 'Who needs a Kenya eTA?',
        layout: 'right',
        src: IMG.airstripLightAircraft,
        alt: 'A white light aircraft parked on a red-earth bush airstrip edged by trees',
        caption: 'Flying on to a park airstrip? You clear immigration with your eTA at your first Kenyan airport, before any domestic hop.',
      },
      {
        after: 'How much does the Kenya eTA cost?',
        layout: 'left',
        src: IMG.divineGuideVehicle,
        alt: 'A Divine Travel Nest Safaris team member in a branded hoodie standing beside a safari Land Cruiser parked in town',
        caption: 'Add the eTA fee to your budget alongside park fees when you compare safari quotes.',
      },
      {
        after: 'New in October 2026: mandatory travel health insurance',
        layout: 'right',
        tall: true,
        src: IMG.bushBreakfastSunrise,
        alt: 'Four guests in orange camp chairs watching the sun rise over the plains, with breakfast laid out on folding tables beside them',
        caption: 'Breakfast a long way from the nearest hospital is why your own policy should include emergency medical evacuation.',
      },
      {
        after: 'Step-by-step: how to apply',
        layout: 'left',
        src: IMG.aircraftLanding,
        alt: 'A single-engine light aircraft coming in to land on a grass airstrip under heavy grey cloud',
        caption: 'Apply well before you fly, and keep the approval with your passport and tickets.',
      },
      {
        after: 'Common mistakes that delay travellers',
        layout: 'wide',
        src: IMG.guestsOpenVehicleWildebeest,
        alt: 'Guests in an open-sided, canopied safari vehicle watching wildebeest kick up dust as they run across a dry riverbed',
        caption: 'Get the paperwork right and this is where the trip begins.',
      },
    ],
    galleries: [
      {
        after: 'Entry timing for a safari trip',
        images: [
          {
            src: IMG.topiBesideVehicle,
            alt: 'Topi antelope in golden grass in front of a pop-up-roof safari vehicle with guests looking out',
            caption: 'Topi in front of the vehicle',
          },
          {
            src: IMG.balloonAboveVehicles,
            alt: 'A striped hot air balloon in the sky above safari vehicles on a dirt track through acacia woodland',
            caption: 'An early balloon above the game-drive track',
          },
          {
            src: IMG.zebrasCloseUp,
            alt: 'Two zebras standing close together in dry grass, one resting its head on the other’s back',
            caption: 'Zebras up close',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Entry timing for a safari trip',
        safari: 'half-day-nairobi-national-park-safari',
        blurb: 'Landing early or leaving late? A half-day game drive fits neatly around a Nairobi flight.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-safari',
      '5-days-amboseli-lake-naivasha-and-masai-mara-safari-from-nairobi',
      'half-day-nairobi-national-park-safari',
    ],
  },

  // ── 2 ───────────────────────────────────────────────────────────────────
  {
    file: '02-is-kenya-safe-for-safari.md',
    category: 'tips',
    tags: ['kenya safety', 'travel advisory', 'ebola', 'safari tips', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.openVehicleGoldenGrass,
      alt: 'An open-sided safari vehicle parked in tall golden grass, with a guest standing in the back looking out over the plains',
    },
    figures: [
      {
        after: 'The short answer',
        layout: 'right',
        src: IMG.elephantsBesideVehicle,
        alt: 'An elephant family with a small calf feeding on green grass right beside a pop-up-roof safari vehicle full of guests',
        caption: 'Most Kenya safaris pass without incident; the risks below are the ones worth planning for.',
      },
      {
        after: 'Health: the 2026 Ebola outbreak, in plain terms',
        layout: 'left',
        tall: true,
        src: IMG.divineTeamGroup,
        alt: 'Divine Travel Nest Safaris guides and staff in matching branded T-shirts lined up in front of a safari vehicle',
        caption: 'Ask your operator how they would handle a change in health advice before or during your trip.',
      },
      {
        after: 'Crime: where it actually happens',
        layout: 'right',
        src: IMG.nairobiSkyline,
        alt: 'Nairobi’s high-rise city centre seen across trees and a rail yard',
        caption: 'Most crime advice applies to cities and transit, not to time inside the parks.',
      },
      {
        after: 'Wildlife safety',
        layout: 'wide',
        src: IMG.lionCoupleGoldenLight,
        alt: 'A maned male lion and a lioness lying side by side on short green grass in warm evening light',
        caption: 'Stay seated and quiet near big cats; your guide decides how close to go.',
      },
      {
        after: 'Road safety, the underrated risk',
        layout: 'wide',
        src: IMG.dirtRoadPlains,
        alt: 'A safari vehicle far along a long, straight dirt road between tall grass and scattered acacia trees',
        caption: 'Long road transfers are the real risk on safari: choose experienced drivers and travel in daylight.',
      },
    ],
    galleries: [
      {
        after: 'A practical checklist before you go',
        images: [
          {
            src: IMG.divineTeamVehicles,
            alt: 'The Divine Travel Nest Safaris team posing on and around a safari vehicle with branded spare-wheel covers',
            caption: 'Our team with one of our vehicles',
          },
          {
            src: IMG.vehiclesOnTrack,
            alt: 'Several safari vehicles spaced out along a winding dirt track across open grassland',
            caption: 'Vehicles keep their distance on the track',
          },
          {
            src: IMG.vehicleSilhouetteSunset,
            alt: 'A safari vehicle with guests on board silhouetted on a low ridge against an orange evening sky',
            caption: 'Back to camp before the gates close',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Is Kenya safe for solo travellers, families and older travellers?',
        safari: '3-days-masai-mara-safari',
        blurb: 'A short, fully guided first safari with transfers, lodging and park fees arranged for you.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-safari',
      '5-days-amboseli-lake-naivasha-and-masai-mara-safari-from-nairobi',
      'full-day-nairobi-national-park-safari',
    ],
    replace: [
      ['⚠ We could not load the State Department page directly; read it at the link.', 'Read the full advisory at the link.'],
    ],
  },

  // ── 3 ───────────────────────────────────────────────────────────────────
  {
    file: '03-masai-mara-park-fees-2026-2027.md',
    category: 'planning',
    tags: ['masai mara', 'park fees', 'safari cost', 'conservancies', 'kenya'],
    author: AUTHOR,
    featured: true,
    cover: {
      src: IMG.lookingDownOnRiver,
      alt: 'Two travellers in hats looking down from high above onto a river winding through the green Masai Mara plains',
    },
    figures: [
      {
        after: 'The Masai Mara fee table (2026)',
        layout: 'wide',
        position: 'end',
        src: IMG.wildebeestLinesPlains,
        alt: 'Long lines of wildebeest crossing open grassland under a heavy, cloudy sky',
        caption: 'Every day you spend inside the reserve is a separate daily fee per person.',
      },
      {
        after: 'The 12-hour rule',
        layout: 'wide',
        src: IMG.vehiclesOnTrack,
        alt: 'Safari vehicles spaced out along a dirt track across the grasslands',
        caption: 'Your guide times gate entries and exits around the 12-hour ticket window.',
      },
      {
        after: 'Conservancy fees: a different system',
        layout: 'left',
        src: IMG.elephantsPastTents,
        alt: 'An elephant herd with calves walking past green canvas safari tents below wooded hills',
        caption: 'Private conservancies charge per night instead of the reserve gate fee, and limit vehicle numbers.',
      },
      {
        after: 'Why do the Mara fees change?',
        layout: 'wide',
        src: IMG.migrationRiverCrossing,
        alt: 'A long column of wildebeest crossing a brown river between wooded banks during the Great Migration',
        caption: 'Higher July–December rates track migration-season demand.',
      },
      {
        after: 'Budget tips',
        layout: 'right',
        src: IMG.tentInterior,
        alt: 'Inside a safari tent: a wooden bed with a travel trunk at its foot, woven baskets on the wall and armchairs by a window onto the bush',
        caption: 'Ask for lodge and fee costs to be shown separately so you can compare quotes like for like.',
      },
    ],
    galleries: [
      {
        after: 'Get an all-in price',
        images: [
          {
            src: IMG.guestsOpenVehicleWildebeest,
            alt: 'Guests in an open-sided safari vehicle watching wildebeest run across a dusty riverbed',
            caption: 'Migration action from the vehicle',
          },
          {
            src: IMG.lionCoupleGoldenLight,
            alt: 'A male lion and a lioness resting together on green grass in evening light',
            caption: 'A lion pair at rest',
          },
          {
            src: IMG.antelopeSilhouetteSunset,
            alt: 'A waterbuck with long curved horns silhouetted against the setting sun',
            caption: 'Last light on the plains',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How fees add up on a real trip',
        safari: '3-days-masai-mara-safari',
        blurb: 'Our tour pages list park and reserve entry fees as included — ask us to confirm them on your quote.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-safari',
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '3-days-masai-mara-great-wildebeest-migration-safari',
    ],
  },

  // ── 4 ───────────────────────────────────────────────────────────────────
  {
    file: '04-nairobi-national-park-entry-fees-hours.md',
    category: 'destinations',
    tags: ['nairobi national park', 'park fees', 'sheldrick elephant orphanage', 'nairobi', 'day trips'],
    author: AUTHOR,
    cover: {
      src: IMG.nnpGateDivineVehicle,
      alt: 'A Divine Travel Nest Safaris Land Cruiser with branded spare-wheel covers at the Nairobi National Park main gate',
    },
    figures: [
      {
        after: 'Which gate?',
        layout: 'wide',
        src: IMG.nairobiSkyline,
        alt: 'Nairobi’s city-centre skyline, with the round-topped Kenyatta International Convention Centre tower',
        caption: 'The park sits about 7 km from the city centre, the only national park bordering a capital city skyline.',
      },
      {
        after: 'Best time to visit',
        layout: 'left',
        src: IMG.vehicleSilhouetteSunset,
        alt: 'A safari vehicle with guests on board silhouetted on a ridge against an orange sky',
        caption: 'Early morning and late afternoon bring the best light and cooler temperatures.',
      },
      {
        after: 'Half-day vs full-day',
        layout: 'wide',
        position: 'end',
        src: IMG.dirtRoadMoodySky,
        alt: 'A safari vehicle on a red dirt track through grassland and acacia trees under a dramatic cloudy sky',
        caption: 'A full day gives you time to cover more of the park’s tracks at an easy pace.',
      },
    ],
    galleries: [
      {
        after: 'What can you see?',
        images: [
          {
            src: IMG.rhinosByTrack,
            alt: 'Two rhinos on the grassy edge of a dirt track, watched from a safari vehicle',
            caption: 'Rhinos beside the track',
          },
          {
            src: IMG.lionPairNnp,
            alt: 'A male lion and a lioness standing in long grass, looking towards the camera',
            caption: 'A lion pair in long grass',
          },
          {
            src: IMG.lionessWithCubs,
            alt: 'A lioness lying in dry grass with her cubs curled up against her',
            caption: 'A lioness with her cubs',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Visiting the Sheldrick elephant orphanage',
        safari: 'nairobi-national-park-half-day-tour-and-sheldrick-elephant-orphanage',
        blurb: 'Game drive and the orphanage’s late-morning feeding in one half day, with timings handled for you.',
      },
    ],
    relatedSafaris: [
      'half-day-nairobi-national-park-safari',
      'nairobi-national-park-half-day-tour-and-sheldrick-elephant-orphanage',
      'full-day-nairobi-national-park-safari',
    ],
    replace: [
      [
        '⚠ [EDITOR: confirm hours on KWS before publishing; we did not retrieve an official source in this research.]',
        'Check the current hours with KWS before you go, as they can change.',
      ],
      [
        '| Half day (about 4 hours) | Layovers, short stays |',
        '| Half day (about 5 hours) | Layovers, short stays |',
      ],
    ],
  },

  // ── 5 ───────────────────────────────────────────────────────────────────
  {
    file: '05-kenya-safari-in-december.md',
    category: 'planning',
    tags: ['december', 'best time to visit', 'masai mara', 'amboseli', 'christmas safari'],
    author: AUTHOR,
    cover: {
      src: IMG.amboseliElephantsKilimanjaro,
      alt: 'An elephant family with calves crossing a dusty track in Amboseli, with the slopes of Mount Kilimanjaro behind',
    },
    figures: [
      {
        after: 'Weather in December',
        layout: 'right',
        src: IMG.maraRiverAerial,
        alt: 'Aerial view of a shallow river in the Masai Mara with zebras crossing and two safari vehicles parked on the green bank',
        caption: 'After the short rains, the plains turn green and the rivers run again.',
      },
      {
        after: 'Is the Great Migration in Kenya in December?',
        layout: 'left',
        src: IMG.wildebeestLongGrass,
        alt: 'A herd of wildebeest standing close together in long green grass',
        caption: 'By December most of the migration herds have moved back south into Tanzania’s Serengeti.',
      },
      {
        after: 'What you can expect to see in December',
        layout: 'right',
        src: IMG.amboseliElephantHerd,
        alt: 'A large elephant family with a young calf walking across the dry Amboseli plains',
        caption: 'Amboseli’s elephant families are reliable year-round, and clear mornings can show Kilimanjaro.',
      },
      {
        after: 'Practical tips for a December safari',
        layout: 'left',
        src: IMG.bushBreakfastSunrise,
        alt: 'Guests in orange camp chairs watching the sunrise beside breakfast tables on the open plains',
        caption: 'Over Christmas, camps often run special menus — and may set minimum stays.',
      },
    ],
    galleries: [
      {
        after: 'Where to go in December',
        images: [
          {
            src: IMG.dianiBeach,
            alt: 'White sand and calm turquoise water on Diani Beach on the Kenyan coast',
            caption: 'Diani Beach',
          },
          {
            src: IMG.tsavoEastRedElephant,
            alt: 'A red-dusted elephant walking past zebras on the dry plains of Tsavo East',
            caption: 'Tsavo East',
          },
          {
            src: IMG.nakuruFlamingoFlock,
            alt: 'A flock of pink flamingos taking off from a lake in front of a forested hillside, near Nakuru',
            caption: 'Flamingos near Nakuru',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Sample December itineraries',
        safari: '5-days-amboseli-lake-naivasha-and-masai-mara-safari-from-nairobi',
        blurb: 'Elephants under Kilimanjaro, a lake day and the green-season Mara in one five-day loop.',
      },
    ],
    relatedSafaris: [
      '5-days-amboseli-lake-naivasha-and-masai-mara-safari-from-nairobi',
      '3-days-masai-mara-safari',
      '2-days-tsavo-east-safari-from-diani-beach',
    ],
  },

  // ── 6 ───────────────────────────────────────────────────────────────────
  {
    file: '06-masai-mara-hot-air-balloon-safari.md',
    category: 'destinations',
    tags: ['masai mara', 'hot air balloon', 'balloon safari', 'honeymoon', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.balloonOverGrassland,
      alt: 'A green-striped hot air balloon floating low over grassland beside a flat-topped acacia and a dirt track',
    },
    figures: [
      {
        after: 'How much does a Mara balloon safari cost?',
        layout: 'wide',
        src: IMG.balloonAboveVehicles,
        alt: 'A striped hot air balloon in the sky above safari vehicles on a dirt track through acacia woodland',
        caption: 'Flights launch at dawn; a support crew meets you with vehicles and breakfast where the balloon lands.',
      },
      {
        after: 'What actually happens on the flight',
        layout: 'right',
        src: IMG.lookingDownOnRiver,
        alt: 'Two passengers in hats looking down from high above onto a river winding through green plains',
        caption: 'About an hour in the air, with the river and plains opening up below you.',
      },
      {
        after: 'Is a balloon safari worth the money?',
        layout: 'left',
        tall: true,
        src: IMG.vehicleSilhouetteSunset,
        alt: 'A safari vehicle with guests on board silhouetted on a ridge against an orange sunrise sky',
        caption: 'Not flying? A sunrise game drive is the alternative, and often the best drive of the day.',
      },
      {
        after: 'How to book',
        layout: 'right',
        src: IMG.bushBreakfastSunrise,
        alt: 'Guests in orange camp chairs beside a laid breakfast table on the open plains at sunrise',
        caption: 'Most flights end with a bush breakfast on the plains.',
      },
    ],
    galleries: [
      {
        after: 'Best time to go',
        images: [
          {
            src: IMG.migrationRiverCrossing,
            alt: 'A long column of wildebeest crossing a river during the Great Migration',
            caption: 'Migration season: the priciest time to fly',
          },
          {
            src: IMG.elephantsPastTents,
            alt: 'An elephant herd with calves walking past green safari tents',
            caption: 'Elephants passing camp',
          },
          {
            src: IMG.lionCoupleGoldenLight,
            alt: 'A male lion and a lioness resting on green grass in warm light',
            caption: 'Lions after the morning drive',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Best time to go',
        safari: '3-days-masai-mara-safari',
        blurb: 'Two nights in the Mara gives you a spare dawn for a balloon flight without losing a game drive.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-safari',
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '4-days-lake-naivasha-and-masai-mara-safari',
    ],
    replace: [
      ['[EDITOR: only if confirmed] Ask us to build a Mara itinerary around a sunrise flight on [Plan My Safari](/en/plan-my-safari).', 'Tell us your dates and what matters most to you on [Plan My Safari](/en/plan-my-safari), and mention the balloon flight if you are interested.'],
      ['and tell us you\'d like to add a balloon morning.', 'and ask us about adding a balloon morning.'],
    ],
  },

  // ── 7 ───────────────────────────────────────────────────────────────────
  {
    file: '07-tsavo-east-safari-from-diani.md',
    category: 'destinations',
    tags: ['tsavo east', 'diani beach', 'day trips', 'coast safari', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.tsavoEastRedElephant,
      alt: 'A red-dusted elephant walking past a line of zebras on the dry red plains of Tsavo East',
    },
    figures: [
      {
        after: 'How far is Tsavo East from Diani?',
        layout: 'wide',
        src: IMG.dianiBeach,
        alt: 'A wide white-sand beach with calm turquoise water and trees along the shore at Diani',
        caption: 'From Diani’s beaches to Tsavo’s red plains is an early start and a few hours’ drive.',
      },
      {
        after: 'Day trip vs 2-day safari at a glance',
        layout: 'wide',
        position: 'end',
        src: IMG.elephantGoldenSunset,
        alt: 'An elephant walking through golden grass at sunset, with grazing herds and a lone acacia behind',
        caption: 'Late-afternoon light is the reason many people stay the night.',
      },
      {
        after: 'What the 2-day safari adds',
        layout: 'left',
        src: IMG.elephantCalfSilhouette,
        alt: 'An elephant and her calf silhouetted against a low orange sun over the grassland',
        caption: 'Staying overnight buys you the late-afternoon and sunrise drives.',
      },
      {
        after: 'What can you see in Tsavo East?',
        layout: 'right',
        src: IMG.topiBesideVehicle,
        alt: 'Topi antelope grazing in golden grass in front of a pop-up-roof safari vehicle with guests',
        caption: 'Open country and big distances mean long, clear views of plains game.',
      },
      {
        after: 'Practical tips for beach holidaymakers',
        layout: 'left',
        src: IMG.emptyBeachFootprints,
        alt: 'Footprints across an empty white-sand beach beside a calm turquoise sea, with palms in the distance',
        caption: 'Dress for dust: swap beach sandals for closed shoes, and bring a scarf or hat.',
      },
    ],
    galleries: [
      {
        after: 'Best time to go',
        images: [
          {
            src: IMG.tsavoWestGiraffes,
            alt: 'A group of giraffes browsing among green bushes on red earth in Tsavo West',
            caption: 'Giraffes in neighbouring Tsavo West',
          },
          {
            src: IMG.hornbillsOnBranch,
            alt: 'Two yellow-billed hornbills perched on a bare branch against a blue sky',
            caption: 'Yellow-billed hornbills',
          },
          {
            src: IMG.zebrasCloseUp,
            alt: 'Two zebras standing close together in dry grass',
            caption: 'Zebras in the dry season',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'What a typical day trip looks like',
        safari: 'tsavo-east-national-park-day-trip-from-diani-or-1-day-tsavo-east-safari',
        blurb: 'Early pick-up from your Diani hotel, game drives in Tsavo East, back at the coast the same evening.',
      },
    ],
    relatedSafaris: [
      'tsavo-east-national-park-day-trip-from-diani-or-1-day-tsavo-east-safari',
      '2-days-tsavo-east-safari-from-diani-beach',
    ],
    replace: [
      ['*Prices as shown on our tour pages on 24 October 2026;', '*Prices as shown on our tour pages, checked 30 October 2026;'],
    ],
  },

  // ── 8 ───────────────────────────────────────────────────────────────────
  {
    file: '08-gorilla-permit-price-2027-uganda-vs-rwanda.md',
    category: 'planning',
    tags: ['gorilla trekking', 'gorilla permit', 'uganda', 'rwanda', 'bwindi'],
    author: AUTHOR,
    featured: true,
    cover: {
      src: IMG.gorillaMgahinga,
      alt: 'An adult mountain gorilla sitting among green foliage and looking towards the camera in Mgahinga Gorilla National Park',
    },
    figures: [
      {
        after: 'Gorilla permit prices at a glance',
        layout: 'wide',
        position: 'end',
        src: IMG.nyungweMistyForest,
        alt: 'Mist rising from steep, densely forested hills in Nyungwe Forest, Rwanda',
        caption: 'Rwanda’s Nyungwe Forest, where many trips add chimpanzee tracking to a gorilla trek.',
      },
      {
        after: 'Rwanda: US$1,500, with promotions for residents',
        layout: 'right',
        src: IMG.gorillaFamilyRwandaTour,
        alt: 'A group of mountain gorillas, including a youngster, resting together in dense green vegetation',
        caption: 'A permit buys one visit of up to an hour with a habituated gorilla family.',
      },
      {
        after: 'Uganda: US$800 now, a reported rise for 2027',
        layout: 'left',
        tall: true,
        src: IMG.youngGorillaUgandaTour,
        alt: 'A young mountain gorilla lying in thick green undergrowth and looking up at the camera',
        caption: 'Uganda’s permit costs about half of Rwanda’s today, but a rise has been reported for 2027.',
      },
      {
        after: 'What the permit includes (and doesn\'t)',
        layout: 'right',
        src: IMG.hikersGreenHills,
        alt: 'A line of hikers with day packs walking a dirt trail through steep green hills',
        caption: 'Treks can be long, steep and muddy; porters are optional but recommended, and the fee supports local communities.',
      },
      {
        after: 'How far ahead to book',
        layout: 'left',
        src: IMG.lakeBunyonyi,
        alt: 'Islands and inlets of Lake Bunyonyi under a cloudy sky, seen from the hills above',
        caption: 'Lake Bunyonyi in south-west Uganda, a popular place to rest before or after a trek.',
      },
    ],
    galleries: [
      {
        after: 'Total trip cost: which is cheaper?',
        images: [
          {
            src: IMG.chimpsKibale,
            alt: 'Two chimpanzees among palm fronds and leaves in Kibale National Park, Uganda',
            caption: 'Chimpanzees in Kibale, Uganda',
          },
          {
            src: IMG.kigaliCity,
            alt: 'Kigali from above: office blocks and red-roofed houses among trees on a green hillside',
            caption: 'Kigali, Rwanda’s capital',
          },
          {
            src: IMG.colobusMonkey,
            alt: 'A black-and-white colobus monkey sitting on a lichen-covered branch',
            caption: 'A black-and-white colobus monkey',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Total trip cost: which is cheaper?',
        safari: 'rwanda-gorilla-and-chimpanzee-trek',
        blurb: 'Gorillas in Volcanoes and chimps in Nyungwe — see what a full Rwanda itinerary includes.',
      },
    ],
    relatedSafaris: ['rwanda-gorilla-and-chimpanzee-trek', 'primates-of-uganda'],
    replace: [
      ['| ⚠ sources conflict ($500 vs $1,500) |', '| Sources conflict ($500 vs $1,500) |'],
      ['⚠ **Important caveats:** The Rwanda numbers rest on news coverage of a Rwanda Development Board announcement of 5 January 2026, which we couldn\'t read at source.', '⚠ **Important caveats:** The Rwanda numbers rest on news coverage of a Rwanda Development Board announcement of 5 January 2026.'],
    ],
  },

  // ── 9 ───────────────────────────────────────────────────────────────────
  {
    file: '09-lake-nakuru-vs-lake-naivasha-day-trip.md',
    category: 'destinations',
    tags: ['lake nakuru', 'lake naivasha', 'day trips', 'crescent island', 'nairobi'],
    author: AUTHOR,
    cover: {
      src: IMG.flamingosShallows,
      alt: 'Flamingos wading in shallow water among tufts of green reeds',
    },
    figures: [
      {
        after: 'Quick comparison',
        layout: 'wide',
        position: 'end',
        src: IMG.nakuruFlamingoFlock,
        alt: 'A large flock of pink flamingos taking off from the shallows in front of a forested hillside',
        caption: 'Flamingo numbers rise and fall with the water level, so ask about the current situation before you go.',
      },
      {
        after: 'Lake Nakuru: the safari day',
        layout: 'right',
        tall: true,
        src: IMG.buffaloLongGrass,
        alt: 'A Cape buffalo with heavy curved horns grazing in long grass',
        caption: 'Lake Nakuru is a proper game drive: buffalo, rhino and big bird colonies on the shore.',
      },
      {
        after: 'Lake Naivasha: the lake day',
        layout: 'left',
        tall: true,
        src: IMG.boatOnLake,
        alt: 'A covered boat carrying passengers across a calm lake fringed with yellow fever trees',
        caption: 'A boat safari is the heart of a Naivasha day: hippos, fish eagles and waterbirds.',
      },
      {
        after: 'Which should you choose? A simple decision guide',
        layout: 'right',
        src: IMG.giraffeAboveLake,
        alt: 'A giraffe standing among acacia scrub above a lake, with a volcanic peak on the hazy horizon',
        caption: 'Choose by what matters most: big game, or time on and beside the water.',
      },
      {
        after: 'Practical tips',
        layout: 'wide',
        src: IMG.waterbuckFeverTrees,
        alt: 'A male waterbuck with long ridged horns standing in grassland, with impala and yellow fever trees behind',
        caption: 'Bring binoculars: both lakes reward a slow look along the shoreline.',
      },
    ],
    galleries: [
      {
        after: 'Choose your day trip',
        images: [
          {
            src: IMG.hipposInShallows,
            alt: 'Two hippos surfacing in brown, reedy shallows with only their heads above the water',
            caption: 'Hippos in the shallows',
          },
          {
            src: IMG.nakuruPelicans,
            alt: 'Pelicans flying low over Lake Nakuru in front of a forest of yellow fever trees',
            caption: 'Pelicans at Lake Nakuru',
          },
          {
            src: IMG.hellsGateCliffs,
            alt: 'Red and cream cliffs rising above green grassland in Hell’s Gate National Park',
            caption: 'Hell’s Gate, near Lake Naivasha',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Can you do both in a day?',
        safari: '2-days-lake-nakuru-and-naivasha-safari',
        blurb: 'Rhino at Nakuru, then a boat and walking safari at Naivasha — without the 14-hour day.',
      },
    ],
    relatedSafaris: [
      'lake-nakuru-national-park-day-trip',
      'lake-naivasha-day-trip-from-nairobi-or-crescent-island-and-boat-safari',
      '2-days-lake-nakuru-and-naivasha-safari',
    ],
    replace: [
      ['Prices are from our tour pages on 24 October 2026 and fall with larger groups;', 'Prices are from our tour pages, checked 30 October 2026, and fall with larger groups;'],
    ],
  },

  // ── 10 ──────────────────────────────────────────────────────────────────
  {
    file: '10-kenya-tanzania-combined-safari-border.md',
    category: 'planning',
    tags: ['kenya and tanzania', 'border crossing', 'serengeti', 'masai mara', 'great migration'],
    author: AUTHOR,
    cover: {
      src: IMG.dirtRoadPlains,
      alt: 'A safari vehicle far along a long, straight dirt road across open plains dotted with acacias',
    },
    figures: [
      {
        after: 'Why combine Kenya and Tanzania?',
        layout: 'wide',
        src: IMG.ngorongoroCraterHerds,
        alt: 'Herds of wildebeest and zebra grazing across the green floor of the Ngorongoro Crater below its rim',
        caption: 'One trip, two countries: Kenya’s parks and Tanzania’s Ngorongoro and Serengeti.',
      },
      {
        after: 'Route 1: Amboseli to Arusha via Namanga',
        layout: 'wide',
        src: IMG.amboseliElephantHerd,
        alt: 'An elephant family with a young calf crossing the dusty Amboseli plains',
        caption: 'Route 1 starts with Amboseli’s elephants before crossing at Namanga.',
      },
      {
        after: 'Route 2: Masai Mara to Serengeti via Isebania/Sirari',
        layout: 'wide',
        src: IMG.serengetiSign,
        alt: 'The carved Serengeti National Park entrance sign on the open, dry plains',
        caption: 'Route 2 links the Mara and the Serengeti — the same ecosystem, two countries.',
      },
      {
        after: 'The border rule most guides skip',
        layout: 'right',
        tall: true,
        src: IMG.arushaWildebeest,
        alt: 'Wildebeest grazing on a green plain below forested hills in Arusha National Park',
        caption: 'Arusha is the gateway to Tanzania’s northern circuit: Lake Manyara, Ngorongoro and the Serengeti.',
      },
      {
        after: 'Entry requirements: two countries, two sets of rules',
        layout: 'left',
        tall: true,
        src: IMG.mountMeru,
        alt: 'The broad summit of Mount Meru under cloud, rising above trees and rooftops',
        caption: 'Mount Meru rises above Arusha, where Route 1 heads after the Namanga border.',
      },
      {
        after: 'Fly instead of drive?',
        layout: 'wide',
        src: IMG.aircraftLanding,
        alt: 'A single-engine light aircraft coming in to land on a grass airstrip under heavy grey cloud',
        caption: 'Light aircraft turn a long overland day into a short hop, at a price.',
      },
      {
        after: 'Timing the migration',
        layout: 'wide',
        src: IMG.wildebeestLinesPlains,
        alt: 'Long lines of wildebeest crossing open grassland under a cloudy sky',
        caption: 'The herds move between the Serengeti and the Mara through the year.',
      },
    ],
    galleries: [
      {
        after: 'How many days do you need?',
        images: [
          {
            src: IMG.ngorongoroZebra,
            alt: 'A zebra walking across the grassy floor of the Ngorongoro Crater',
            caption: 'Zebra in the Ngorongoro Crater',
          },
          {
            src: IMG.tarangireElephants,
            alt: 'A line of elephants crossing a dirt track through green woodland and palms in Tarangire National Park',
            caption: 'Elephants in Tarangire',
          },
          {
            src: IMG.buffaloHerd,
            alt: 'A large herd of Cape buffalo grazing on green grassland',
            caption: 'A buffalo herd on the plains',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Route 1: Amboseli to Arusha via Namanga',
        safari: '7-day-kenya-and-tanzania-safari',
        blurb: 'Amboseli, Lake Manyara, the Serengeti and the Ngorongoro Crater via the Namanga border.',
      },
      {
        after: 'Route 2: Masai Mara to Serengeti via Isebania/Sirari',
        safari: '8-day-kenya-and-tanzania-safari',
        blurb: 'The Mara and the Serengeti in one trip, with the border crossing handled for you.',
      },
    ],
    relatedSafaris: [
      '7-day-kenya-and-tanzania-safari',
      '8-day-kenya-and-tanzania-safari',
      'masai-mara-and-serengeti-safaris',
    ],
    replace: [
      ['(page as of 24 October 2026). [EDITOR: confirm before publishing.]', '(checked 30 October 2026).'],
    ],
  },
  // ── 11 ──────────────────────────────────────────────────────────────────
  {
    file: '11-best-luxury-safari-lodges-masai-mara.md',
    category: 'destinations',
    tags: ['masai mara', 'luxury safari', 'safari lodges', 'conservancies', 'kenya'],
    author: AUTHOR,
    featured: true,
    cover: {
      src: IMG.elephantsPastTents,
      alt: 'An elephant herd with calves walking past green canvas safari tents below wooded hills',
    },
    figures: [
      {
        after: 'What is the best luxury lodge in the Masai Mara?',
        layout: 'right',
        src: IMG.tentInterior,
        alt: 'Inside a luxury safari tent: a wooden bed with a travel trunk, woven baskets on the wall and armchairs by a window onto the bush',
        caption: 'At the top end, "tent" means a full suite under canvas.',
      },
      {
        after: "Understanding the Mara's lodge locations",
        layout: 'wide',
        src: IMG.maraRiverAerial,
        alt: 'Aerial view of a shallow river in the Masai Mara with zebras crossing and two safari vehicles parked on the green bank',
        caption: 'The Mara River runs through the reserve; camps near it are closest to the migration crossings.',
      },
      {
        after: 'Which lodges are best for the Great Migration?',
        layout: 'left',
        src: IMG.migrationRiverCrossing,
        alt: 'A long column of wildebeest crossing a brown river between wooded banks during the Great Migration',
        caption: 'Crossing days are unpredictable, so a riverside base saves hours of driving.',
      },
      {
        after: 'Fly-in or drive from Nairobi?',
        layout: 'wide',
        src: IMG.aircraftLanding,
        alt: 'A single-engine light aircraft coming in to land on a grass airstrip under heavy grey cloud',
        caption: 'Light aircraft reach the Mara airstrips in under an hour from Nairobi.',
      },
      {
        after: 'How many nights should you stay in the Masai Mara?',
        layout: 'right',
        src: IMG.bushBreakfastSunrise,
        alt: 'Four guests in orange camp chairs watching the sun rise over the plains, with breakfast laid out on folding tables',
        caption: 'Three nights gives you time for a slow morning like this one.',
      },
    ],
    galleries: [
      {
        after: 'Best luxury lodges for families, couples, first-timers and photographers',
        images: [
          {
            src: IMG.balloonOverGrassland,
            alt: 'A green-striped hot air balloon floating low over grassland beside a flat-topped acacia',
            caption: 'A sunrise balloon flight for couples',
          },
          {
            src: IMG.lionCoupleGoldenLight,
            alt: 'A maned male lion and a lioness resting together on green grass in evening light',
            caption: 'Big cats for photographers',
          },
          {
            src: IMG.guestsOpenVehicleWildebeest,
            alt: 'Guests in an open-sided safari vehicle watching wildebeest run across a dusty riverbed',
            caption: 'Migration action for first-timers',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'When should you book a migration-season lodge?',
        safari: '3-days-masai-mara-great-wildebeest-migration-safari',
        blurb: 'A ready-made migration itinerary that we can upgrade to any of the lodges in this guide.',
      },
    ],
    relatedSafaris: [
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '3-days-masai-mara-great-wildebeest-migration-safari',
      '4-days-lake-naivasha-and-masai-mara-safari',
    ],
  },

  // ── 12 ──────────────────────────────────────────────────────────────────
  {
    file: '12-best-hotels-in-nairobi-before-after-safari.md',
    category: 'planning',
    tags: ['nairobi', 'hotels', 'where to stay', 'safari planning', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.nairobiSkyline,
      alt: 'Nairobi’s city-centre skyline, with the round-topped Kenyatta International Convention Centre tower, seen across trees and a rail yard',
    },
    figures: [
      {
        after: 'Where should you stay in Nairobi before a safari?',
        layout: 'wide',
        position: 'end',
        src: IMG.airstripLightAircraft,
        alt: 'A white light aircraft parked on a red-earth bush airstrip edged by trees',
        caption: 'Most flights to the Masai Mara leave from Wilson Airport, so where you sleep the night before matters.',
      },
      {
        after: "Karen and Langata: the safari traveller's favourite",
        layout: 'wide',
        src: IMG.lionPairNnp,
        alt: 'A male lion and a lioness standing in long grass, looking towards the camera',
        caption: 'Karen and Langata sit beside Nairobi National Park, home to lion and rhino.',
      },
      {
        after: 'Nairobi with children',
        layout: 'left',
        src: IMG.zebrasCloseUp,
        alt: 'Two zebras standing close together in dry grass, one resting its head on the other’s back',
        caption: 'A short game drive fits easily into a family day in Nairobi.',
      },
      {
        after: 'How to use a spare day in Nairobi',
        layout: 'right',
        src: IMG.vehiclesOnTrack,
        alt: 'Several safari vehicles spaced out along a winding dirt track across open grassland',
        caption: 'A morning game drive is the best use of a spare few hours.',
      },
      {
        after: 'Safety, transfers and practical tips',
        layout: 'left',
        src: IMG.divineGuideVehicle,
        alt: 'A Divine Travel Nest Safaris team member in a branded hoodie standing beside a safari Land Cruiser parked in town',
        caption: 'A pre-booked driver who meets you at arrivals is the simplest start.',
      },
    ],
    galleries: [
      {
        after: "Karen and Langata: the safari traveller's favourite",
        images: [
          {
            src: IMG.rhinosByTrack,
            alt: 'Two rhinos on the grassy edge of a dirt track, watched from a safari vehicle',
            caption: 'Rhinos beside the track',
          },
          {
            src: IMG.nnpGateDivineVehicle,
            alt: 'A Divine Travel Nest Safaris Land Cruiser at the Nairobi National Park main gate',
            caption: 'Nairobi National Park main gate',
          },
          {
            src: IMG.lionessWithCubs,
            alt: 'A lioness lying in dry grass with her cubs curled up against her',
            caption: 'A lioness with her cubs',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How we choose your Nairobi hotel',
        safari: 'nairobi-national-park-half-day-tour-and-sheldrick-elephant-orphanage',
        blurb: 'Game drive and the elephant orphanage in one half day, easy to fit around a Nairobi hotel night.',
      },
    ],
    relatedSafaris: [
      'half-day-nairobi-national-park-safari',
      'nairobi-national-park-half-day-tour-and-sheldrick-elephant-orphanage',
      'full-day-nairobi-national-park-safari',
    ],
  },

  // ── 13 ──────────────────────────────────────────────────────────────────
  {
    file: '13-best-beach-resorts-diani-beach-and-bush.md',
    category: 'destinations',
    tags: ['diani beach', 'beach resorts', 'beach and bush', 'honeymoon', 'kenya coast'],
    author: AUTHOR,
    cover: {
      src: IMG.dianiBeach,
      alt: 'A wide white-sand beach with calm turquoise water and trees along the shore at Diani',
    },
    figures: [
      {
        after: "Why Diani is Kenya's favourite beach-and-bush finish",
        layout: 'right',
        src: IMG.emptyBeachFootprints,
        alt: 'Footprints across an empty white-sand beach beside a calm turquoise sea, with palms in the distance',
        caption: 'After early game drives, an empty beach is the perfect reset.',
      },
      {
        after: 'How to get to Diani from your safari',
        layout: 'left',
        src: IMG.airstripLightAircraft,
        alt: 'A white light aircraft parked on a red-earth airstrip edged by trees',
        caption: 'Flying to Ukunda puts you on the beach the same afternoon.',
      },
      {
        after: 'Things to do in Diani between beach days',
        layout: 'right',
        tall: true,
        src: IMG.colobusMonkey,
        alt: 'A black-and-white colobus monkey sitting on a lichen-covered branch',
        caption: 'Diani’s coastal forest is home to black-and-white colobus monkeys.',
      },
      {
        after: 'Add one more safari from Diani',
        layout: 'wide',
        src: IMG.tsavoEastRedElephant,
        alt: 'A red-dusted elephant walking past zebras on the dry red plains of Tsavo East',
        caption: 'Tsavo East’s red elephants are a day trip or an overnight from Diani.',
      },
      {
        after: 'Practical tips for your Diani stay',
        layout: 'wide',
        position: 'end',
        src: IMG.kisiteMangroves,
        alt: 'Aerial view of mangrove-fringed islands in shallow turquoise water at Kisite-Mpunguti',
        caption: 'Plan reef and boat trips around the tides.',
      },
    ],
    galleries: [
      {
        after: 'Diani, Watamu or Zanzibar?',
        images: [
          {
            src: IMG.watamuBeach,
            alt: 'A coral rock outcrop on a white-sand beach beside turquoise water at Watamu',
            caption: 'Watamu',
          },
          {
            src: IMG.zanzibarCoast,
            alt: 'Aerial view of turquoise water along the Zanzibar coast, with beachfront hotels and a jetty',
            caption: 'Zanzibar',
          },
          {
            src: IMG.malindiPalms,
            alt: 'Coconut palms and beach umbrellas along the sand at Malindi',
            caption: 'Malindi',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Add one more safari from Diani',
        safari: 'tsavo-east-national-park-day-trip-from-diani-or-1-day-tsavo-east-safari',
        blurb: 'Early pick-up from your Diani hotel, game drives in Tsavo East, back by the evening.',
      },
    ],
    relatedSafaris: [
      'tsavo-east-national-park-day-trip-from-diani-or-1-day-tsavo-east-safari',
      '2-days-tsavo-east-safari-from-diani-beach',
      '4-days-lake-naivasha-and-masai-mara-safari',
    ],
  },

  // ── 14 ──────────────────────────────────────────────────────────────────
  {
    file: '14-where-to-stay-gorilla-trekking-bwindi-volcanoes.md',
    category: 'planning',
    tags: ['gorilla trekking', 'bwindi', 'volcanoes national park', 'uganda', 'rwanda'],
    author: AUTHOR,
    cover: {
      src: IMG.youngGorillaUgandaTour,
      alt: 'A young mountain gorilla lying in thick green undergrowth and looking up at the camera',
    },
    figures: [
      {
        after: 'Rwanda or Uganda: how the lodge choice differs',
        layout: 'wide',
        position: 'end',
        src: IMG.nyungweMistyForest,
        alt: 'Mist rising from steep, densely forested hills in Nyungwe Forest, Rwanda',
        caption: 'Both countries’ gorillas live in steep, high mountain forest.',
      },
      {
        after: 'Adding chimpanzees: where to stay in Nyungwe',
        layout: 'right',
        src: IMG.chimpsKibale,
        alt: 'Two chimpanzees among palm fronds and leaves in Kibale National Park, Uganda',
        caption: 'Chimpanzees in Kibale, Uganda’s classic chimp-tracking forest.',
      },
      {
        after: 'Luxury lodge, mid-range or community lodge?',
        layout: 'left',
        src: IMG.gorillaFamilyRwandaTour,
        alt: 'A group of mountain gorillas, including a youngster, resting together in dense green vegetation',
        caption: 'The encounter is the same whichever lodge you choose.',
      },
      {
        after: 'What a gorilla trekking day looks like at your lodge',
        layout: 'right',
        src: IMG.hikersGreenHills,
        alt: 'A line of hikers with day packs walking a dirt trail through steep green hills',
        caption: 'Treks can take anything from one to several hours.',
      },
      {
        after: 'Getting to your gorilla lodge',
        layout: 'left',
        src: IMG.kigaliCity,
        alt: 'Kigali from above: office blocks and red-roofed houses among trees on a green hillside',
        caption: 'Most Rwanda gorilla trips begin in Kigali.',
      },
      {
        after: 'The Gorilla Habituation Experience',
        layout: 'wide',
        src: IMG.gorillaMgahinga,
        alt: 'An adult mountain gorilla sitting among green foliage and looking towards the camera',
        caption: 'The Habituation Experience gives you much longer with a gorilla family.',
      },
    ],
    galleries: [
      {
        after: 'Combine your gorilla lodge with more of Rwanda and Uganda',
        images: [
          {
            src: IMG.lakeBunyonyi,
            alt: 'Islands and inlets of Lake Bunyonyi under a cloudy sky, seen from the hills above',
            caption: 'Lake Bunyonyi, Uganda',
          },
          {
            src: IMG.lakeKivu,
            alt: 'Calm water and small wooded islands on Lake Kivu under a pale sky',
            caption: 'Lake Kivu, Rwanda',
          },
          {
            src: IMG.queenElizabethTreeLion,
            alt: 'A lioness resting on a thick tree branch in Queen Elizabeth National Park',
            caption: 'Queen Elizabeth NP, Uganda',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How to match your permit, lodge and transfers',
        safari: 'rwanda-gorilla-and-chimpanzee-trek',
        blurb: 'Gorillas in Volcanoes and chimps in Nyungwe, with permits, lodges and transfers arranged for you.',
      },
    ],
    relatedSafaris: ['rwanda-gorilla-and-chimpanzee-trek', 'primates-of-uganda'],
  },

  // ── 15 ──────────────────────────────────────────────────────────────────
  {
    file: '15-tented-camp-vs-lodge-vs-hotel-safari-accommodation.md',
    category: 'planning',
    tags: ['safari accommodation', 'tented camps', 'safari lodges', 'safari budget', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.tentInterior,
      alt: 'Inside a safari tent: a wooden bed with a travel trunk, woven baskets on the wall and armchairs by a window onto the bush',
    },
    figures: [
      {
        after: 'What is a tented camp?',
        layout: 'right',
        src: IMG.elephantsPastTents,
        alt: 'An elephant herd with calves walking past green canvas safari tents below wooded hills',
        caption: 'In an unfenced camp, wildlife sometimes walks right past your tent.',
      },
      {
        after: 'Are tented camps safe?',
        layout: 'left',
        src: IMG.lionCoupleGoldenLight,
        alt: 'A maned male lion and a lioness lying side by side on short green grass in warm evening light',
        caption: 'You may hear lions at night; stay in your tent after dark.',
      },
      {
        after: "A night in a tented camp: what it's really like",
        layout: 'right',
        tall: true,
        src: IMG.bushBreakfastSunrise,
        alt: 'Four guests in orange camp chairs watching the sun rise over the plains, with breakfast laid out on folding tables',
        caption: 'Many camps end a morning drive with breakfast in the bush.',
      },
      {
        after: 'What do budget, mid-range and luxury really mean?',
        layout: 'wide',
        position: 'end',
        src: IMG.vehiclesOnTrack,
        alt: 'Several safari vehicles spaced out along a winding dirt track across open grassland',
        caption: 'Budget tiers change the vehicle and the lodge, not the wildlife.',
      },
      {
        after: 'Inside the reserve, outside it, or in a conservancy?',
        layout: 'left',
        src: IMG.maraRiverAerial,
        alt: 'Aerial view of a shallow river in the Masai Mara with zebras crossing and two safari vehicles parked on the green bank',
        caption: 'Inside the reserve, you’re on the tracks at first light.',
      },
    ],
    galleries: [
      {
        after: 'Which accommodation suits you?',
        images: [
          {
            src: IMG.topiBesideVehicle,
            alt: 'Topi antelope in golden grass in front of a pop-up-roof safari vehicle with guests',
            caption: 'First-timers: an easy game drive',
          },
          {
            src: IMG.balloonAboveVehicles,
            alt: 'A striped hot air balloon in the sky above safari vehicles on a dirt track through acacia woodland',
            caption: 'Couples: a sunrise balloon flight',
          },
          {
            src: IMG.emptyBeachFootprints,
            alt: 'Footprints across an empty white-sand beach beside a calm turquoise sea',
            caption: 'Everyone: a beach finish',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Mixing styles on one trip',
        safari: '4-days-lake-naivasha-and-masai-mara-safari',
        blurb: 'Available at budget, mid-range and luxury level, so you choose the accommodation style.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-great-wildebeest-migration-safari',
      '4-days-lake-naivasha-and-masai-mara-safari',
      'the-ultimate-3-day-masai-mara-big-five-safari',
    ],
  },

  // ── 16 ──────────────────────────────────────────────────────────────────
  {
    file: '16-masai-mara-packages-for-kenyan-residents.md',
    category: 'planning',
    tags: ['masai mara', 'kenyan residents', 'resident rates', 'safari budget', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.openVehicleGoldenGrass,
      alt: 'An open-sided safari vehicle parked in tall golden grass, with a guest standing in the back looking out over the plains',
    },
    figures: [
      {
        after: 'What does a resident Masai Mara package include?',
        layout: 'right',
        src: IMG.divineGuideVehicle,
        alt: 'A Divine Travel Nest Safaris team member in a branded hoodie standing beside a safari Land Cruiser parked in town',
        caption: 'Most resident packages include a vehicle and driver-guide from Nairobi.',
      },
      {
        after: 'Getting from Nairobi to the Masai Mara',
        layout: 'wide',
        src: IMG.dirtRoadPlains,
        alt: 'A safari vehicle far along a long, straight dirt road between tall grass and scattered acacia trees',
        caption: 'The road trip takes five to six hours, and game viewing starts once you reach the reserve.',
      },
      {
        after: 'The best time for residents to visit the Masai Mara',
        layout: 'left',
        src: IMG.wildebeestLongGrass,
        alt: 'A herd of wildebeest standing close together in long green grass',
        caption: 'January to June brings the lower reserve fees.',
      },
      {
        after: 'Families: making the Mara work with children',
        layout: 'right',
        src: IMG.elephantsBesideVehicle,
        alt: 'An elephant family with a small calf feeding on green grass right beside a pop-up-roof safari vehicle full of guests',
        caption: 'Children aged 8 and under enter the reserve free.',
      },
    ],
    galleries: [
      {
        after: 'Masai Mara or another park? Resident alternatives',
        images: [
          {
            src: IMG.rhinosByTrack,
            alt: 'Two rhinos on the grassy edge of a dirt track, watched from a safari vehicle',
            caption: 'Rhinos closer to Nairobi',
          },
          {
            src: IMG.amboseliElephantsKilimanjaro,
            alt: 'An elephant family with calves crossing a dusty track in Amboseli, with the slopes of Mount Kilimanjaro behind',
            caption: 'Amboseli’s elephants',
          },
          {
            src: IMG.nakuruPelicans,
            alt: 'Pelicans flying low over Lake Nakuru in front of a forest of yellow fever trees',
            caption: 'Birdlife at Lake Nakuru',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How much does a Masai Mara package cost for residents?',
        safari: 'the-ultimate-3-day-masai-mara-big-five-safari',
        blurb: 'Our classic three-day Mara trip. Ask for resident pricing in KSh.',
      },
    ],
    relatedSafaris: [
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '4-days-lake-nakuru-and-masai-mara-group-joining-safari',
      '4-days-lake-naivasha-and-masai-mara-safari',
    ],
  },

  // ── 17 ──────────────────────────────────────────────────────────────────
  {
    file: '17-christmas-new-year-safari-kenya.md',
    category: 'planning',
    tags: ['christmas safari', 'new year safari', 'short safaris', 'kenya', 'family safari'],
    author: AUTHOR,
    cover: {
      src: IMG.bushBreakfastSunrise,
      alt: 'Four guests in orange camp chairs watching the sun rise over the plains, with breakfast laid out on folding tables beside them',
    },
    figures: [
      {
        after: 'Why go on safari at Christmas or New Year?',
        layout: 'right',
        src: IMG.elephantCalfSilhouette,
        alt: 'An elephant and her calf silhouetted against a low orange sun over the grassland',
        caption: 'Many parks have young animals over the festive season.',
      },
      {
        after: 'Which festive safari suits your group?',
        layout: 'wide',
        position: 'end',
        src: IMG.boatOnLake,
        alt: 'A covered boat carrying passengers across a calm lake fringed with yellow fever trees',
        caption: 'A boat ride on one of the Rift Valley lakes is an easy family outing.',
      },
      {
        after: "What's the weather like at Christmas and New Year?",
        layout: 'left',
        src: IMG.dirtRoadMoodySky,
        alt: 'A safari vehicle on a red dirt track through grassland and acacia trees under a dramatic cloudy sky',
        caption: 'Late-December showers are usually short.',
      },
      {
        after: 'Making a festive safari work for families',
        layout: 'right',
        src: IMG.elephantsBesideVehicle,
        alt: 'An elephant family with a small calf feeding on green grass right beside a pop-up-roof safari vehicle full of guests',
        caption: 'A private vehicle lets the day run at your family’s pace.',
      },
    ],
    galleries: [
      {
        after: 'Short safari ideas from Nairobi',
        images: [
          {
            src: IMG.lionCoupleGoldenLight,
            alt: 'A maned male lion and a lioness lying side by side on short green grass in warm evening light',
            caption: 'Big cats in the Mara',
          },
          {
            src: IMG.amboseliElephantHerd,
            alt: 'A large elephant family with a young calf walking across the dry Amboseli plains',
            caption: 'Elephant families in Amboseli',
          },
          {
            src: IMG.flamingosShallows,
            alt: 'Flamingos wading in shallow water among tufts of green reeds',
            caption: 'Birdlife on the lakes',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'A sample Christmas itinerary: 24–27 December, Naivasha and the Mara',
        safari: '4-days-lake-naivasha-and-masai-mara-safari',
        blurb: 'Four days with a night at the lake. We can run it on these festive dates.',
      },
    ],
    relatedSafaris: [
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '2-days-amboseli-safari',
      '2-days-lake-nakuru-and-naivasha-safari',
    ],
  },

  // ── 18 ──────────────────────────────────────────────────────────────────
  {
    file: '18-amboseli-vs-tsavo.md',
    category: 'destinations',
    tags: ['amboseli', 'tsavo', 'elephants', 'park comparison', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.amboseliElephantsKilimanjaro,
      alt: 'An elephant family with calves crossing a dusty track in Amboseli, with the slopes of Mount Kilimanjaro behind',
    },
    figures: [
      {
        after: 'Which park is better for elephants?',
        layout: 'right',
        src: IMG.tsavoEastRedElephant,
        alt: 'A red-dusted elephant walking past zebras on the dry plains of Tsavo East',
        caption: 'Tsavo’s elephants take their colour from the red soil.',
      },
      {
        after: 'Scenery and landscape',
        layout: 'wide',
        src: IMG.tsavoWestGiraffes,
        alt: 'A group of giraffes browsing among green bushes on red earth in Tsavo West',
        caption: 'Tsavo West is hillier and greener than Amboseli.',
      },
      {
        after: 'Other wildlife: beyond the elephants',
        layout: 'left',
        src: IMG.buffaloHerd,
        alt: 'A large herd of Cape buffalo grazing on green grassland',
        caption: 'Buffalo are common in both parks.',
      },
      {
        after: 'Best time to visit',
        layout: 'right',
        src: IMG.elephantGoldenSunset,
        alt: 'An elephant walking through golden grass at sunset, with grazing herds and a lone acacia behind',
        caption: 'Dry-season evenings bring warm light for photographs.',
      },
    ],
    galleries: [
      {
        after: 'Photography tips for both parks',
        images: [
          {
            src: IMG.amboseliElephantHerd,
            alt: 'A large elephant family with a young calf walking across the dry Amboseli plains',
            caption: 'Amboseli: families on open plains',
          },
          {
            src: IMG.elephantCalfSilhouette,
            alt: 'An elephant and her calf silhouetted against a low orange sun over the grassland',
            caption: 'Backlight at sunset',
          },
          {
            src: IMG.elephantsBesideVehicle,
            alt: 'An elephant family with a small calf feeding on green grass right beside a pop-up-roof safari vehicle full of guests',
            caption: 'Close encounters from the vehicle',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Can you combine Amboseli and Tsavo?',
        safari: 'amboseli-and-kilimanjaro-elephant-safari',
        blurb: 'Five days in elephant country, which we can extend into Tsavo and the coast.',
      },
    ],
    relatedSafaris: [
      '2-days-amboseli-safari',
      'amboseli-day-trip-from-nairobi',
      '2-days-tsavo-east-safari-from-diani-beach',
    ],
  },

  // ── 19 ──────────────────────────────────────────────────────────────────
  {
    file: '19-3-day-gorilla-trekking-kigali-or-entebbe.md',
    category: 'destinations',
    tags: ['gorilla trekking', 'rwanda', 'uganda', 'bwindi', 'volcanoes national park'],
    author: AUTHOR,
    cover: {
      src: IMG.gorillaFamilyRwandaTour,
      alt: 'A group of mountain gorillas, including a youngster, resting together in dense green vegetation',
    },
    figures: [
      {
        after: 'Can you really go gorilla trekking in three days?',
        layout: 'right',
        src: IMG.youngGorillaUgandaTour,
        alt: 'A young mountain gorilla lying in thick green undergrowth and looking up at the camera',
        caption: 'Your permit allows up to one hour with a habituated family.',
      },
      {
        after: 'Route 1: Kigali to Volcanoes National Park (Rwanda)',
        layout: 'left',
        src: IMG.kigaliCity,
        alt: 'Kigali from above: office blocks and red-roofed houses among trees on a green hillside',
        caption: 'Kigali is about 2.5–3 hours from Volcanoes National Park.',
      },
      {
        after: 'Route 2: Kigali to Bwindi via the border (Uganda)',
        layout: 'right',
        src: IMG.gorillaBwindiUndergrowth,
        alt: 'A mountain gorilla in Bwindi Impenetrable Forest sitting in dense green undergrowth, half hidden by leaves',
        caption: 'Bwindi’s southern sectors are closer to Kigali than to Entebbe.',
      },
      {
        after: 'Physical fitness and what to expect on the trek',
        layout: 'wide',
        src: IMG.hikersGreenHills,
        alt: 'A line of hikers with day packs walking a dirt trail through steep green hills',
        caption: 'Trails are steep and often muddy; a porter makes a big difference.',
      },
    ],
    galleries: [
      {
        after: 'Combining gorillas with a Kenya or Tanzania safari',
        images: [
          {
            src: IMG.lakeBunyonyi,
            alt: 'Islands and inlets of Lake Bunyonyi under a cloudy sky, seen from the hills above',
            caption: 'Lake Bunyonyi, Uganda',
          },
          {
            src: IMG.nyungweMistyForest,
            alt: 'Mist rising from steep, densely forested hills in Nyungwe Forest, Rwanda',
            caption: 'Nyungwe Forest, Rwanda',
          },
          {
            src: IMG.chimpsKibale,
            alt: 'Two chimpanzees among palm fronds and leaves in Kibale National Park, Uganda',
            caption: 'Chimpanzees in Kibale, Uganda',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Sample itinerary: 3 days in Rwanda from Kigali',
        safari: 'rwanda-gorilla-and-chimpanzee-trek',
        blurb: 'Five days: gorillas in Volcanoes plus chimpanzee tracking in Nyungwe.',
      },
    ],
    relatedSafaris: [
      'rwanda-gorilla-and-chimpanzee-trek',
      'primates-of-uganda',
      'the-ultimate-3-day-masai-mara-big-five-safari',
    ],
  },

  // ── 20 ──────────────────────────────────────────────────────────────────
  {
    file: '20-masai-mara-in-january-february-march.md',
    category: 'destinations',
    tags: ['masai mara', 'dry season', 'best time to visit', 'big cats', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.lionessWithCubs,
      alt: 'A lioness lying in dry grass with her cubs curled up against her',
    },
    figures: [
      {
        after: 'Is January to March a good time to visit the Masai Mara?',
        layout: 'right',
        src: IMG.openVehicleGoldenGrass,
        alt: 'An open-sided safari vehicle parked in tall golden grass, with a guest standing in the back looking out over the plains',
        caption: 'Dry weather and few vehicles make for unhurried game drives.',
      },
      {
        after: "Wildlife: what you'll see without the migration",
        layout: 'left',
        src: IMG.lionCoupleGoldenLight,
        alt: 'A maned male lion and a lioness lying side by side on short green grass in warm evening light',
        caption: 'Short grass makes lions and cheetahs easier to find.',
      },
      {
        after: 'Where is the Great Migration in January to March?',
        layout: 'wide',
        src: IMG.wildebeestLinesPlains,
        alt: 'Long lines of wildebeest crossing open grassland under a heavy, cloudy sky',
        caption: 'Early in the year, the main herds graze the southern Serengeti.',
      },
      {
        after: 'Hot air balloon safaris in the dry season',
        layout: 'right',
        src: IMG.balloonOverGrassland,
        alt: 'A green-striped hot air balloon floating low over grassland beside a flat-topped acacia and a dirt track',
        caption: 'Clear mornings suit a balloon flight.',
      },
    ],
    galleries: [
      {
        after: 'Photography tips for January to March',
        images: [
          {
            src: IMG.topiBesideVehicle,
            alt: 'Topi antelope in golden grass in front of a pop-up-roof safari vehicle with guests looking out',
            caption: 'Topi on the open plains',
          },
          {
            src: IMG.zebrasCloseUp,
            alt: 'Two zebras standing close together in dry grass, one resting its head on the other’s back',
            caption: 'Resident zebra',
          },
          {
            src: IMG.hornbillsOnBranch,
            alt: 'Two yellow-billed hornbills perched on a bare branch against a blue sky',
            caption: 'Birdlife in the dry season',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Sample 3-day dry-season itinerary',
        safari: 'the-ultimate-3-day-masai-mara-big-five-safari',
        blurb: 'Three days in the Mara, timed for the quiet, dry early months.',
      },
    ],
    relatedSafaris: [
      'the-ultimate-3-day-masai-mara-big-five-safari',
      'masai-mara-and-serengeti-safaris',
      '8-day-kenya-and-tanzania-safari',
    ],
  },

  // ── 21 ──────────────────────────────────────────────────────────────────
  {
    file: '21-easter-safari-kenya-2027.md',
    category: 'planning',
    tags: ['easter safari', 'holiday packages', 'short safaris', 'kenya', 'family safari'],
    author: AUTHOR,
    cover: {
      src: IMG.giraffeAboveLake,
      alt: 'A giraffe standing among acacia scrub above a lake, with a volcanic peak on the hazy horizon',
    },
    figures: [
      {
        after: "What's the weather like at Easter?",
        layout: 'right',
        src: IMG.dirtRoadMoodySky,
        alt: 'A safari vehicle on a red dirt track through grassland and acacia trees under a dramatic cloudy sky',
        caption: 'Late March can bring big skies and afternoon storms.',
      },
      {
        after: 'Best Easter safari ideas from Nairobi',
        layout: 'wide',
        src: IMG.guestsOpenVehicleWildebeest,
        alt: 'Guests in an open-sided, canopied safari vehicle watching wildebeest kick up dust as they run across a dry riverbed',
        caption: 'A long weekend is enough for a proper safari.',
      },
      {
        after: 'Easter with children: practical tips',
        layout: 'left',
        src: IMG.nnpGateDivineVehicle,
        alt: 'A Divine Travel Nest Safaris Land Cruiser with branded spare-wheel covers at the Nairobi National Park main gate',
        caption: 'A 4x4 copes best if the rains arrive early.',
      },
      {
        after: 'Visiting from abroad?',
        layout: 'right',
        src: IMG.nairobiSkyline,
        alt: 'Nairobi’s city-centre skyline, with the round-topped Kenyatta International Convention Centre tower, seen across trees and a rail yard',
        caption: 'Most Easter safaris start and end in Nairobi.',
      },
    ],
    galleries: [
      {
        after: 'Which Easter safari suits you?',
        images: [
          {
            src: IMG.hipposInShallows,
            alt: 'Two hippos surfacing in brown, reedy shallows with only their heads above the water',
            caption: 'Hippos from the boat',
          },
          {
            src: IMG.rhinosByTrack,
            alt: 'Two rhinos on the grassy edge of a dirt track, watched from a safari vehicle',
            caption: 'Rhinos for rhino lovers',
          },
          {
            src: IMG.amboseliElephantHerd,
            alt: 'A large elephant family with a young calf walking across the dry Amboseli plains',
            caption: 'Amboseli’s elephants',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Sample Easter itinerary: four days, Naivasha and the Masai Mara',
        safari: '4-days-lake-naivasha-and-masai-mara-safari',
        blurb: 'Fits the Good Friday to Easter Monday weekend exactly.',
      },
    ],
    relatedSafaris: [
      '4-days-lake-naivasha-and-masai-mara-safari',
      '2-days-amboseli-safari',
      '2-days-lake-nakuru-and-naivasha-safari',
    ],
  },

  // ── 22 ──────────────────────────────────────────────────────────────────
  {
    file: '22-masai-mara-conservancies-explained.md',
    category: 'destinations',
    tags: ['masai mara', 'conservancies', 'luxury safari', 'night drives', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.vehicleSilhouetteSunset,
      alt: 'A safari vehicle with guests on board silhouetted on a low ridge against an orange evening sky',
    },
    figures: [
      {
        after: 'What is a Masai Mara conservancy?',
        layout: 'right',
        src: IMG.lookingDownOnRiver,
        alt: 'Two travellers in hats looking down from high above onto a river winding through the green Masai Mara plains',
        caption: 'The conservancies border the reserve to the north and east.',
      },
      {
        after: 'Conservancy vs the national reserve',
        layout: 'wide',
        position: 'end',
        src: IMG.vehiclesOnTrack,
        alt: 'Several safari vehicles spaced out along a winding dirt track across open grassland',
        caption: 'Conservancies cap vehicle numbers; the reserve can be busy in peak season.',
      },
      {
        after: "What can you do in a conservancy that you can't do in the reserve?",
        layout: 'left',
        src: IMG.bushBreakfastSunrise,
        alt: 'Four guests in orange camp chairs watching the sun rise over the plains, with breakfast laid out on folding tables beside them',
        caption: 'Walks and bush breakfasts are part of conservancy life.',
      },
      {
        after: 'Conservancies and the Great Migration',
        layout: 'right',
        src: IMG.migrationRiverCrossing,
        alt: 'A long column of wildebeest crossing a brown river between wooded banks during the Great Migration',
        caption: 'Most river crossings happen in the reserve, so plan a day there.',
      },
    ],
    galleries: [
      {
        after: 'Who should stay in a conservancy?',
        images: [
          {
            src: IMG.lionessWithCubs,
            alt: 'A lioness lying in dry grass with her cubs curled up against her',
            caption: 'Photographers: private sightings',
          },
          {
            src: IMG.balloonAboveVehicles,
            alt: 'A striped hot air balloon in the sky above safari vehicles on a dirt track through acacia woodland',
            caption: 'Couples: a sunrise flight',
          },
          {
            src: IMG.tentInterior,
            alt: 'Inside a safari tent: a wooden bed with a travel trunk at its foot, woven baskets on the wall and armchairs by a window onto the bush',
            caption: 'Small camps, few guests',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Sample itinerary: conservancy and reserve in five days',
        safari: '3-days-masai-mara-great-wildebeest-migration-safari',
        blurb: 'Our migration safari, which we can extend with conservancy nights.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-great-wildebeest-migration-safari',
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '4-days-lake-naivasha-and-masai-mara-safari',
    ],
  },

  // ── 23 ──────────────────────────────────────────────────────────────────
  {
    file: '23-ol-pejeta-conservancy-guide.md',
    category: 'destinations',
    tags: ['ol pejeta', 'rhinos', 'chimpanzees', 'day trips', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.rhinoGrazingOlPejeta,
      alt: 'A rhino grazing beside a muddy track in green grassland, seen from inside a safari vehicle',
    },
    figures: [
      {
        after: 'Rhinos at Ol Pejeta',
        layout: 'wide',
        src: IMG.whiteRhinosWithRanger,
        alt: 'Two white rhinos grazing on dry grass inside a fenced enclosure, watched by a ranger in a green uniform and bush hat',
        caption: 'Rangers guard Ol Pejeta’s rhinos around the clock.',
      },
      {
        after: 'The Sweetwaters Chimpanzee Sanctuary',
        layout: 'left',
        src: IMG.chimpsKibale,
        alt: 'Two chimpanzees among palm fronds and leaves in Kibale National Park, Uganda',
        caption: 'Wild chimps live in Uganda’s Kibale Forest; Ol Pejeta’s are rescued animals.',
      },
      {
        after: 'Other wildlife at Ol Pejeta',
        layout: 'right',
        src: IMG.buffaloLongGrass,
        alt: 'A Cape buffalo with heavy curved horns grazing in long grass',
        caption: 'Buffalo, elephants, lions and leopards complete the Big Five.',
      },
      {
        after: 'Ol Pejeta day trip or overnight?',
        layout: 'left',
        src: IMG.blackRhinoDryBush,
        alt: 'A black rhino with a hooked upper lip standing in dry grass among bare bushes and boulders',
        caption: 'Rhinos are most active in the cool early morning, one reason to stay overnight.',
      },
    ],
    galleries: [
      {
        after: 'Ol Pejeta in a wider Kenya safari',
        images: [
          {
            src: IMG.nakuruFlamingoFlock,
            alt: 'A flock of pink flamingos taking off from a lake in front of a forested hillside, near Nakuru',
            caption: 'Lake Nakuru',
          },
          {
            src: IMG.lookingDownOnRiver,
            alt: 'Two travellers in hats looking down from high above onto a river winding through the green Masai Mara plains',
            caption: 'The Masai Mara',
          },
          {
            src: IMG.colobusMonkey,
            alt: 'A black-and-white colobus monkey sitting on a lichen-covered branch',
            caption: 'Forest wildlife',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Ol Pejeta entry fees for 2026',
        safari: 'ol-pejeta-conservancy-day-trip-from-nairobi',
        blurb: 'A full day at Ol Pejeta from Nairobi, with transport and entry arranged.',
      },
    ],
    relatedSafaris: [
      '2-days-ol-pejeta-safari-from-nairobi',
      'ol-pejeta-conservancy-day-trip-from-nairobi',
      '5-days-kenya-aberdares-nakuru-and-masai-mara',
    ],
  },

  // ── 24 ──────────────────────────────────────────────────────────────────
  {
    file: '24-ngorongoro-crater-safari-guide.md',
    category: 'destinations',
    tags: ['ngorongoro crater', 'tanzania', 'park fees', 'northern circuit', 'safari planning'],
    author: AUTHOR,
    cover: {
      src: IMG.ngorongoroRimView,
      alt: 'View from the forested rim down onto the wide, pale floor of the Ngorongoro Crater, with a shallow lake and distant crater walls',
    },
    figures: [
      {
        after: 'What is the Ngorongoro Crater?',
        layout: 'right',
        src: IMG.ngorongoroZebra,
        alt: 'A zebra walking across the grassy floor of the Ngorongoro Crater',
        caption: 'The crater’s wildlife lives there all year.',
      },
      {
        after: 'What wildlife will you see in the crater?',
        layout: 'wide',
        src: IMG.ngorongoroCraterHerds,
        alt: 'Herds of wildebeest and zebra grazing across the green floor of the Ngorongoro Crater below its rim',
        caption: 'Plains game crowds the crater floor below the steep walls.',
      },
      {
        after: 'Best time to visit Ngorongoro',
        layout: 'left',
        src: IMG.wildebeestLinesPlains,
        alt: 'Long lines of wildebeest crossing open grassland under a heavy, cloudy sky',
        caption: 'From January to March the migration calves on the nearby Ndutu plains.',
      },
      {
        after: 'Ngorongoro itineraries',
        layout: 'right',
        src: IMG.tarangireElephantsBalloon,
        alt: 'Elephants with calves crossing a sandy track through green grass and palms, with a striped hot air balloon in the sky',
        caption: 'Tarangire, known for its elephants, pairs well with the crater.',
      },
    ],
    galleries: [
      {
        after: 'Ngorongoro vs the Serengeti',
        images: [
          {
            src: IMG.serengetiSign,
            alt: 'The carved Serengeti National Park entrance sign on the open, dry plains',
            caption: 'The Serengeti',
          },
          {
            src: IMG.tarangireElephants,
            alt: 'A line of elephants crossing a dirt track through green woodland and palms in Tarangire National Park',
            caption: 'Tarangire',
          },
          {
            src: IMG.zanzibarCoast,
            alt: 'Aerial view of turquoise water along the Zanzibar coast, with beachfront hotels and a jetty',
            caption: 'A Zanzibar beach finish',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Where to stay for an Ngorongoro safari',
        safari: '3-days-lake-manyara-and-ngorongoro-crater-safari',
        blurb: 'Three days from Arusha: Lake Manyara and a full day in the crater.',
      },
    ],
    relatedSafaris: [
      '3-days-lake-manyara-and-ngorongoro-crater-safari',
      '4-days-tarangire-lake-manyara-and-ngorongoro-safari',
      'serengeti-plains-and-ngorongoro-crater',
    ],
  },

  // ── 25 ──────────────────────────────────────────────────────────────────
  {
    file: '25-nairobi-to-masai-mara-road-vs-flight.md',
    category: 'planning',
    tags: ['masai mara', 'getting there', 'fly-in safari', 'road safari', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.airstripLightAircraft,
      alt: 'A white light aircraft parked on a red-earth bush airstrip edged by trees',
    },
    figures: [
      {
        after: 'Option 1: Driving from Nairobi to the Masai Mara',
        layout: 'right',
        src: IMG.dirtRoadPlains,
        alt: 'A safari vehicle far along a long, straight dirt road between tall grass and scattered acacia trees',
        caption: 'By road, your game-drive vehicle is also your transport.',
      },
      {
        after: 'Option 2: Flying from Nairobi to the Masai Mara',
        layout: 'left',
        src: IMG.aircraftLanding,
        alt: 'A single-engine light aircraft coming in to land on a grass airstrip under heavy grey cloud',
        caption: 'Flights from Wilson Airport take about 45–60 minutes.',
      },
      {
        after: 'Road vs flight: which is cheaper?',
        layout: 'wide',
        position: 'end',
        src: IMG.divineTeamVehicles,
        alt: 'The Divine Travel Nest Safaris team posing on and around a safari vehicle with branded spare-wheel covers',
        caption: 'Sharing one vehicle makes the road the cheapest option for groups.',
      },
      {
        after: 'The best of both: drive in, fly out',
        layout: 'right',
        src: IMG.boatOnLake,
        alt: 'A covered boat carrying passengers across a calm lake fringed with yellow fever trees',
        caption: 'Break the drive with a night at one of the Rift Valley lakes.',
      },
    ],
    galleries: [
      {
        after: 'Which option suits your trip?',
        images: [
          {
            src: IMG.guestsOpenVehicleWildebeest,
            alt: 'Guests in an open-sided, canopied safari vehicle watching wildebeest kick up dust as they run across a dry riverbed',
            caption: 'Straight into a game drive',
          },
          {
            src: IMG.lookingDownOnRiver,
            alt: 'Two travellers in hats looking down from high above onto a river winding through the green Masai Mara plains',
            caption: 'Views over the Mara',
          },
          {
            src: IMG.maraRiverAerial,
            alt: 'Aerial view of a shallow river in the Masai Mara with zebras crossing and two safari vehicles parked on the green bank',
            caption: 'Riverside camps by air',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Getting to the Mara from elsewhere',
        safari: '4-days-lake-naivasha-and-masai-mara-safari',
        blurb: 'Breaks the road journey with a night at Lake Naivasha. Ask about flying back.',
      },
    ],
    relatedSafaris: [
      'the-ultimate-3-day-masai-mara-big-five-safari',
      '3-days-masai-mara-great-wildebeest-migration-safari',
      '4-days-lake-naivasha-and-masai-mara-safari',
    ],
  },

  // ── 26 ──────────────────────────────────────────────────────────────────
  {
    file: '26-best-day-trips-from-nairobi.md',
    category: 'planning',
    tags: ['day trips', 'nairobi', 'nairobi national park', 'lake naivasha', 'lake nakuru'],
    author: AUTHOR,
    cover: {
      src: IMG.nnpGateDivineVehicle,
      alt: 'A Divine Travel Nest Safaris Land Cruiser with branded spare-wheel covers at the Nairobi National Park main gate',
    },
    figures: [
      {
        after: '1. Half-day Nairobi National Park safari',
        layout: 'right',
        src: IMG.lionPairNnp,
        alt: 'A male lion and a lioness standing in long grass, looking towards the camera',
        caption: 'Lions live minutes from the city in Nairobi National Park.',
      },
      {
        after: '4. Lake Naivasha day trip: boat ride and Crescent Island',
        layout: 'wide',
        src: IMG.hipposNaivasha,
        alt: 'Two hippos with their heads above the water of a lake, one close to the camera',
        caption: 'Hippos are seen up close on the Lake Naivasha boat ride.',
      },
      {
        after: '5. Lake Nakuru National Park day trip',
        layout: 'left',
        src: IMG.rhinosByTrack,
        alt: 'Two rhinos on the grassy edge of a dirt track, watched from a safari vehicle',
        caption: 'Rhinos are the reason most guests choose the Lake Nakuru day trip.',
      },
      {
        after: '6. Amboseli day trip',
        layout: 'right',
        src: IMG.amboseliElephantsKilimanjaro,
        alt: 'An elephant family with calves crossing a dusty track in Amboseli, with the slopes of Mount Kilimanjaro behind',
        caption: 'Elephants and Kilimanjaro: worth the long day, better with a night.',
      },
    ],
    galleries: [
      {
        after: 'Tips for the best day trip from Nairobi',
        images: [
          {
            src: IMG.pelicansOverNaivasha,
            alt: 'Pelicans flying low over Lake Naivasha in front of a forest of yellow fever trees and distant cliffs',
            caption: 'Lake Naivasha',
          },
          {
            src: IMG.nakuruFlamingoFlock,
            alt: 'A flock of pink flamingos taking off from a lake in front of a forested hillside, near Nakuru',
            caption: 'Lake Nakuru',
          },
          {
            src: IMG.rhinoGrazingOlPejeta,
            alt: 'A rhino grazing beside a muddy track in green grassland, seen from inside a safari vehicle',
            caption: 'Ol Pejeta',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: '2. Nairobi National Park and the Sheldrick elephant orphanage',
        safari: 'nairobi-national-park-half-day-tour-and-sheldrick-elephant-orphanage',
        blurb: 'A morning game drive, then the 11 am elephant feeding. We book the nursery visit for you.',
      },
    ],
    relatedSafaris: [
      'half-day-nairobi-national-park-safari',
      'lake-naivasha-day-trip-from-nairobi-or-crescent-island-and-boat-safari',
      'lake-nakuru-national-park-day-trip',
    ],
  },

  // ── 27 ──────────────────────────────────────────────────────────────────
  {
    file: '27-budget-masai-mara-safari.md',
    category: 'planning',
    tags: ['masai mara', 'budget safari', 'group joining', 'park fees', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.guestsOpenVehicleWildebeest,
      alt: 'Guests in an open-sided, canopied safari vehicle watching wildebeest kick up dust as they run across a dry riverbed',
    },
    figures: [
      {
        after: 'Where the money goes on a Masai Mara safari',
        layout: 'right',
        src: IMG.vehiclesOnTrack,
        alt: 'Several safari vehicles spaced out along a winding dirt track across open grassland',
        caption: 'Budget or luxury, everyone shares the same Mara.',
      },
      {
        after: 'Budget camps: what you actually get',
        layout: 'left',
        src: IMG.elephantsPastTents,
        alt: 'An elephant herd with calves walking past green canvas safari tents below wooded hills',
        caption: 'A tent near the gate puts you close to the action for less.',
      },
      {
        after: 'Road or flight: the biggest budget decision',
        layout: 'right',
        src: IMG.dirtRoadPlains,
        alt: 'A safari vehicle far along a long, straight dirt road between tall grass and scattered acacia trees',
        caption: 'Driving in is the single biggest saving after park fees.',
      },
      {
        after: 'The best time for a budget Masai Mara safari',
        layout: 'wide',
        src: IMG.wildebeestLinesPlains,
        alt: 'Long lines of wildebeest crossing open grassland under a heavy, cloudy sky',
        caption: 'Migration months cost more; January to June costs less.',
      },
    ],
    galleries: [
      {
        after: 'Extras worth paying for on a budget',
        images: [
          {
            src: IMG.balloonOverGrassland,
            alt: 'A green-striped hot air balloon floating low over grassland beside a flat-topped acacia and a dirt track',
            caption: 'The big splurge',
          },
          {
            src: IMG.lionCoupleGoldenLight,
            alt: 'A maned male lion and a lioness lying side by side on short green grass in warm evening light',
            caption: 'Free with every game drive',
          },
          {
            src: IMG.bushBreakfastSunrise,
            alt: 'Four guests in orange camp chairs watching the sun rise over the plains, with breakfast laid out on folding tables beside them',
            caption: 'A bush breakfast',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Group joining safari vs private safari',
        safari: '4-days-lake-nakuru-and-masai-mara-group-joining-safari',
        blurb: 'Shared vehicle, fixed departures and rhinos at Lake Nakuru on the way to the Mara.',
      },
    ],
    relatedSafaris: [
      '3-days-masai-mara-safari',
      '4-days-lake-nakuru-and-masai-mara-group-joining-safari',
      'the-ultimate-3-day-masai-mara-big-five-safari',
    ],
  },

  // ── 28 ──────────────────────────────────────────────────────────────────
  {
    file: '28-7-day-kenya-safari-itinerary.md',
    category: 'planning',
    tags: ['kenya itinerary', '7 day safari', 'masai mara', 'amboseli', 'samburu'],
    author: AUTHOR,
    cover: {
      src: IMG.dirtRoadMoodySky,
      alt: 'A safari vehicle on a red dirt track through grassland and acacia trees under a dramatic cloudy sky',
    },
    figures: [
      {
        after: 'Route 1: The classic Kenya safari (Amboseli, Naivasha, Masai Mara)',
        layout: 'wide',
        src: IMG.amboseliElephantsKilimanjaro,
        alt: 'An elephant family with calves crossing a dusty track in Amboseli, with the slopes of Mount Kilimanjaro behind',
        caption: 'The classic route opens with Amboseli’s elephants.',
      },
      {
        after: 'Route 2: The northern route (Samburu, Lake Nakuru, Masai Mara)',
        layout: 'left',
        src: IMG.grevysZebras,
        alt: 'Grevy’s zebras with narrow stripes, white bellies and large rounded ears grazing in golden grass under a pale evening sky',
        caption: 'Grevy’s zebra, one of the northern specials.',
      },
      {
        after: 'Route 3: A week in the Masai Mara',
        layout: 'right',
        src: IMG.migrationRiverCrossing,
        alt: 'A long column of wildebeest crossing a brown river between wooded banks during the Great Migration',
        caption: 'A week in the Mara gives the best odds of a crossing.',
      },
      {
        after: 'Driving vs flying on a 7-day safari',
        layout: 'left',
        src: IMG.aircraftLanding,
        alt: 'A single-engine light aircraft coming in to land on a grass airstrip under heavy grey cloud',
        caption: 'Flying back from the Mara saves a long drive.',
      },
    ],
    galleries: [
      {
        after: 'How to choose your 7-day Kenya route',
        images: [
          {
            src: IMG.hipposNaivasha,
            alt: 'Two hippos with their heads above the water of a lake, one close to the camera',
            caption: 'Lake Naivasha',
          },
          {
            src: IMG.rhinoGrazingOlPejeta,
            alt: 'A rhino grazing beside a muddy track in green grassland, seen from inside a safari vehicle',
            caption: 'Rhinos',
          },
          {
            src: IMG.lionessWithCubs,
            alt: 'A lioness lying in dry grass with her cubs curled up against her',
            caption: 'Big cats',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'The three 7-day routes at a glance',
        safari: '8-days-magical-sopa-safari',
        blurb: 'Want one more day? Amboseli, Lake Nakuru, the Aberdares and the Mara in eight days.',
      },
    ],
    relatedSafaris: [
      'kenyan-safari-experience-7-day-adventure',
      '5-days-amboseli-lake-naivasha-and-masai-mara-safari-from-nairobi',
      'great-wildebeest-migration-safari',
    ],
  },

  // ── 29 ──────────────────────────────────────────────────────────────────
  {
    file: '29-kenya-tanzania-zanzibar-itinerary.md',
    category: 'planning',
    tags: ['kenya', 'tanzania', 'zanzibar', 'itinerary', 'safari and beach'],
    author: AUTHOR,
    cover: {
      src: IMG.zanzibarCoast,
      alt: 'Aerial view of turquoise water along the Zanzibar coast, with beachfront hotels and a jetty',
    },
    figures: [
      {
        after: 'Why combine Kenya, Tanzania and Zanzibar?',
        layout: 'right',
        src: IMG.maraRiverAerial,
        alt: 'Aerial view of a shallow river in the Masai Mara with zebras crossing and two safari vehicles parked on the green bank',
        caption: 'The Mara is the northern end of the Serengeti ecosystem.',
      },
      {
        after: 'The 14-day Kenya, Tanzania and Zanzibar itinerary',
        layout: 'wide',
        src: IMG.ngorongoroCraterHerds,
        alt: 'Herds of wildebeest and zebra grazing across the green floor of the Ngorongoro Crater below its rim',
        caption: 'Day 9: the Ngorongoro Crater floor.',
      },
      {
        after: 'Crossing the Kenya–Tanzania border',
        layout: 'left',
        src: IMG.serengetiSign,
        alt: 'The carved Serengeti National Park entrance sign on the open, dry plains',
        caption: 'Over the border and into the Serengeti.',
      },
      {
        after: 'Zanzibar: where to stay',
        layout: 'right',
        src: IMG.emptyBeachFootprints,
        alt: 'Footprints across an empty white-sand beach beside a calm turquoise sea, with palms in the distance',
        caption: 'Four or five nights on the beach to finish.',
      },
    ],
    galleries: [
      {
        after: 'Tips for a smooth trip',
        images: [
          {
            src: IMG.airstripLightAircraft,
            alt: 'A white light aircraft parked on a red-earth bush airstrip edged by trees',
            caption: 'Light aircraft',
          },
          {
            src: IMG.wildebeestLinesPlains,
            alt: 'Long lines of wildebeest crossing open grassland under a heavy, cloudy sky',
            caption: 'The migration',
          },
          {
            src: IMG.ngorongoroZebra,
            alt: 'A zebra walking across the grassy floor of the Ngorongoro Crater',
            caption: 'Ngorongoro',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'A shorter 10-day version',
        safari: '8-day-kenya-and-tanzania-safari',
        blurb: 'The Mara, Serengeti, Ngorongoro and Tarangire. Add Zanzibar at the end.',
      },
    ],
    relatedSafaris: [
      '8-day-kenya-and-tanzania-safari',
      '7-day-kenya-and-tanzania-safari',
      'masai-mara-and-serengeti-safaris',
    ],
  },

  // ── 30 ──────────────────────────────────────────────────────────────────
  {
    file: '30-bwindi-gorilla-trekking-guide.md',
    category: 'destinations',
    tags: ['gorilla trekking', 'bwindi', 'uganda', 'permits', 'primates'],
    author: AUTHOR,
    cover: {
      src: IMG.gorillaBwindiUndergrowth,
      alt: 'A mountain gorilla in Bwindi Impenetrable Forest sitting in dense green undergrowth, half hidden by leaves',
    },
    figures: [
      {
        after: 'Why trek in Bwindi?',
        layout: 'right',
        src: IMG.youngGorillaUgandaTour,
        alt: 'A young mountain gorilla lying in thick green undergrowth and looking up at the camera',
        caption: 'Bwindi holds roughly half of all mountain gorillas.',
      },
      {
        after: 'How hard is gorilla trekking in Bwindi?',
        layout: 'left',
        src: IMG.hikersGreenHills,
        alt: 'A line of hikers with day packs walking a dirt trail through steep green hills',
        caption: 'Steep and muddy at times; porters help a lot.',
      },
      {
        after: 'Getting to Bwindi',
        layout: 'wide',
        src: IMG.lakeBunyonyi,
        alt: 'Islands and inlets of Lake Bunyonyi under a cloudy sky, seen from the hills above',
        caption: 'Lake Bunyonyi is a restful stop near the southern sectors.',
      },
    ],
    galleries: [
      {
        after: 'A day on a Bwindi gorilla trek',
        images: [
          {
            src: IMG.gorillaMgahinga,
            alt: 'An adult mountain gorilla sitting among green foliage and looking towards the camera in Mgahinga Gorilla National Park',
            caption: 'One hour with the family',
          },
          {
            src: IMG.chimpsKibale,
            alt: 'Two chimpanzees among palm fronds and leaves in Kibale National Park, Uganda',
            caption: 'Chimps in Kibale',
          },
          {
            src: IMG.queenElizabethTreeLion,
            alt: 'A lioness resting on a thick tree branch in Queen Elizabeth National Park',
            caption: 'Queen Elizabeth NP',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Bwindi vs Volcanoes National Park in Rwanda',
        safari: 'rwanda-gorilla-and-chimpanzee-trek',
        blurb: 'Prefer Rwanda? Gorillas in Volcanoes and chimps in Nyungwe in five days.',
      },
    ],
    relatedSafaris: [
      'primates-of-uganda',
      'rwanda-gorilla-and-chimpanzee-trek',
      'masai-mara-and-serengeti-safaris',
    ],
  },

  // ── 31 ──────────────────────────────────────────────────────────────────
  {
    file: '31-chimpanzee-trekking-kibale-vs-nyungwe.md',
    category: 'destinations',
    tags: ['chimpanzee trekking', 'kibale', 'nyungwe', 'uganda', 'rwanda'],
    author: AUTHOR,
    cover: {
      src: IMG.chimpsKibale,
      alt: 'Two chimpanzees among palm fronds and leaves in Kibale National Park, Uganda',
    },
    figures: [
      {
        after: 'Chimpanzee trekking in Kibale, Uganda',
        layout: 'right',
        src: IMG.colobusMonkey,
        alt: 'A black-and-white colobus monkey sitting on a lichen-covered branch',
        caption: 'Kibale has 13 primate species, colobus among them.',
      },
      {
        after: 'Chimpanzee trekking in Nyungwe, Rwanda',
        layout: 'wide',
        src: IMG.nyungweMistyForest,
        alt: 'Mist rising from steep, densely forested hills in Nyungwe Forest, Rwanda',
        caption: 'Nyungwe’s steep mountain rainforest.',
      },
      {
        after: 'Combining chimpanzees and gorillas',
        layout: 'left',
        src: IMG.gorillaFamilyRwandaTour,
        alt: 'A group of mountain gorillas, including a youngster, resting together in dense green vegetation',
        caption: 'Pair your chimp trek with a gorilla family.',
      },
    ],
    galleries: [
      {
        after: 'Which should you choose?',
        images: [
          {
            src: IMG.volcanoCone,
            alt: 'A volcano cone rising above clouds, with green shrubs in the foreground',
            caption: 'The Virunga volcanoes',
          },
          {
            src: IMG.lakeKivu,
            alt: 'Calm water and small wooded islands on Lake Kivu under a pale sky',
            caption: 'Lake Kivu',
          },
          {
            src: IMG.kigaliCity,
            alt: 'Kigali from above: office blocks and red-roofed houses among trees on a green hillside',
            caption: 'Kigali',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Which should you choose?',
        safari: 'rwanda-gorilla-and-chimpanzee-trek',
        blurb: 'Volcanoes gorillas, golden monkeys and Nyungwe chimps in five days from Kigali.',
      },
    ],
    relatedSafaris: [
      'rwanda-gorilla-and-chimpanzee-trek',
      'primates-of-uganda',
      'ol-pejeta-conservancy-day-trip-from-nairobi',
    ],
  },

  // ── 32 ──────────────────────────────────────────────────────────────────
  {
    file: '32-tanzania-northern-circuit-safari.md',
    category: 'planning',
    tags: ['tanzania', 'northern circuit', 'serengeti', 'ngorongoro', 'tarangire'],
    author: AUTHOR,
    cover: {
      src: IMG.ngorongoroRimView,
      alt: 'View from the forested rim down onto the wide, pale floor of the Ngorongoro Crater, with a shallow lake and distant crater walls',
    },
    figures: [
      {
        after: 'The four parks of the northern circuit',
        layout: 'wide',
        src: IMG.manyaraZebrasFlamingos,
        alt: 'Zebras grazing on a lakeshore with flamingos wading in the shallow water behind',
        caption: 'Lake Manyara: zebras on the shore, flamingos on the lake.',
      },
      {
        after: 'Drive times on the northern circuit',
        layout: 'right',
        src: IMG.dirtRoadPlains,
        alt: 'A safari vehicle far along a long, straight dirt road between tall grass and scattered acacia trees',
        caption: 'Unpaved roads turn short distances into long drives.',
      },
      {
        after: 'Northern circuit park fees',
        layout: 'left',
        src: IMG.serengetiSign,
        alt: 'The carved Serengeti National Park entrance sign on the open, dry plains',
        caption: 'Every park gate means another 24-hour fee.',
      },
    ],
    galleries: [
      {
        after: 'Sample northern circuit itineraries',
        images: [
          {
            src: IMG.tarangireElephants,
            alt: 'A line of elephants crossing a dirt track through green woodland and palms in Tarangire National Park',
            caption: 'Tarangire',
          },
          {
            src: IMG.ngorongoroCraterHerds,
            alt: 'Herds of wildebeest and zebra grazing across the green floor of the Ngorongoro Crater below its rim',
            caption: 'Ngorongoro',
          },
          {
            src: IMG.wildebeestLinesPlains,
            alt: 'Long lines of wildebeest crossing open grassland under a heavy, cloudy sky',
            caption: 'Serengeti plains',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How many days do you need?',
        safari: '4-days-tarangire-lake-manyara-and-ngorongoro-safari',
        blurb: 'Tarangire, Lake Manyara and the crater: the best-value four days in Tanzania.',
      },
    ],
    relatedSafaris: [
      '3-days-lake-manyara-and-ngorongoro-crater-safari',
      '5-days-tanzania-camping-safari',
      'serengeti-plains-and-ngorongoro-crater',
    ],
  },

  // ── 33 ──────────────────────────────────────────────────────────────────
  {
    file: '33-tarangire-national-park-guide.md',
    category: 'destinations',
    tags: ['tarangire', 'tanzania', 'elephants', 'baobabs', 'northern circuit'],
    author: AUTHOR,
    cover: {
      src: IMG.tarangireElephants,
      alt: 'A line of elephants crossing a dirt track through green woodland and palms in Tarangire National Park',
    },
    figures: [
      {
        after: "Tarangire's wildlife",
        layout: 'wide',
        src: IMG.tarangireElephantsBalloon,
        alt: 'Elephants with calves crossing a sandy track through green grass and palms, with a striped hot air balloon in the sky',
        caption: 'Elephant herds are Tarangire’s signature sight.',
      },
      {
        after: 'Best time to visit Tarangire',
        layout: 'right',
        src: IMG.elephantDryBush,
        alt: 'An elephant browsing among dry, golden bushes in the dry season',
        caption: 'In the dry season, elephants move to the river.',
      },
      {
        after: 'Tarangire vs Lake Manyara',
        layout: 'left',
        src: IMG.manyaraZebrasFlamingos,
        alt: 'Zebras grazing on a lakeshore with flamingos wading in the shallow water behind',
        caption: 'Lake Manyara, Tarangire’s smaller neighbour.',
      },
    ],
    galleries: [
      {
        after: 'Tarangire in a Tanzania itinerary',
        images: [
          {
            src: IMG.ngorongoroCraterHerds,
            alt: 'Herds of wildebeest and zebra grazing across the green floor of the Ngorongoro Crater below its rim',
            caption: 'Ngorongoro Crater',
          },
          {
            src: IMG.serengetiSign,
            alt: 'The carved Serengeti National Park entrance sign on the open, dry plains',
            caption: 'The Serengeti',
          },
          {
            src: IMG.arushaWildebeest,
            alt: 'Wildebeest grazing on a green plain below forested hills in Arusha National Park',
            caption: 'Arusha National Park',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How long to spend in Tarangire',
        safari: '5-days-tanzania-camping-safari',
        blurb: 'Tarangire, Lake Manyara, the crater and the Serengeti on a budget.',
      },
    ],
    relatedSafaris: [
      '4-days-tarangire-lake-manyara-and-ngorongoro-safari',
      '4-days-luxury-tanzania-safari',
      '8-day-kenya-and-tanzania-safari',
    ],
  },

  // ── 34 ──────────────────────────────────────────────────────────────────
  {
    file: '34-samburu-national-reserve-guide.md',
    category: 'destinations',
    tags: ['samburu', 'northern kenya', 'special five', 'elephants', 'kenya'],
    author: AUTHOR,
    cover: {
      src: IMG.grevysZebras,
      alt: 'Grevy’s zebras with narrow stripes, white bellies and large rounded ears grazing in golden grass under a pale evening sky',
    },
    figures: [
      {
        after: 'The Samburu Special Five',
        layout: 'right',
        src: IMG.zebrasCloseUp,
        alt: 'Two zebras standing close together in dry grass, one resting its head on the other’s back',
        caption: 'Plains zebras have broader stripes than the Grevy’s zebra.',
      },
      {
        after: 'Other wildlife in Samburu',
        layout: 'wide',
        src: IMG.elephantDryBush,
        alt: 'An elephant browsing among dry, golden bushes in the dry season',
        caption: 'Dry-country elephants are a Samburu highlight.',
      },
      {
        after: 'How to get to Samburu from Nairobi',
        layout: 'left',
        src: IMG.mountKenyaPeaks,
        alt: 'Jagged rocky peaks of Mount Kenya under a blue sky with clouds, with snow on the slopes in front',
        caption: 'The road north passes Mount Kenya.',
      },
    ],
    galleries: [
      {
        after: 'Samburu in a Kenya itinerary',
        images: [
          {
            src: IMG.rhinoGrazingOlPejeta,
            alt: 'A rhino grazing beside a muddy track in green grassland, seen from inside a safari vehicle',
            caption: 'Ol Pejeta',
          },
          {
            src: IMG.nakuruFlamingoFlock,
            alt: 'A flock of pink flamingos taking off from a lake in front of a forested hillside, near Nakuru',
            caption: 'Lake Nakuru',
          },
          {
            src: IMG.migrationRiverCrossing,
            alt: 'A long column of wildebeest crossing a brown river between wooded banks during the Great Migration',
            caption: 'The Masai Mara',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'Where to stay in Samburu',
        safari: '2-days-ol-pejeta-safari-from-nairobi',
        blurb: 'Break the drive north with rhinos and chimps at Ol Pejeta.',
      },
    ],
    relatedSafaris: [
      'kenyan-safari-experience-7-day-adventure',
      '2-days-ol-pejeta-safari-from-nairobi',
      '5-days-kenya-aberdares-nakuru-and-masai-mara',
    ],
  },

  // ── 35 ──────────────────────────────────────────────────────────────────
  {
    file: '35-aberdare-national-park-guide.md',
    category: 'destinations',
    tags: ['aberdares', 'tree hotels', 'treetops', 'kenya', 'waterfalls'],
    author: AUTHOR,
    cover: {
      src: IMG.aberdareWaterfall,
      alt: 'A waterfall plunging over a cliff of dark basalt columns into a pool, framed by green forest',
    },
    figures: [
      {
        after: 'The Aberdare tree hotels',
        layout: 'right',
        src: IMG.buffaloHerd,
        alt: 'A large herd of Cape buffalo grazing on green grassland',
        caption: 'Buffalo are regular visitors at the tree-hotel waterholes.',
      },
      {
        after: 'Wildlife in the Aberdares',
        layout: 'left',
        src: IMG.colobusMonkey,
        alt: 'A black-and-white colobus monkey sitting on a lichen-covered branch',
        caption: 'Colobus monkeys live in the forest canopy.',
      },
      {
        after: 'Waterfalls and scenery',
        layout: 'wide',
        src: IMG.mountKenyaPeaks,
        alt: 'Jagged rocky peaks of Mount Kenya under a blue sky with clouds, with snow on the slopes in front',
        caption: 'On clear days the moorland looks across to Mount Kenya.',
      },
    ],
    galleries: [
      {
        after: 'Aberdares vs Mount Kenya',
        images: [
          {
            src: IMG.nakuruFlamingoFlock,
            alt: 'A flock of pink flamingos taking off from a lake in front of a forested hillside, near Nakuru',
            caption: 'Lake Nakuru',
          },
          {
            src: IMG.grevysZebras,
            alt: 'Grevy’s zebras with narrow stripes, white bellies and large rounded ears grazing in golden grass under a pale evening sky',
            caption: 'Northern Kenya',
          },
          {
            src: IMG.lionCoupleGoldenLight,
            alt: 'A maned male lion and a lioness lying side by side on short green grass in warm evening light',
            caption: 'The Masai Mara',
          },
        ],
      },
    ],
    tourCallouts: [
      {
        after: 'How to fit the Aberdares into a Kenya safari',
        safari: '5-days-kenya-aberdares-nakuru-and-masai-mara',
        blurb: 'Highland forest, Lake Nakuru’s flamingos and the Mara’s Big Five in five days.',
      },
    ],
    relatedSafaris: [
      '5-days-kenya-aberdares-nakuru-and-masai-mara',
      '8-days-magical-sopa-safari',
      'kenyas-aquatic-and-savannah-landscapes',
    ],
  },
]

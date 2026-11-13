import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Link } from "@/i18n/navigation";
import connectDB from "@/lib/db/mongoose";
import SafariModel from "@/lib/db/models/Safari";
import PostModel from "@/lib/db/models/Post";
import DestinationModel from "@/lib/db/models/Destination";
import type { Safari } from "@/types";
import { SAFARI_SEO } from "@/content/safaris/seo.config";
import {
  BRAND,
  cleanSafariTitle,
  clampDescription,
  countriesFromEntry,
  destinationLink,
  getSafariSeoEntry,
  safariHub,
  type DestinationLink,
} from "@/lib/seo/safariSeo";
import {
  BreadcrumbSchema,
  SafariSchema,
  FaqSchema,
} from "@/components/seo/StructuredData";
import FaqAccordion from "@/components/ui/FaqAccordion";
import { getLowestPrice, formatDuration } from "@/lib/utils";
import BookingButton from "@/components/ui/BookingButton";
import Price from "@/components/ui/Price";
import Reveal, { Stagger, RevealItem } from "@/components/ui/Reveal";
import { buildAlternates } from "@/lib/seo/hreflang";
import ComingSoonPage from "@/components/ui/ComingSoonPage";
import { SAFARI_COMING_SOON_SLUGS } from "@/lib/data/sitemapDirectory";

// Day-by-day itinerary entries share one Stagger viewport observer instead
// of mounting a separate Reveal (and IntersectionObserver) per day — keeps
// long, multi-day itineraries (7+ days) from adding observer/JS overhead
// that hurts INP.
function ItineraryDayBlock({ day }: { day: Safari["itinerary"][number] }) {
  return (
    <div className="py-9 border-t border-[var(--line)] [&:last-child]:border-b grid grid-cols-1 xs:grid-cols-[56px_1fr] md:grid-cols-[120px_1fr] gap-2 xs:gap-[18px] md:gap-9">
      {/* Day number */}
      <div>
        <div className="font-serif italic text-[40px] leading-none text-[var(--clay)]">
          {String(day.day).padStart(2, "0")}
        </div>
        <span className="block font-mono text-[10px] text-[var(--muted)] tracking-[0.16em] uppercase mt-2">
          Day
        </span>
      </div>

      {/* Day content */}
      <div>
        <h3 className="font-serif font-normal text-[26px] sm:text-[28px] tracking-[-0.01em] mb-3">
          {day.title}
        </h3>

        {day.meals?.length > 0 && (
          <div className="flex flex-wrap gap-[18px] mb-3.5 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
            <span>
              <strong className="text-[var(--forest)] font-medium">
                Meals
              </strong>{" "}
              {day.meals.join(" · ")}
            </span>
          </div>
        )}

        <p className="text-sm leading-[1.65] text-[var(--muted)] mb-3.5">
          {day.description}
        </p>

        {day.activities?.length > 0 && (
          <ul className="list-none p-0 mb-3.5">
            {day.activities.map((act, i) => (
              <li
                key={i}
                className="relative pl-[18px] py-1 text-[14px] text-[var(--ink)]"
              >
                <span className="absolute left-1 text-[var(--clay)] font-bold">
                  ·
                </span>
                {act}
              </li>
            ))}
          </ul>
        )}

        {day.accommodation && (
          <span className="inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--forest)] py-2 px-3 bg-[var(--paper)] border border-[var(--line)] rounded mt-1">
            ⌂ {day.accommodation}
          </span>
        )}
      </div>
    </div>
  );
}

// Sibling to ItineraryDayBlock for `tripLength: "short"` safaris — a stop
// has no day number, just an order and a free-text duration label.
function ItineraryStopBlock({
  stop,
}: {
  stop: Safari["itineraryStops"][number];
}) {
  return (
    <div className="py-9 border-t border-[var(--line)] [&:last-child]:border-b grid grid-cols-1 xs:grid-cols-[56px_1fr] md:grid-cols-[120px_1fr] gap-2 xs:gap-[18px] md:gap-9">
      <div>
        <div className="font-serif italic text-[40px] leading-none text-[var(--clay)]">
          {String(stop.order).padStart(2, "0")}
        </div>
        <span className="block font-mono text-[10px] text-[var(--muted)] tracking-[0.16em] uppercase mt-2">
          {stop.durationLabel}
        </span>
      </div>

      <div>
        <h3 className="font-serif font-normal text-[26px] sm:text-[28px] tracking-[-0.01em] mb-3">
          {stop.title}
        </h3>

        <p className="text-sm leading-[1.65] text-[var(--muted)] mb-3.5">
          {stop.description}
        </p>

        {stop.activities?.length > 0 && (
          <ul className="list-none p-0 mb-3.5">
            {stop.activities.map((act, i) => (
              <li
                key={i}
                className="relative pl-[18px] py-1 text-[14px] text-[var(--ink)]"
              >
                <span className="absolute left-1 text-[var(--clay)] font-bold">
                  ·
                </span>
                {act}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

// ─── Data fetching ────────────────────────────────────────────────────────────

const getSafari = cache(async (slug: string): Promise<Safari | null> => {
  try {
    await connectDB();
    const safari = await SafariModel.findOne({ slug, active: true }).lean();
    if (!safari) return null;
    return JSON.parse(JSON.stringify(safari)) as Safari;
  } catch {
    return null;
  }
});

/** Countries a tour visits — the SEO config's destinations are authoritative
 *  because several legacy tours have an incomplete `location`. */
function countriesOf(safari: Safari): string[] {
  const fromConfig = countriesFromEntry(getSafariSeoEntry(safari.slug)).map(
    (c) => c.charAt(0).toUpperCase() + c.slice(1),
  );
  if (fromConfig.length) return fromConfig;
  const fromDb = safari.location.countries?.length
    ? safari.location.countries
    : [safari.location.country];
  return [...new Set(fromDb.filter(Boolean))];
}

const RELATED_FIELDS =
  "name slug tagline location duration durationLabel tripLength pricing coverImage images category featured rating";

/**
 * "You may also like": tours sharing a park with this one come first (the
 * strongest topical link for both visitors and crawlers), then other tours in
 * the same country. Park overlap uses the SEO config, since the `parks` field
 * is missing or inaccurate on several legacy tours.
 */
const getRelatedSafaris = cache(
  async (slug: string, country: string): Promise<Safari[]> => {
    try {
      await connectDB();
      const mine = new Set(getSafariSeoEntry(slug)?.destinations ?? []);
      const sharesPark = Object.entries(SAFARI_SEO)
        .filter(
          ([s, e]) => s !== slug && e.destinations.some((d) => mine.has(d)),
        )
        .map(([s, e]) => ({
          slug: s,
          overlap: e.destinations.filter((d) => mine.has(d)).length,
        }))
        .sort((a, b) => b.overlap - a.overlap)
        .map((x) => x.slug);

      const [byPark, byCountry] = await Promise.all([
        SafariModel.find({ active: true, slug: { $in: sharesPark } })
          .select(RELATED_FIELDS)
          .lean(),
        SafariModel.find({
          active: true,
          slug: { $nin: [slug, ...sharesPark] },
          "location.country": { $regex: `^${country}$`, $options: "i" },
        })
          .sort({ duration: 1, rating: -1 })
          .limit(3)
          .select(RELATED_FIELDS)
          .lean(),
      ]);
      const ordered = [
        ...sharesPark
          .map((s) => byPark.find((d) => d.slug === s))
          .filter(Boolean),
        ...byCountry,
      ].slice(0, 3);
      return JSON.parse(JSON.stringify(ordered)) as Safari[];
    } catch {
      return [];
    }
  },
);

interface PlanLinks {
  guides: { slug: string; title: string; excerpt: string }[];
  destinations: DestinationLink[];
}

/** Guides (blog posts) and park pages this tour links to — published/active only. */
const getPlanLinks = cache(async (slug: string): Promise<PlanLinks> => {
  const entry = getSafariSeoEntry(slug);
  if (!entry) return { guides: [], destinations: [] };
  try {
    await connectDB();
    const destSlugs = entry.destinations.map((d) => d.split("/")[1]);
    const [posts, dests] = await Promise.all([
      PostModel.find({ slug: { $in: entry.guides }, published: true })
        .select("slug title excerpt")
        .lean(),
      DestinationModel.find({ slug: { $in: destSlugs }, active: true })
        .select("slug name")
        .lean(),
    ]);
    const names = new Map(dests.map((d) => [d.slug as string, d.name as string]));
    return {
      // Keep the config's order (most relevant first)
      guides: entry.guides
        .map((g) => posts.find((p) => p.slug === g))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          slug: p.slug as string,
          title: p.title as string,
          excerpt: (p.excerpt as string) ?? "",
        })),
      destinations: entry.destinations
        .filter((d) => names.has(d.split("/")[1]))
        .map((d) => destinationLink(d, names)),
    };
  } catch {
    return { guides: [], destinations: [] };
  }
});

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const safari = await getSafari(slug);
  if (!safari) {
    const comingSoonTitle = SAFARI_COMING_SOON_SLUGS.get(slug);
    if (comingSoonTitle) {
      return {
        title: `${comingSoonTitle} | Divine Travel Nest Safaris`,
        alternates: buildAlternates(locale, `/safaris/${slug}`),
      };
    }
    return { title: "Safari Not Found" };
  }

  // The root layout's template appends "| Divine Travel Nest Safaris", so the
  // stored title must not carry a brand of its own (legacy ones did, doubling it)
  const title = cleanSafariTitle(safari.seo?.metaTitle, safari.name);
  const description = clampDescription(
    safari.seo?.metaDescription || safari.tagline || safari.description,
  );
  const alternates = buildAlternates(locale, `/safaris/${safari.slug}`);
  const image = safari.coverImage || safari.images?.[0]?.url;
  const imageAlt = `${safari.name}, ${countriesOf(safari).join(" & ")} safari`;

  return {
    title,
    description,
    keywords: safari.seo?.keywords?.length ? safari.seo.keywords : undefined,
    alternates,
    openGraph: {
      title: `${title} | ${BRAND}`,
      description,
      type: "website",
      url: alternates.canonical,
      siteName: BRAND,
      images: image
        ? [{ url: image, width: 1200, height: 630, alt: imageAlt }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${BRAND}`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Dot() {
  return (
    <span className="inline-block w-1.5 h-1.5 bg-[var(--clay)] rounded-full mr-2.5 translate-y-[2px] shrink-0" />
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
      <Dot />
      {children}
    </div>
  );
}

function SideBox({
  children,
  dark,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`p-7 mb-4 ${
        dark
          ? "bg-[var(--forest)] text-[var(--paper)]"
          : "bg-[var(--paper)] border border-[var(--line)]"
      }`}
    >
      {children}
    </div>
  );
}

function SideBoxTitle({
  children,
  dark,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <h4
      className={`font-mono text-[10px] tracking-[0.16em] uppercase mb-4 ${
        dark ? "text-[rgba(250,246,236,0.5)]" : "text-[var(--muted)]"
      }`}
    >
      {children}
    </h4>
  );
}

type DetailedTable = NonNullable<Safari["detailedPricing"]>["budget"];

const DETAILED_PAX = [
  { key: "per2" as const, label: "2 pax" },
  { key: "per3" as const, label: "3 pax" },
  { key: "per4" as const, label: "4 pax" },
  { key: "per5" as const, label: "5 pax" },
  { key: "per6" as const, label: "6 pax" },
  { key: "per7" as const, label: "7 pax" },
];

// Admin cost-sheet (season x meal plan x pax) takes priority over the simple table
// below whenever real prices have been entered — the admin form pre-seeds blank
// seasons/rows at 0, which isn't usable data yet.
function hasDetailedPricing(table?: DetailedTable): boolean {
  return !!table?.seasons?.some((season) =>
    season.rows?.some((row) => DETAILED_PAX.some((c) => (row[c.key] ?? 0) > 0)),
  );
}

function DetailedPriceTable({ table }: { table: DetailedTable }) {
  const seasons = table.seasons.filter((season) =>
    season.rows?.some((row) => DETAILED_PAX.some((c) => (row[c.key] ?? 0) > 0)),
  );

  return (
    <div className="space-y-8">
      {seasons.map((season, si) => {
        const rows = season.rows.filter((row) =>
          DETAILED_PAX.some((c) => (row[c.key] ?? 0) > 0),
        );
        return (
          <div key={si}>
            <div className="mb-3">
              <span className="font-serif italic text-[var(--clay)] text-[16px]">
                {season.seasonLabel || "Season"}
              </span>
              {season.dateRange && (
                <span className="ml-2 font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--muted)]">
                  {season.dateRange}
                </span>
              )}
            </div>
            <div className="overflow-x-auto border border-[var(--line)]">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-[var(--paper)] border-b border-[var(--line)]">
                    <th className="text-left px-5 py-3.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--muted)] min-w-[140px] border-r border-[var(--line)]">
                      Meal plan
                    </th>
                    {DETAILED_PAX.map((p) => (
                      <th
                        key={p.key}
                        className="text-center px-3 py-3.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--muted)] min-w-[80px]"
                      >
                        {p.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, ri) => (
                    <tr
                      key={ri}
                      className={`border-b border-[var(--line)] last:border-b-0 ${ri % 2 === 0 ? "bg-[var(--bg)]" : "bg-[var(--paper)]"}`}
                    >
                      <td className="px-5 py-4 border-r border-[var(--line)]">
                        <span className="font-serif italic text-[var(--clay)] text-[15px]">
                          {row.mealPlan || "—"}
                        </span>
                      </td>
                      {DETAILED_PAX.map((p) => (
                        <td key={p.key} className="text-center px-3 py-4">
                          {row[p.key] > 0 ? (
                            <span className="font-serif text-[15px] text-[var(--ink)]">
                              <Price amountUsd={row[p.key]} />
                            </span>
                          ) : (
                            <span className="text-[var(--muted)] text-xs">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
      <p className="text-[11px] text-[var(--muted)] font-mono tracking-[0.06em]">
        * USD per person · 7 pax = best rate · prices vary by season &amp; meal plan
      </p>
    </div>
  );
}

// Renders pricing table after the itinerary section.
// Short safaris: flat rate from budget tier (no season rows).
// Multi-day: mid-range seasonal table with season + date-range row labels.
// Either branch prefers the admin's detailed cost sheet for that tier when it
// has real values, falling back to the simple table otherwise.
function PricingGuideTable({ safari }: { safari: Safari }) {
  const isShort = safari.tripLength === "short";

  const PAX = [
    { key: "per1" as const, label: "Solo" },
    { key: "per2" as const, label: "2 pax" },
    { key: "per3" as const, label: "3 pax" },
    { key: "per4" as const, label: "4 pax" },
    { key: "per5" as const, label: "5 pax" },
    { key: "per6" as const, label: "6 pax" },
  ];

  if (isShort) {
    const detailedBudget = safari.detailedPricing?.budget;
    const showDetailed = hasDetailedPricing(detailedBudget);

    // Use budget tier flat rate for short safaris
    const budgetRows = safari.pricing?.budget?.rows;
    const row = budgetRows?.[0];
    const hasData =
      row &&
      (row.per1 > 0 ||
        row.per2 > 0 ||
        row.per3 > 0 ||
        row.per4 > 0 ||
        row.per5 > 0 ||
        row.per6 > 0);
    if (!showDetailed && !hasData) return null;

    return (
      <Reveal delay={0.1}>
        <div className="mt-16 pt-14">
          <Eyebrow>Pricing guide</Eyebrow>
          <h2 className="font-serif font-normal text-[clamp(26px,3.2vw,44px)] leading-[1.05] tracking-[-0.02em] mt-3.5 mb-2">
            Group <em className="italic text-[var(--clay)]">rates</em>.
          </h2>
          <p className="text-[13px] leading-[1.65] text-[var(--muted)] mb-8 max-w-[52ch]">
            Prices per person in USD — the more people in your group, the less
            each person pays.
          </p>
          {showDetailed ? (
            <DetailedPriceTable table={detailedBudget!} />
          ) : (
            <>
              <div className="overflow-x-auto border border-[var(--line)]">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="bg-[var(--paper)] border-b border-[var(--line)]">
                      <th className="text-left px-5 py-3.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--muted)] min-w-[140px] border-r border-[var(--line)]">
                        Group size
                      </th>
                      {PAX.map((p) => (
                        <th
                          key={p.key}
                          className="text-center px-3 py-3.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--muted)] min-w-[80px]"
                        >
                          {p.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-[var(--bg)]">
                      <td className="px-5 py-4 border-r border-[var(--line)]">
                        <span className="font-serif italic text-[var(--clay)] text-[16px]">
                          Per person
                        </span>
                      </td>
                      {PAX.map((p) => (
                        <td key={p.key} className="text-center px-3 py-4">
                          {row![p.key] > 0 ? (
                            <span className="font-serif text-[15px] text-[var(--ink)]">
                              <Price amountUsd={row![p.key]} />
                            </span>
                          ) : (
                            <span className="text-[var(--muted)] text-xs">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[var(--muted)] mt-3 font-mono tracking-[0.06em]">
                * USD per person · fixed rate year-round · contact us for a
                tailored quote
              </p>
            </>
          )}
        </div>
      </Reveal>
    );
  }

  // Multi-day: mid-range seasonal table (or the detailed cost sheet, when filled in)
  const detailedMidRange = safari.detailedPricing?.midRange;
  const showDetailed = hasDetailedPricing(detailedMidRange);
  const rows = safari.pricing?.midRange?.rows;
  const hasData = rows?.some(
    (r) =>
      r.per1 > 0 ||
      r.per2 > 0 ||
      r.per3 > 0 ||
      r.per4 > 0 ||
      r.per5 > 0 ||
      r.per6 > 0,
  );
  if (!showDetailed && !hasData) return null;

  return (
    <Reveal delay={0.1}>
      <div className="mt-16 pt-14 ">
        <Eyebrow>Pricing guide</Eyebrow>
        <h2 className="font-serif font-normal text-[clamp(26px,3.2vw,44px)] leading-[1.05] tracking-[-0.02em] mt-3.5 mb-2">
          Mid-range <em className="italic text-[var(--clay)]">rates</em>.
        </h2>
        <p className="text-[13px] leading-[1.65] text-[var(--muted)] mb-8 max-w-[52ch]">
          Prices are per person in USD. Larger groups pay less per person —
          contact us for a tailored quote.
        </p>

        {showDetailed ? (
          <DetailedPriceTable table={detailedMidRange!} />
        ) : (
          <>
            <div className="overflow-x-auto border border-[var(--line)]">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-[var(--paper)] border-b border-[var(--line)]">
                    <th className="text-left px-5 py-3.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--muted)] min-w-[200px] border-r border-[var(--line)]">
                      Season
                    </th>
                    {PAX.map((p) => (
                      <th
                        key={p.key}
                        className="text-center px-3 py-3.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--muted)] min-w-[80px]"
                      >
                        {p.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows!.map((row, i) => (
                    <tr
                      key={i}
                      className={`border-b border-[var(--line)] last:border-b-0 ${i % 2 === 0 ? "bg-[var(--bg)]" : "bg-[var(--paper)]"}`}
                    >
                      <td className="px-5 py-4 border-r border-[var(--line)]">
                        <span className="font-serif italic text-[var(--clay)] text-[16px] leading-none block mb-1">
                          {row.seasonLabel}
                        </span>
                        {row.dateRange && (
                          <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--muted)]">
                            {row.dateRange}
                          </span>
                        )}
                      </td>
                      {PAX.map((p) => (
                        <td key={p.key} className="text-center px-3 py-4">
                          {row[p.key] > 0 ? (
                            <span className="font-serif text-[15px] text-[var(--ink)]">
                              <Price amountUsd={row[p.key]} />
                            </span>
                          ) : (
                            <span className="text-[var(--muted)] text-xs">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-[var(--muted)] mt-3 font-mono tracking-[0.06em]">
              * USD per person · mid-range tier · prices may vary by season and
              availability
            </p>
          </>
        )}
      </div>
    </Reveal>
  );
}

// Return cheapest 6-pax price across all seasonal rows for a tier (the "from" price)
function tierFromPrice(tier: Safari["pricing"]["budget"]): number {
  if (!tier) return 0;
  if (tier.rows?.length) {
    const vals = tier.rows
      .map((r) => r.per6)
      .filter((p): p is number => typeof p === "number" && p > 0);
    return vals.length ? Math.min(...vals) : 0;
  }
  return tier.pricePerPerson ?? 0;
}

// Extracted so it renders both inside the hero overlay (desktop) and below the hero (mobile)
function PriceTiersBox({ safari }: { safari: Safari }) {
  const isShort = safari.tripLength === "short";

  if (isShort) {
    // Short safari: read per6 directly from the first (flat) row of the budget tier
    const flatRow = safari.pricing?.budget?.rows?.[0];
    const budgetFrom =
      typeof flatRow?.per6 === "number" && flatRow.per6 > 0
        ? flatRow.per6
        : (safari.pricing?.budget?.pricePerPerson ?? 0);
    return (
      <>
        <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--muted)] mb-1.5">
          FROM · per person · 6 pax
        </div>
        {budgetFrom > 0 && (
          <div className="flex justify-between py-2 text-sm">
            <span>Rate</span>
            <b className="font-serif text-xl italic text-[var(--clay)]">
              <Price amountUsd={budgetFrom} />
            </b>
          </div>
        )}
        <BookingButton
          safari={safari}
          label={`Book this ${safari.durationLabel || "trip"}`}
          className="block mt-3.5 py-3 w-full text-center bg-[var(--forest)] text-[var(--paper)] text-[13px] rounded transition-opacity hover:opacity-90"
        />
      </>
    );
  }

  return (
    <>
      <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--muted)] mb-1.5">
        FROM · per person · 6 pax
      </div>
      {(["budget", "midRange", "luxury"] as const).map((tier, i, arr) => {
        const t = safari.pricing?.[tier];
        const from = tierFromPrice(t);
        if (!from) return null;
        const label =
          tier === "midRange"
            ? "Mid-range"
            : tier.charAt(0).toUpperCase() + tier.slice(1);
        return (
          <div
            key={tier}
            className={`flex justify-between py-2 text-sm ${
              i < arr.length - 1 ? "border-b border-[var(--line)]" : ""
            }`}
          >
            <span>{label}</span>
            <b className="font-serif text-xl italic text-[var(--clay)]">
              <Price amountUsd={from} suffix={tier === "luxury" ? "+" : ""} />
            </b>
          </div>
        );
      })}
      <BookingButton
        safari={safari}
        label={`Book this ${safari.duration} day${safari.duration !== 1 ? "s" : ""} safari`}
        className="block mt-3.5 py-3 w-full text-center bg-[var(--forest)] text-[var(--paper)] text-[13px] rounded transition-opacity hover:opacity-90"
      />
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function SafariDetailPage({ params }: Props) {
  const { slug, locale } = await params;
  const safari = await getSafari(slug);
  if (!safari) {
    const comingSoonTitle = SAFARI_COMING_SOON_SLUGS.get(slug);
    if (comingSoonTitle) {
      return (
        <ComingSoonPage
          title={comingSoonTitle}
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Tours & Safaris", href: "/safaris" },
            { label: comingSoonTitle },
          ]}
        />
      );
    }
    notFound();
  }

  const nights = Math.max(safari.duration - 1, 0);
  const parks = safari.location.parks?.length
    ? safari.location.parks
    : safari.location.park
      ? [safari.location.park]
      : [];
  const countries = countriesOf(safari);
  const heroImage =
    safari.coverImage ||
    safari.images?.[0]?.url ||
    "https://images.pexels.com/photos/10800257/pexels-photo-10800257.jpeg?auto=compress&cs=tinysrgb&w=1700&q=68";
  const hub = safariHub(countries);
  const [related, planLinks] = await Promise.all([
    getRelatedSafaris(safari.slug, countries[0] ?? safari.location.country),
    getPlanLinks(safari.slug),
  ]);
  const heroAlt = [
    safari.name,
    planLinks.destinations.map((d) => d.label).join(", ") ||
      parks.join(", ") ||
      countries.join(" & "),
  ]
    .filter(Boolean)
    .join(": ");

  const tripFacts: { label: string; value: string }[] = [
    {
      label: "Duration",
      value:
        safari.tripLength === "short"
          ? safari.durationLabel ||
            `${safari.duration} hr${safari.duration !== 1 ? "s" : ""}`
          : `${safari.duration} Days · ${nights} Nights`,
    },
    { label: "Country", value: countries.join(", ") },
    {
      label: "Park / Reserve",
      value: parks.join(", ") || safari.location.region,
    },
    {
      label: "Group size",
      value: `${safari.minGroupSize} – ${safari.maxGroupSize}`,
    },
    ...(safari.bestSeason?.length
      ? [{ label: "Best season", value: safari.bestSeason.join(", ") }]
      : []),
    { label: "Vehicle", value: "4×4 Pop-up Roof" },
    {
      label: "Difficulty",
      value:
        safari.difficulty.charAt(0).toUpperCase() + safari.difficulty.slice(1),
    },
  ];

  return (
    <>
      <BreadcrumbSchema
        // Locale-prefixed so each crumb is the canonical URL, not a 307 redirect
        items={[
          { name: "Home", href: `/${locale}` },
          { name: "Tours & Safaris", href: `/${locale}/safaris` },
          ...(hub ? [{ name: hub.label, href: `/${locale}${hub.href}` }] : []),
          { name: safari.name, href: `/${locale}/safaris/${safari.slug}` },
        ]}
      />
      <SafariSchema
        safari={safari}
        locale={locale}
        destinations={planLinks.destinations}
        countries={countries}
      />
      {safari.faqs?.length > 0 && <FaqSchema items={safari.faqs} />}

      {/* ════════════════════════════════════════════════════════════════════
          HERO — image fills section; price box moves below on mobile
      ════════════════════════════════════════════════════════════════════ */}
      <section className="relative h-[42vh] sm:h-[48vh] md:h-[52vh] min-h-[340px] sm:min-h-[420px] md:min-h-[480px] lg:min-h-[540px] overflow-hidden text-white">
        <OptimizedImage
          src={heroImage}
          alt={heroAlt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/55" />

        <div className="absolute bottom-7 md:bottom-14 left-0 right-0 max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 md:gap-12 items-end">
            {/* Title */}
            <div>
              {/* Visible breadcrumb — mirrors the BreadcrumbList schema */}
              <nav
                aria-label="Breadcrumb"
                className="font-mono text-[11px] tracking-[0.16em] uppercase opacity-85 mb-3"
              >
                <Link href="/safaris" className="hover:underline">
                  Tours &amp; Safaris
                </Link>
                {hub && (
                  <>
                    {" · "}
                    <Link href={hub.href} className="hover:underline">
                      {hub.label}
                    </Link>
                  </>
                )}
                {(planLinks.destinations[0]?.label || parks[0] || safari.location.region) && (
                  <>
                    {" · "}
                    {planLinks.destinations[0] ? (
                      <Link
                        href={planLinks.destinations[0].href}
                        className="hover:underline"
                      >
                        {planLinks.destinations[0].label}
                      </Link>
                    ) : (
                      parks[0] || safari.location.region
                    )}
                  </>
                )}
              </nav>
              <h1 className="font-serif font-light text-[clamp(28px,4.4vw,58px)] leading-[1.05] tracking-[-0.02em] max-w-[26ch] break-words">
                {safari.name}
              </h1>
              <p className="hidden sm:block mt-4 max-w-[56ch] text-sm leading-relaxed opacity-90">
                {safari.tagline}
              </p>
            </div>

            {/* Price box — desktop overlay only (md+) */}
            <div className="hidden md:block bg-[rgba(244,237,224,0.95)] text-[var(--ink)] p-6 min-w-[200px]">
              <PriceTiersBox safari={safari} />
            </div>
          </div>
        </div>
      </section>

      {/* Price strip — mobile only, sits cleanly below the hero image */}
      <div className="md:hidden bg-[var(--paper)] border-b border-[var(--line)] px-5 py-6">
        <PriceTiersBox safari={safari} />
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          DETAIL BODY — itinerary (left) + sidebar (right)
      ════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[var(--bg)]">
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-20 items-start">
            {/* ── LEFT — Itinerary ──────────────────────────────────────── */}
            <div>
              <Reveal>
                <div className="mb-12 sm:mb-14">
                  <Eyebrow>The Itinerary</Eyebrow>
                  <h2 className="font-serif font-normal text-[clamp(30px,4.4vw,60px)] leading-[1.02] tracking-[-0.02em] mt-3.5">
                    {safari.tripLength === "short" ? (
                      <em className="italic text-[var(--clay)]">
                        {safari.durationLabel ||
                          `${safari.duration} hr${safari.duration !== 1 ? "s" : ""}`}
                      </em>
                    ) : (
                      <>
                        <span className="italic mr-2"> {safari.duration}</span>
                        day{safari.duration !== 1 ? "s" : ""}.{" "}
                        <em className="italic text-[var(--clay)]">
                          {nights} night{nights !== 1 ? "s" : ""}
                        </em>
                        .
                      </>
                    )}
                  </h2>
                  <p className="text-sm leading-[1.65] text-[var(--muted)] mt-4">
                    {safari.description}
                  </p>
                </div>
              </Reveal>

              {/* Day-by-day, or hour/segment stops for short (sub-day) safaris */}
              {safari.tripLength === "short" ? (
                safari.itineraryStops?.length > 0 ? (
                  <Stagger stagger={0.08}>
                    {safari.itineraryStops.map((stop) => (
                      <RevealItem key={stop.order}>
                        <ItineraryStopBlock stop={stop} />
                      </RevealItem>
                    ))}
                  </Stagger>
                ) : (
                  <p className="text-sm text-[var(--muted)] pt-5">
                    Detailed stop-by-stop plan available on request — contact us
                    to get your personalised itinerary.
                  </p>
                )
              ) : safari.itinerary?.length > 0 ? (
                <Stagger stagger={0.08}>
                  {safari.itinerary.map((day) => (
                    <RevealItem key={day.day}>
                      <ItineraryDayBlock day={day} />
                    </RevealItem>
                  ))}
                </Stagger>
              ) : (
                <p className="text-sm text-[var(--muted)] pt-5">
                  Detailed itinerary available on request — contact us to get
                  your personalised day-by-day plan.
                </p>
              )}

              {/* Pricing guide table — flat rates for short safaris, seasonal for multi-day */}
              <PricingGuideTable safari={safari} />
            </div>

            {/* ── RIGHT — Sidebar ───────────────────────────────────────── */}
            <aside className="lg:sticky lg:top-24">
              {/* Trip facts */}
              <Reveal>
                <SideBox>
                  <SideBoxTitle>Trip facts</SideBoxTitle>
                  <ul className="list-none p-0 m-0">
                    {tripFacts.map(({ label, value }, i) => (
                      <li
                        key={label}
                        className={`flex justify-between items-baseline gap-3.5 py-2.5 text-[14px] ${
                          i < tripFacts.length - 1
                            ? "border-b border-[var(--line)]"
                            : ""
                        }`}
                      >
                        <span className="text-[var(--ink)]">{label}</span>
                        <b className="font-serif italic font-normal text-[var(--forest)] text-right">
                          {value}
                        </b>
                      </li>
                    ))}
                  </ul>
                </SideBox>
              </Reveal>

              {/* What's included */}
              {safari.included?.length > 0 && (
                <Reveal delay={0.05}>
                  <SideBox>
                    <SideBoxTitle>What&apos;s included</SideBoxTitle>
                    <ul className="list-none p-0 m-0">
                      {safari.included.map((item, i) => (
                        <li
                          key={i}
                          className={`flex justify-between items-baseline gap-3.5 py-2.5 text-[14px] ${
                            i < safari.included.length - 1
                              ? "border-b border-[var(--line)]"
                              : ""
                          }`}
                        >
                          <span className="text-[var(--ink)]">{item}</span>
                          <span className="text-[var(--clay)] text-[14px]">
                            ✓
                          </span>
                        </li>
                      ))}
                    </ul>
                  </SideBox>
                </Reveal>
              )}

              {/* What's excluded */}
              {safari.excluded?.length > 0 && (
                <Reveal delay={0.1}>
                  <SideBox>
                    <SideBoxTitle>What&apos;s excluded</SideBoxTitle>
                    <ul className="list-none p-0 m-0">
                      {safari.excluded.map((item, i) => (
                        <li
                          key={i}
                          className={`flex justify-between items-baseline gap-3.5 py-2.5 text-[14px] ${
                            i < safari.excluded.length - 1
                              ? "border-b border-[var(--line)]"
                              : ""
                          }`}
                        >
                          <span className="text-[var(--ink)]">{item}</span>
                          <span className="text-[var(--muted)] text-[14px]">
                            —
                          </span>
                        </li>
                      ))}
                    </ul>
                  </SideBox>
                </Reveal>
              )}

              {/* Booking CTA */}
              <Reveal delay={0.15}>
                <SideBox dark>
                  <SideBoxTitle dark>Begin this trip</SideBoxTitle>
                  <p className="font-serif italic text-[20px] leading-[1.25] mb-[18px]">
                    Reserve your spot now — no payment required today.
                  </p>
                  <BookingButton
                    safari={safari}
                    label="Book this safari →"
                    className="block w-full text-center bg-[#f4d4a8] text-[var(--forest)] py-3 px-4 text-[13px] rounded font-medium transition-opacity hover:opacity-90"
                  />
                </SideBox>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          LODGES — three pricing tiers (multi-day only)
      ════════════════════════════════════════════════════════════════════ */}
      {safari.tripLength !== "short" && (
        <section className="py-24 bg-[var(--paper)] border-t border-[var(--line)]">
          <div className="max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
            <Reveal>
              <Eyebrow>Where you will stay</Eyebrow>
              <h2 className="font-serif font-normal text-[clamp(36px,4.4vw,60px)] leading-[1.02] tracking-[-0.02em] mt-[14px] mb-[14px]">
                Handpicked lodges,{" "}
                <em className="italic text-[var(--clay)]">three</em> tiers.
              </h2>
              <p className="text-sm leading-[1.65] text-[var(--muted)] mb-12 max-w-[56ch]">
                Whether you prefer a budget tented camp, a mid-range lodge, or a
                luxury safari camp inside the reserve — we work with vetted
                partners across the full range.
              </p>
            </Reveal>

            <Stagger className="grid grid-cols-1 sm:grid-cols-3 gap-7">
              {(
                [
                  { tier: "budget", label: "Budget", em: "options" },
                  { tier: "midRange", label: "Mid-range", em: "options" },
                  { tier: "luxury", label: "Luxury", em: "options" },
                ] as const
              ).map(({ tier, label, em }) => {
                const t = safari.pricing?.[tier];
                if (!t) return null;
                const from = tierFromPrice(t);
                return (
                  <RevealItem
                    key={tier}
                    className="p-7 bg-[var(--bg)] border border-[var(--line)]"
                  >
                    <h3 className="font-serif text-[26px] mb-1.5">
                      {label}{" "}
                      <em className="italic text-[var(--clay)]">{em}</em>
                    </h3>
                    {t.accommodationType && (
                      <p className="text-[13px] text-[var(--muted)] mb-2">
                        {t.accommodationType}
                      </p>
                    )}
                    {from > 0 && (
                      <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--muted)] mb-[18px]">
                        From <Price amountUsd={from} /> / person · 6 pax
                      </div>
                    )}

                    {t.hotels && t.hotels.length > 0 ? (
                      <ul className="list-none p-0 m-0">
                        {t.hotels.map((hotel, i) => (
                          <li
                            key={i}
                            className={`flex justify-between items-baseline text-[14px] ${
                              i === 0
                                ? "pb-3"
                                : "py-3 border-t border-[var(--line)]"
                            }`}
                          >
                            <span className="text-[var(--ink)]">
                              {hotel.name}
                            </span>
                            <span className="text-[var(--clay)] text-[12px] shrink-0 ml-3 tracking-[0.04em]">
                              {"★".repeat(hotel.rating)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : t.description ? (
                      <p className="text-[13px] leading-relaxed text-[var(--muted)] mt-1">
                        {t.description}
                      </p>
                    ) : null}
                  </RevealItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          HIGHLIGHTS — if available
      ════════════════════════════════════════════════════════════════════ */}
      {safari.highlights?.length > 0 && (
        <section className="py-16 sm:py-20 lg:py-24 bg-[var(--bg)] border-t border-[var(--line)]">
          <div className="max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
            <Reveal>
              <Eyebrow>Safari highlights</Eyebrow>
              <h2 className="font-serif font-normal text-[clamp(30px,4.4vw,60px)] leading-[1.02] tracking-[-0.02em] mt-3.5 mb-10">
                What to <em className="italic text-[var(--clay)]">expect</em>.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-px bg-[var(--line)] border border-[var(--line)]">
                {safari.highlights.map((hl, i) => (
                  <div
                    key={i}
                    className="flex gap-4 items-start p-7 bg-[var(--bg)]"
                  >
                    <span className="font-serif italic text-[18px] text-[var(--clay)] shrink-0 leading-[1.3]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--ink)] m-0">
                      {hl}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          BEST TIME TO VISIT / WHY CHOOSE — admin-entered key points only;
          each half (and the CTA banner) is hidden entirely when empty.
      ════════════════════════════════════════════════════════════════════ */}
      {(safari.bestTimeToVisit?.length > 0 || safari.whyChoose?.length > 0) && (
        <section className="py-16 sm:py-20 lg:py-24 bg-[var(--paper)] border-t border-[var(--line)]">
          <div className="max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
            <div
              className={`grid grid-cols-1 gap-12 lg:gap-16 ${
                safari.bestTimeToVisit?.length > 0 &&
                safari.whyChoose?.length > 0
                  ? "lg:grid-cols-2"
                  : ""
              }`}
            >
              {safari.bestTimeToVisit?.length > 0 && (
                <Reveal>
                  <Eyebrow>Travel planning</Eyebrow>
                  <h2 className="font-serif font-normal text-[clamp(26px,3.4vw,44px)] leading-[1.05] tracking-[-0.02em] mt-3.5 mb-7 max-w-[20ch]">
                    Best Time to Visit{" "}
                    <em className="italic text-[var(--clay)]">{safari.name}</em>
                  </h2>
                  <ul className="list-none p-0 m-0 flex flex-col gap-4">
                    {safari.bestTimeToVisit.map((point, i) => (
                      <li
                        key={i}
                        className="flex gap-3.5 items-start text-sm leading-relaxed text-[var(--ink)]"
                      >
                        <span className="font-serif italic text-[16px] text-[var(--clay)] leading-[1.4] shrink-0">
                          ✓
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}

              {safari.whyChoose?.length > 0 && (
                <Reveal delay={0.1}>
                  <Eyebrow>The experience</Eyebrow>
                  <h2 className="font-serif font-normal text-[clamp(26px,3.4vw,44px)] leading-[1.05] tracking-[-0.02em] mt-3.5 mb-7 max-w-[24ch]">
                    Why Choose a{" "}
                    <em className="italic text-[var(--clay)]">{safari.name}</em>{" "}
                    Safari
                  </h2>
                  <ul className="list-none p-0 m-0 flex flex-col gap-4">
                    {safari.whyChoose.map((point, i) => (
                      <li
                        key={i}
                        className="flex gap-3.5 items-start text-sm leading-relaxed text-[var(--ink)]"
                      >
                        <span className="font-serif italic text-[16px] text-[var(--clay)] leading-[1.4] shrink-0">
                          ✓
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>

            {/* CTA banner */}
            <Reveal delay={0.15}>
              <div className="mt-14 pt-12 border-t border-[var(--line)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <p className="font-serif italic text-[22px] sm:text-[26px] leading-[1.25] text-[var(--ink)] max-w-[42ch] m-0">
                  Ready for the adventure of a lifetime?
                </p>
                <BookingButton
                  safari={safari}
                  label={`Plan Your ${safari.name} Safari Today`}
                />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          FAQs — admin-entered Q&A for this safari; hidden entirely when empty.
      ════════════════════════════════════════════════════════════════════ */}
      {safari.faqs?.length > 0 && (
        <section className="py-16 sm:py-20 lg:py-24 bg-[var(--paper)] border-t border-[var(--line)]">
          <div className="max-w-[900px] mx-auto px-5 sm:px-8 md:px-12">
            <Reveal>
              <Eyebrow>Good to know</Eyebrow>
              <h2 className="font-serif font-normal text-[clamp(26px,3.4vw,44px)] leading-[1.05] tracking-[-0.02em] mt-3.5 mb-9">
                Frequently Asked{" "}
                <em className="italic text-[var(--clay)]">Questions</em>
              </h2>
              <FaqAccordion
                variant="large"
                faqs={safari.faqs.map((f) => ({ q: f.question, a: f.answer }))}
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          PLAN THIS SAFARI — internal links to the parks on this tour and the
          guides that answer the questions people ask before booking it.
          Driven by content/safaris/seo.config.ts; hidden when empty.
      ════════════════════════════════════════════════════════════════════ */}
      {(planLinks.guides.length > 0 || planLinks.destinations.length > 0) && (
        <section
          aria-labelledby="plan-this-safari"
          className="py-16 sm:py-20 lg:py-24 bg-[var(--bg)] border-t border-[var(--line)]"
        >
          <div className="max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
            <Reveal>
              <Eyebrow>Plan this safari</Eyebrow>
              <h2
                id="plan-this-safari"
                className="font-serif font-normal text-[clamp(26px,3.4vw,44px)] leading-[1.05] tracking-[-0.02em] mt-3.5 mb-10 max-w-[28ch]"
              >
                Before you book the{" "}
                <em className="italic text-[var(--clay)]">{safari.name}</em>
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-16">
              {planLinks.destinations.length > 0 && (
                <Reveal>
                  <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--muted)] mb-5">
                    Parks &amp; places on this trip
                  </h3>
                  <ul className="list-none p-0 m-0 flex flex-col">
                    {planLinks.destinations.map((d) => (
                      <li key={d.href} className="border-t border-[var(--line)] last:border-b">
                        <Link
                          href={d.href}
                          className="flex justify-between items-center gap-4 py-4 font-serif text-[20px] sm:text-[22px] text-[var(--ink)] hover:text-[var(--clay)] transition-colors"
                        >
                          <span>{d.label} guide</span>
                          <span aria-hidden className="text-[var(--clay)]">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3 mt-8">
                    {hub && (
                      <Link
                        href={hub.href}
                        className="inline-flex items-center px-[18px] py-2.5 border border-[var(--line)] rounded-full text-[13px] text-[var(--ink)] hover:border-[var(--clay)] transition-colors"
                      >
                        All {hub.label.replace(/ Safaris$/, "")} safari packages
                      </Link>
                    )}
                    <Link
                      href="/plan-my-safari"
                      className="inline-flex items-center px-[18px] py-2.5 border border-[var(--line)] rounded-full text-[13px] text-[var(--ink)] hover:border-[var(--clay)] transition-colors"
                    >
                      Plan a tailor-made safari
                    </Link>
                  </div>
                </Reveal>
              )}

              {planLinks.guides.length > 0 && (
                <Reveal delay={0.1}>
                  <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--muted)] mb-5">
                    Read before you go
                  </h3>
                  <ul className="list-none p-0 m-0 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                    {planLinks.guides.map((g) => (
                      <li key={g.slug} className="border-t border-[var(--line)] py-4">
                        <Link
                          href={`/african-travel-blog/${g.slug}`}
                          className="group block"
                        >
                          <span className="block font-serif text-[18px] leading-[1.25] text-[var(--ink)] group-hover:text-[var(--clay)] transition-colors">
                            {g.title}
                          </span>
                          {g.excerpt && (
                            <span className="block mt-1.5 text-[13px] leading-[1.5] text-[var(--muted)] line-clamp-2">
                              {g.excerpt}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          RELATED SAFARIS
      ════════════════════════════════════════════════════════════════════ */}
      {related.length > 0 && (
        <section className="py-16 sm:py-20 lg:py-24 bg-[var(--paper)] border-t border-[var(--line)]">
          <div className="max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div>
                  <Eyebrow>You may also like</Eyebrow>
                  <h2 className="font-serif font-normal text-[clamp(26px,3.8vw,52px)] leading-[1.02] tracking-[-0.02em] mt-3.5">
                    More{" "}
                    <em className="italic text-[var(--clay)]">
                      {countries[0]}
                    </em>{" "}
                    safaris.
                  </h2>
                </div>
                <Link
                  href={hub?.href ?? "/safaris"}
                  className="inline-flex items-center gap-3 px-[22px] py-3 bg-[var(--forest)] text-[var(--paper)] rounded-full text-[13px] tracking-[0.02em] whitespace-nowrap transition-opacity hover:opacity-90"
                >
                  {hub ? `All ${hub.label} →` : "All safari packages →"}
                </Link>
              </div>
            </Reveal>

            <Stagger className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-9">
              {related.map((r) => {
                const isGold = r.featured;
                const tagLabel = r.featured
                  ? "Featured"
                  : r.category?.[0]
                    ? r.category[0].charAt(0).toUpperCase() +
                      r.category[0].slice(1)
                    : "Wildlife";

                return (
                  <RevealItem key={r._id} className="flex flex-col">
                    <Link
                      href={`/safaris/${r.slug}`}
                      className="flex flex-col h-full"
                    >
                      {/* Image */}
                      <div className="aspect-[4/3.4] overflow-hidden bg-[var(--bg-deep)] mb-5 relative">
                        <OptimizedImage
                          src={
                            r.coverImage ||
                            r.images?.[0]?.url ||
                            "/images/placeholder.jpg"
                          }
                          alt={r.name}
                          fill
                          className="object-cover transition-transform duration-1000 hover:scale-[1.05]"
                          sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                        />
                      </div>

                      {/* Meta */}
                      <div className="flex justify-between items-center mb-3">
                        <span
                          className={`inline-block px-2.5 py-1 border rounded-full font-mono text-[10px] uppercase tracking-[0.14em] ${
                            isGold
                              ? "border-[var(--clay)] text-[var(--clay)]"
                              : "border-[var(--line)] text-[var(--muted)]"
                          }`}
                        >
                          {isGold ? "★ " : ""}
                          {tagLabel}
                        </span>
                        {r.rating > 0 && (
                          <span className="font-mono text-[10px] text-[var(--muted)]">
                            ★ {r.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="font-serif font-normal text-[26px] sm:text-[28px] leading-[1.05] tracking-[-0.01em] mb-2.5 text-[var(--ink)]">
                        {r.name}
                      </h3>

                      {/* Tagline */}
                      <p className="text-[14px] leading-[1.55] text-[var(--muted)] mb-4">
                        {r.tagline}
                      </p>

                      {/* Footer */}
                      <div className="mt-auto pt-4 border-t border-[var(--line)] flex justify-between items-baseline">
                        <div className="font-serif text-[22px] text-[var(--ink)]">
                          <span className="font-mono text-[10px] text-[var(--muted)] tracking-[0.12em] mr-1.5">
                            FROM
                          </span>
                          <b className="italic">
                            <Price
                              amountUsd={getLowestPrice(
                                r.pricing,
                                r.tripLength,
                              )}
                            />
                          </b>
                        </div>
                        <span className="font-mono text-[11px] text-[var(--muted)] tracking-[0.14em]">
                          {formatDuration(
                            r.duration,
                            r.tripLength,
                            r.durationLabel,
                          )}
                        </span>
                      </div>
                    </Link>
                  </RevealItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      )}
    </>
  );
}

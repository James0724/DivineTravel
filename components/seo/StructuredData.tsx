import type { Safari } from "@/types";
import { buildAbsoluteUrl } from "@/lib/utils";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://divinetravelnestsafaris.com";

// ─── Organization ─────────────────────────────────────────────────────────────

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${APP_URL}/#organization`,
    name: "Divine Travel Nest Safaris",
    alternateName: "Divine Travel Nests Safaris Ltd",
    url: APP_URL,
    logo: {
      "@type": "ImageObject",
      url: `${APP_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    description:
      "Expert-guided, tailor-made East Africa safaris — Kenya, Tanzania, Uganda & Rwanda. Budget to luxury safari packages, gorilla trekking and wildlife tours.",
    foundingDate: "2020",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Spur Mall",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -1.2921,
      longitude: 36.8219,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+254-722-595-916",
        email: "info@divinetravelnestsafaris.com",
        contactType: "customer service",
        availableLanguage: "English",
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "08:00",
          closes: "18:00",
        },
      },
    ],
    areaServed: [
      { "@type": "Country", name: "Kenya" },
      { "@type": "Country", name: "Tanzania" },
      { "@type": "Country", name: "Uganda" },
      { "@type": "Country", name: "Rwanda" },
    ],
    knowsAbout: [
      "Safari tours",
      "Wildlife tourism",
      "Gorilla trekking",
      "Great Migration",
      "Masai Mara",
      "Serengeti",
      "Bwindi Impenetrable Forest",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "East Africa Safari Packages",
      url: `${APP_URL}/safaris`,
    },
    priceRange: "$$–$$$$",
    sameAs: [
      "https://www.tripadvisor.com/Attraction_Review-g294207-d26155748-Reviews-Divine_Travel_Nest_Safaris-Nairobi.html",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── WebSite (enables Google Sitelinks Search Box) ────────────────────────────

export function WebSiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${APP_URL}/#website`,
    name: "Divine Travel Nest Safaris",
    url: APP_URL,
    description:
      "Expert-guided, tailor-made East Africa safaris — Kenya, Tanzania, Uganda & Rwanda. Budget to luxury.",
    publisher: { "@id": `${APP_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${APP_URL}/safaris?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── LocalBusiness (for contact page) ────────────────────────────────────────

export function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "TravelAgency"],
    "@id": `${APP_URL}/#localbusiness`,
    name: "Divine Travel Nest Safaris",
    image: `${APP_URL}/logo.png`,
    url: APP_URL,
    telephone: "+254-722-595-916",
    email: "info@divinetravelnestsafaris.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Spur Mall",
      addressLocality: "Nairobi",
      addressRegion: "Nairobi County",
      addressCountry: "KE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -1.2921,
      longitude: 36.8219,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "08:00",
        closes: "18:00",
      },
    ],
    currenciesAccepted: "USD, EUR, GBP, KES",
    paymentAccepted: "Bank Transfer, Credit Card, M-Pesa",
    priceRange: "$$–$$$$",
    areaServed: ["Kenya", "Tanzania", "Uganda", "Rwanda"],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── TouristDestination ────────────────────────────────────────────────────────

interface TouristDestinationProps {
  name: string;
  description: string;
  url: string;
  image: string;
  countryCode: string;
  highlights?: string[];
}

export function TouristDestinationSchema({
  name,
  description,
  url,
  image,
  countryCode,
  highlights = [],
}: TouristDestinationProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name,
    description,
    url,
    image,
    touristType: ["Wildlife safari", "Nature tourism", "Adventure travel"],
    includesAttraction: highlights.map((h) => ({
      "@type": "TouristAttraction",
      name: h,
    })),
    address: {
      "@type": "PostalAddress",
      addressCountry: countryCode,
    },
    hasMap: `https://maps.google.com/?q=${encodeURIComponent(name)}`,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── CollectionPage (safari listing pages) ────────────────────────────────────

interface CollectionPageProps {
  name: string;
  description: string;
  url: string;
  items: { name: string; url: string; description?: string }[];
}

export function CollectionPageSchema({
  name,
  description,
  url,
  items,
}: CollectionPageProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    publisher: { "@id": `${APP_URL}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: item.url,
        description: item.description,
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── Tour / Safari (TouristTrip) ──────────────────────────────────────────────

export function SafariSchema({
  safari,
  locale = "en",
  destinations = [],
  countries,
}: {
  safari: Safari;
  locale?: string;
  /** Park pages this tour visits (from the tour SEO config) */
  destinations?: { href: string; label: string }[];
  /** Countries the tour visits; falls back to safari.location */
  countries?: string[];
}) {
  // Resolve the "from" price for a tier: minimum per6 across seasons, or fallback to legacy pricePerPerson
  const tierFrom = (tier: typeof safari.pricing.budget): number => {
    if (!tier) return 0;
    if (tier.rows?.length) {
      const vals = tier.rows.map((r) => r.per6).filter((p): p is number => typeof p === "number" && p > 0);
      return vals.length ? Math.min(...vals) : 0;
    }
    return tier.pricePerPerson ?? 0;
  };
  // Resolve the "up to" price for a tier: maximum per6 across seasons
  const tierMax = (tier: typeof safari.pricing.budget): number => {
    if (!tier) return 0;
    if (tier.rows?.length) {
      const vals = tier.rows.map((r) => r.per6).filter((p): p is number => typeof p === "number" && p > 0);
      return vals.length ? Math.max(...vals) : 0;
    }
    return tier.pricePerPerson ?? 0;
  };
  const tierPrices = [tierFrom(safari.pricing.budget), tierFrom(safari.pricing.midRange), tierFrom(safari.pricing.luxury)].filter((p) => p > 0);
  const lowestPrice = tierPrices.length ? Math.min(...tierPrices) : 0;
  const highestPrice = Math.max(
    tierMax(safari.pricing.budget),
    tierMax(safari.pricing.midRange),
    tierMax(safari.pricing.luxury),
  );
  const currency = safari.pricing.budget?.currency ?? "USD";
  // Canonical URLs carry the locale prefix (localePrefix: "always"); the bare
  // path is only a 307 redirect
  const abs = (path: string) => buildAbsoluteUrl(`/${locale}${path}`);

  const schema = {
    "@context": "https://schema.org",
    // "Product" is the type Google actually renders price rich snippets
    // for; "TouristTrip" is kept alongside for schema.org semantic accuracy.
    "@type": ["TouristTrip", "Product"],
    "@id": abs(`/safaris/${safari.slug}#trip`),
    name: safari.name,
    // Plain text: the stored description is HTML
    description:
      (safari.seo?.metaDescription ||
        (safari.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 500)) ||
      safari.tagline,
    url: abs(`/safaris/${safari.slug}`),
    image: [
      ...new Set(
        [safari.coverImage, ...(safari.images?.map((img) => img.url) ?? [])].filter(Boolean),
      ),
    ],
    inLanguage: locale,
    brand: { "@type": "Brand", name: "Divine Travel Nest Safaris" },
    touristType: safari.category?.length ? safari.category : undefined,
    keywords: safari.seo?.keywords?.length ? safari.seo.keywords.join(", ") : undefined,
    // The real day-by-day plan when there is one; otherwise the parks visited
    itinerary: safari.itinerary?.length
      ? {
          "@type": "ItemList",
          name: `${safari.name} Itinerary`,
          numberOfItems: safari.itinerary.length,
          itemListElement: safari.itinerary.map((day, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: day.title.replace(/^Day\s*\d+\s*[:.–-]\s*/i, `Day ${day.day ?? i + 1}: `),
          })),
        }
      : destinations.length || safari.location.park
        ? {
            "@type": "ItemList",
            name: `${safari.name} Itinerary`,
            itemListElement: (destinations.length
              ? destinations.map((d) => d.label)
              : [safari.location.park as string]
            ).map((name, i) => ({ "@type": "ListItem", position: i + 1, name })),
          }
        : undefined,
    provider: { "@id": `${APP_URL}/#organization` },
    location: destinations.length
      ? destinations.map((d) => ({
          "@type": "TouristDestination",
          name: d.label,
          url: abs(d.href),
          address: {
            "@type": "PostalAddress",
            addressCountry: d.href.split("/")[2]?.replace(/^\w/, (c) => c.toUpperCase()),
          },
        }))
      : {
          "@type": "TouristDestination",
          name: safari.location.park ?? safari.location.country,
          address: {
            "@type": "PostalAddress",
            addressCountry: (countries?.[0] ?? safari.location.country) || undefined,
          },
        },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: lowestPrice > 0 ? lowestPrice : undefined,
      highPrice: highestPrice > 0 ? highestPrice : undefined,
      priceCurrency: currency,
      offerCount: 3,
      availability: "https://schema.org/InStock",
      url: abs(`/safaris/${safari.slug}`),
      offers: [
        {
          "@type": "Offer",
          name: "Budget Package",
          price: tierFrom(safari.pricing.budget) || undefined,
          priceCurrency: safari.pricing.budget.currency,
          description: safari.pricing.budget.accommodationType || undefined,
          availability: "https://schema.org/InStock",
          url: abs(`/contact`),
        },
        {
          "@type": "Offer",
          name: "Mid-Range Package",
          price: tierFrom(safari.pricing.midRange) || undefined,
          priceCurrency: safari.pricing.midRange.currency,
          description: safari.pricing.midRange.accommodationType || undefined,
          availability: "https://schema.org/InStock",
          url: abs(`/contact`),
        },
        {
          "@type": "Offer",
          name: "Luxury Package",
          price: tierFrom(safari.pricing.luxury) || undefined,
          priceCurrency: safari.pricing.luxury.currency,
          description: safari.pricing.luxury.accommodationType || undefined,
          availability: "https://schema.org/InStock",
          url: abs(`/contact`),
        },
      ],
    },
    ...(safari.rating > 0 && safari.reviewCount > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Math.round(safari.rating * 10) / 10,
        reviewCount: safari.reviewCount,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── Breadcrumb ───────────────────────────────────────────────────────────────

interface BreadcrumbItem {
  name: string;
  href: string;
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.href),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

interface FaqItem {
  question: string;
  answer: string;
}

export function FaqSchema({ items }: { items: FaqItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── Article (BlogPosting) ────────────────────────────────────────────────

interface ArticleProps {
  title: string;
  description: string;
  url: string;
  image: string;
  author: string;
  authorUrl?: string;
  publishedDate: string;
  modifiedDate: string;
  category: string;
  keywords?: string[];
  readingTime?: number;
}

export function ArticleSchema({
  title,
  description,
  url,
  image,
  author,
  authorUrl,
  publishedDate,
  modifiedDate,
  category,
  keywords,
  readingTime,
}: ArticleProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": url,
    headline: title,
    description,
    image: {
      "@type": "ImageObject",
      url: image,
      width: 1200,
      height: 630,
    },
    datePublished: publishedDate,
    dateModified: modifiedDate,
    author: {
      "@type": "Person",
      name: author,
      ...(authorUrl && { url: authorUrl }),
    },
    publisher: {
      "@id": `${APP_URL}/#organization`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    articleSection: category,
    ...(keywords && { keywords: keywords.join(", ") }),
    ...(readingTime && {
      timeRequired: `PT${readingTime}M`,
    }),
    inLanguage: "en",
    isAccessibleForFree: true,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── SiteNavigation (helps Google identify sitelinks) ─────────────────────────

export function SiteNavigationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Site Navigation",
    itemListElement: [
      {
        "@type": "SiteNavigationElement",
        position: 1,
        name: "Safari Packages",
        description:
          "Browse all Kenya, Tanzania, Uganda & Rwanda safari tours — budget to luxury.",
        url: `${APP_URL}/safaris`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 2,
        name: "Kenya Safaris",
        description:
          "Best Kenya safari packages 2026/2027 — Masai Mara, Amboseli, Tsavo & more.",
        url: `${APP_URL}/safaris/kenya`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 3,
        name: "Tanzania Safaris",
        description:
          "Tanzania safari tours — Serengeti, Ngorongoro, Kilimanjaro & Zanzibar.",
        url: `${APP_URL}/safaris/tanzania`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 4,
        name: "Uganda Safaris",
        description:
          "Uganda gorilla trekking & wildlife safaris — Bwindi & Queen Elizabeth.",
        url: `${APP_URL}/safaris/uganda`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 5,
        name: "Rwanda Safaris",
        description:
          "Rwanda gorilla trekking & cultural safaris — Volcanoes National Park.",
        url: `${APP_URL}/safaris/rwanda`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 6,
        name: "Safari Types",
        description:
          "Every safari style compared — by activity and by who you're travelling with.",
        url: `${APP_URL}/safari-types`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 7,
        name: "Safari Accommodations",
        description:
          "Lodges, tented camps & beach resorts we partner with across East Africa.",
        url: `${APP_URL}/accommodations`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 8,
        name: "Plan My Safari",
        description:
          "Tell us your dates and interests — get a free tailor-made itinerary within 24 hours.",
        url: `${APP_URL}/plan-my-safari`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 9,
        name: "Book Your Safari",
        description:
          "Pick a Kenya, Tanzania, Uganda or Rwanda safari package and request a booking online.",
        url: `${APP_URL}/bookings`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 10,
        name: "About Us",
        description:
          "Meet the team behind Divine Travel Nest Safaris — Kenya-based, woman-led safari experts.",
        url: `${APP_URL}/about`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 11,
        name: "Contact Us",
        description:
          "Reach our Nairobi safari team by call, WhatsApp or email — free safari proposals in 24 h.",
        url: `${APP_URL}/contact`,
      },
      {
        "@type": "SiteNavigationElement",
        position: 12,
        name: "Field Journal",
        description:
          "Safari stories, wildlife guides and travel tips from East Africa.",
        url: `${APP_URL}/african-travel-blog`,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ─── News Article (for important announcements) ────────────────────────────

interface NewsArticleProps {
  headline: string;
  description: string;
  url: string;
  image: string;
  publishedDate: string;
  modifiedDate: string;
}

export function NewsArticleSchema({
  headline,
  description,
  url,
  image,
  publishedDate,
  modifiedDate,
}: NewsArticleProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": url,
    headline,
    description,
    image: {
      "@type": "ImageObject",
      url: image,
      width: 1200,
      height: 630,
    },
    datePublished: publishedDate,
    dateModified: modifiedDate,
    publisher: {
      "@id": `${APP_URL}/#organization`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

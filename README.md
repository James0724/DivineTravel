# Divine Travel Nest Safaris — Full-Stack Next.js Application

A production-ready safari booking platform with public frontend, REST API, and admin panel.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Database | MongoDB + Mongoose |
| Auth | NextAuth v4 (JWT, Credentials) |
| Images | Cloudinary (structured folders) |
| State | Zustand + TanStack Query |
| Forms | React Hook Form + Zod |
| Animation | Framer Motion |
| Styling | Tailwind CSS v3 |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Carousel | Embla Carousel |

## Project Structure

```
divine-travel-nest-safaris/
├── app/
│   ├── (public)/          # Public-facing routes (no auth required)
│   │   ├── page.tsx       # Home
│   │   ├── safaris/       # Safari listing + detail
│   │   ├── about/
│   │   └── contact/
│   ├── (admin)/           # Auth-protected admin panel
│   │   └── admin/
│   │       ├── page.tsx   # Dashboard
│   │       ├── safaris/   # Safari CRUD
│   │       ├── bookings/  # Booking management
│   │       └── testimonials/
│   ├── admin/login/       # Login page (outside auth group)
│   ├── api/               # REST API routes
│   │   ├── safaris/
│   │   ├── bookings/
│   │   ├── testimonials/
│   │   ├── upload/
│   │   ├── contact/
│   │   └── auth/
│   ├── sitemap.ts         # Auto-generated sitemap
│   └── robots.ts
├── components/
│   ├── ui/                # Base components (Button, Card, Input, Badge, Skeleton…)
│   ├── layout/            # Navbar, Footer, AdminSidebar
│   ├── home/              # Hero, Stats, FeaturedSafaris, WhyChooseUs, Testimonials
│   ├── safaris/           # SafariCard, PricingTiers, SafariFilters
│   ├── forms/             # BookingForm, ContactForm
│   └── seo/               # JSON-LD structured data
├── lib/
│   ├── db/
│   │   ├── mongoose.ts    # DB connection with caching
│   │   └── models/        # Safari, Booking, Testimonial, User
│   ├── cloudinary.ts      # Upload helpers + folder constants
│   ├── utils.ts           # Shared utilities
│   └── validations/       # Zod schemas
├── store/                 # Zustand stores
├── hooks/                 # TanStack Query hooks
├── types/                 # TypeScript interfaces
└── scripts/seed.ts        # Database seed script
```

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env.local` and fill in:
```env
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=your-32-char-secret
NEXTAUTH_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Seed the database
```bash
npm run seed
```
This seeds 6 fully-detailed safaris, 8 testimonials, and an admin user.

### 4. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site.
Open [http://localhost:3000/admin](http://localhost:3000/admin) for the admin panel.

Default admin credentials:
- Email: `admin@divinetravelnest.com`
- Password: `Admin@2025!`

## Local Development Environment (recommended)

Work and test locally against a copy of the live site's content, then move to
production. Nothing here writes to production.

```bash
npm install
cp .env.example .env.local     # local MongoDB URI is already filled in

# Terminal 1 — local MongoDB on 127.0.0.1:27017 (data kept in .local/mongo-data)
npm run local:db

# Terminal 2 — copy the live site's PUBLIC content, load it, add the new posts
npm run local:setup
npm run dev
```

| Command | What it does |
|---|---|
| `npm run local:start` | **Day-to-day start:** starts the local MongoDB if it isn't running, starts the dev server on :3000 and pre-compiles the home page, blog, the new posts, safaris and admin login so the first click isn't slow. Ctrl+C stops it all |
| `npm run local:db` | Starts a local `mongod` (downloaded on first run; no install or Docker needed) |
| `npm run local:snapshot` | Read-only download of published posts, safaris, destinations, accommodations, testimonials and settings from the live public API into `.local/snapshot/` |
| `npm run local:seed` | Wipes the **local** DB and loads the snapshot. Refuses to run if `MONGODB_URI` is not local |
| `npm run blog:build` | Builds `content/blog/new-posts.json` from `content/blog/drafts/*.md` + `content/blog/new-posts.config.ts`, validating every link, tour and image |
| `npm run blog:publish` | Inserts those posts into the database (flags: `--update`, `--draft`, `--dry-run`, `--allow-remote`) |
| `npm run local:preview` | Production-mode build served at http://localhost:3100 against the same local DB — pages load in ~0.1 s instead of the dev server's 2–15 s. Builds into `.next-preview`, so it runs beside `npm run dev`; re-run after code changes |
| `npm test` | Unit tests (Vitest) |

Local admin login (created by `local:seed`): `admin@divine.local` / `LocalAdmin@2026`.
Uploading new images needs Cloudinary keys in `.env.local`; picking images already
on the site does not.

## Blog Images & Related Tours

- **Editor:** the admin post editor has an *Insert image* button. Choose from
  **Site images** (every photo already used on safari, destination,
  accommodation and blog pages), the **Media library**, or a URL. Alt text is
  required; caption is optional. Pick a **layout**: *Right* or *Left* (4:3, or
  4:5 with *Tall*; the text wraps beside the photo), *Wide* (16:9, breaks out of
  the column on desktop) or *Original shape*. Images are saved as `<figure>`
  elements. The editor also supports tables, note boxes and an HTML source view.
- **Magazine layout:** a post that uses any photo layout is shown wide
  (`lib/blog/richLayout.ts`): each section becomes a numbered card, a section's
  side photo gets its own large sticky column, the text is larger and darker for
  easy reading, and photos drift gently with the scroll
  (`components/journal/RichArticleEffects.tsx`, off for reduced-motion users).
  Posts without photo layouts keep the original narrow design.
- **Galleries:** `<div class="gallery">` with three `<figure>`s shows three equal
  4:5 photos with captions over them (a swipeable strip on phones).
- **Rendering:** Cloudinary images in the article body get a resized `srcset`
  and lazy loading (`lib/blog/enhanceBody.ts`); layout figures and galleries are
  cropped by Cloudinary to their fixed shape around the subject (`g_auto`), so
  photos of different sizes line up. All layout styles (`figure.left/right/wide`,
  `.gallery`, `.note`, `.table-wrap`, `.tour-callout`, `ol.steps`) are opt-in by
  class, so posts written earlier look the same as before.
- **Side figures need text:** `npm run blog:build` refuses a left/right figure
  in a section without enough text to wrap it (`MIN_WRAP_TEXT` in
  `lib/blog/buildPost.ts`), so sections don't end in a gap.
- **Post fields:** `coverImageAlt` (cover alt text) and `relatedSafaris` (safari
  slugs shown as "Tours for this article" cards under the post; tours with no
  price set are skipped). Both are optional.

### Publishing the SEO-plan posts to production

1. Review them locally at `/en/african-travel-blog/<slug>`.
2. The posts are bylined to **Content Manager**. If no user has that name,
   `blog:publish` creates it from `AUTHOR_PROFILES` in
   `content/blog/new-posts.config.ts` as an inactive user that cannot log in.
   After any config change, rebuild with `npm run blog:build`.
3. Deploy this code first (the new fields and editor must be live).
4. Publish with the production URI, as drafts to review in the admin first:
   ```bash
   ENV_FILE=.env.production.local npm run blog:publish -- --allow-remote --draft --dry-run
   ENV_FILE=.env.production.local npm run blog:publish -- --allow-remote --draft
   ```

## Cloudinary Folder Structure

Images are stored in well-organised Cloudinary folders:

```
divine-travel-nest-safaris/
├── safaris/
│   ├── {safari-slug}/     # Safari gallery images
├── blog/                  # Blog post images
├── testimonials/          # Guest avatar photos
├── team/                  # Staff photos
└── misc/                  # General site assets
```

## Safari Pricing Tiers

Every safari has three tiers with distinct pricing, accommodation, and inclusions:

| Tier | Accommodation | Typical Price Range |
|---|---|---|
| **Budget** | Tented camps, shared facilities | $1,150–$3,200 / person |
| **Mid-Range** | En-suite lodges, private vehicle | $2,100–$4,800 / person |
| **Luxury** | Exclusive camps, butler, pool | $4,800–$9,200 / person |

## SEO Features

- Metadata API (title templates, OG, Twitter cards)
- JSON-LD structured data (Organization, TouristAttraction, Breadcrumb, FAQ)
- Auto-generated sitemap at `/sitemap.xml`
- Robots.txt at `/robots.txt`
- `generateKeywords()` helper for safari pages
- Semantic HTML throughout

## Admin Panel Features

- **Dashboard**: Key metrics, recent bookings, quick actions
- **Safari CRUD**: Create/edit/delete safaris with full pricing tiers
- **Bookings**: View all bookings, update status and payment inline
- **Testimonials**: Manage guest reviews, feature/unfeature
- **Image Upload**: Cloudinary integration with folder routing

## Design Tokens

```
bg: #ece6da      (bone background)
paper: #f4efe2   (surface / cards)
ink: #171612     (text)
forest: #1a2e1a  (primary / nav)
clay: #9d4519    (accent / CTA)

Font Serif: Cormorant Garamond
Font Body:  Geist
```

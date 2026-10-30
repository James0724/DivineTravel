import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db/mongoose'
import SafariModel from '@/lib/db/models/Safari'
import DestinationModel from '@/lib/db/models/Destination'
import AccommodationModel from '@/lib/db/models/Accommodation'
import PostModel from '@/lib/db/models/Post'
import { collectSiteImages, type SiteImageSources } from '@/lib/blog/siteImages'

/** GET /api/media/site-images?search= — every image already used on the site (admin only) */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const fields = 'name title slug coverImage images.url images.alt'
    const [destinations, safaris, accommodations, posts] = await Promise.all([
      DestinationModel.find({}).select(fields).lean(),
      SafariModel.find({}).select(fields).lean(),
      AccommodationModel.find({}).select(fields).lean(),
      PostModel.find({}).select('title slug coverImage').sort({ publishedAt: -1 }).lean(),
    ])

    const sources = JSON.parse(
      JSON.stringify({ destinations, safaris, accommodations, posts }),
    ) as SiteImageSources
    const images = collectSiteImages(sources, new URL(req.url).searchParams.get('search') ?? undefined)

    return NextResponse.json(
      { success: true, data: images, total: images.length },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    console.error('[GET /api/media/site-images]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
